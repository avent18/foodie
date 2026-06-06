/** @format */
import User from "../models/usermodel.js";

export const getUser = async(req, res) => {
  try {
    const userId = req.userId;
    if (!userId) {
      return res.status(400).json({ message: "User ID not found in request" });
    }
    const user = await User.findById(userId).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    return res.status(200).json({ user });
  } catch (error) {
   console.error("Error in getUser controller:", error);
   return res.status(500).json({ message: "Internal Server Error" });
  }
};



export const updateUserLocation = async(req, res)=>{
  try {
    const  {lat, lon} = req.body;
    if (lat == null || lon == null) {
      return res.status(400).json({ message: "Invalid coordinates" });
    }
    const user = await User.findByIdAndUpdate(req.userId, {
      location:{
        type:'Point',
        coordinates:[Number(lon), Number(lat)]
      }
    },{new:true})
    if(!user){
      return res.status(400).json({message:"user is not found"})
    }
    return res.status(200).json({message:`location updated`})
  } catch (error) {
       return res.status(500).json({ message: `update location user error` });

  }
}
