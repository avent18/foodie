import User from "./models/usermodel.js";

export const socketHandler = (io)=>{
  io.on("connection", (socket)=>{
    socket.on("identity",async(userId)=>{
      try{
        await User.findByIdAndUpdate(userId, {
          socketId:socket.id, isOnline:true
        }, {new:true});
        socket.join(userId.toString());
      }catch(error){
        console.error("Error in identity event: ", error);
      }
    });

    socket.on('updateLocation',async({latitude, longitude, userId})=>{
      try {
        const user = await User.findByIdAndUpdate(userId,{
          location:{
            type:'point',
            coordinates:[longitude, latitude],
          },
          isOnline:true,
          socketId: socket.id
        })
        //updateDeliveryLocation is just a event name nothing to change with the delivery location
        if(user){
          io.emit('updateDeliveryLocation',{
            deliveryBoyId:userId,
            latitude,
            longitude
          })
        }
      } catch (error) {
        console.log('updateDeliveryLocation error')
      }
    })

    socket.on("disconnect",async()=>{
      try{
        await User.findOneAndUpdate({socketId:socket.id}, {isOnline:false, socketId:null});
      }catch(error){
        console.error("Error in disconnect event: ", error);
      }
    })
  })
}