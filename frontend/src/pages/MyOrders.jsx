/** @format */

import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { GrLinkPrevious } from "react-icons/gr";
import { useEffect } from "react";
import UserOrderCard from "../components/userOrderCard";
import { useNavigate } from "react-router-dom";
import OwnerOrderCard from "../components/ownerOrderCard";
import { setMyOrders, updateRealtimeOrderStatus } from "../redux/userSlice";

const MyOrders = () => {
  const { userData, myOrders, socket } = useSelector((state) => state.user);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  //socket
  useEffect(()=>{
   socket?.on('newOrder', (data)=>{
    console.log("🔥 NEW ORDER RECEIVED");
    console.log(data);
    if(data.shopOrders.owner._id == userData.user._id){
      dispatch(setMyOrders([{...data, shopOrders:[data.shopOrders]}, ...(myOrders || [])]));
    }
   })

   socket?.on("update-status", ({orderId, shopId, status, userId})=>{
    if(userId == userData._id){
      dispatch(updateRealtimeOrderStatus({orderId, shopId, status}))
    }
   })

   return () => {
  socket?.off('newOrder');
  socket?.off('update-status')
};

  },[socket])
  

   

  return (
    <div className="w-full min-h-screen bg-[#fff9f6] flex justify-center px-4">
      <div className="w-full max-w-[80] p-4">
        {/* go back div */}
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => navigate(-1)}
            className="
              p-2 rounded-full
              bg-white shadow
              hover:bg-[#ff4d2d] hover:text-white
              transition
            ">
            <GrLinkPrevious size={22} />
          </button>

          <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900">
            Your Orders
          </h1>
        </div>

        {/* content div */}
        <div className="space-y-6">
          {myOrders?.map((order, index) =>
            userData?.user.role == "user" ? (
              <UserOrderCard data={order} key={index} />
            ) : userData?.user.role == "owner" ? (
              <OwnerOrderCard data={order} key={index} />
            ) : null
          )}
        </div>
      </div>
    </div>
  );
};

export default MyOrders;
