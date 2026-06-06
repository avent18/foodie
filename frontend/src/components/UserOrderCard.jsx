import React from "react";
import { useNavigate } from "react-router-dom";
import {useState} from 'react';
import axios from  'axios';
import { IoStar } from "react-icons/io5";
import { serverUrl } from "../App";

const UserOrderCard = ({ data }) => {
  const navigate = useNavigate();
  const [selectedRating, setSelectedRating] = useState({});

  const formateDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const handleRating = async(itemId, rating)=>{
    try {
      const result = await axios.post(`${serverUrl}/api/item/rating`,{itemId, rating}, 
        {withCredentials:true});
        setSelectedRating(prev=>({
          ...prev,[itemId]:rating 
        }))
    } catch (error) {
      console.log(error);
    }
  }

  return (
    <div className="bg-white rounded-2xl shadow-md hover:shadow-lg transition p-6 space-y-5 border border-gray-100">
      
      {/* Header */}
      <div className="flex justify-between items-start border-b pb-4">
        <div>
          <p className="text-lg font-bold text-gray-800">
            Order #{data._id.slice(-6)}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            {formateDate(data.createdAt)}
          </p>
        </div>

        <div className="text-right space-y-1">
          <p className="text-sm font-semibold text-gray-600">
            Payment: {data.paymentMethod?.toUpperCase()}
          </p>
          <p className="text-sm px-3 py-1 rounded-full bg-blue-100 text-blue-600 font-semibold inline-block">
            {data.shopOrders[0]?.status}
          </p>
        </div>
      </div>

      {/* Shop Orders */}
      {data.shopOrders.map((shopOrder, index) => (
        <div
          key={index}
          className="border rounded-xl p-4 bg-orange-50/40 space-y-4 shadow-sm"
        >
          <p className="font-semibold text-gray-800">
            {shopOrder.shop.name}
          </p>

          <div className="flex space-x-4 overflow-x-auto pb-2 scrollbar-hide">
            {shopOrder.shopOrderItems.map((item, index) => (
              <div
                key={index}
                className="flex-shrink-0 w-40 bg-white rounded-xl shadow-sm hover:shadow-md transition p-3 border"
              >
                <img
                  src={item.item.image}
                  alt=""
                  className="w-full h-24 object-cover rounded-lg"
                />
                <p className="mt-2 text-sm font-medium text-gray-700 truncate">
                  {item.name}
                </p>
                <p className="text-sm text-gray-500">
                  ₹{item.price} × {item.quantity}
                </p>
                {shopOrder.status == "delivered" && <div className="text-sm text-gray-500">
                  {[1,2,3,4,5].map((star)=>{
                    <button 
                    onClick={()=>handleRating(item.item._id, star)}
                    className={`text-lg ${selectedRating[item.item._id]>=star? 'text-yellow-500':'text-gray-300'}`}>
                      <IoStar />
                    </button>
                  })}
                </div> }
              </div>
            ))}
          </div>

          <div className="flex justify-between items-center border-t pt-3 text-sm">
            <p className="font-medium text-gray-700">
              Subtotal: ₹{shopOrder.subtotal}
            </p>
            <span className="px-3 py-1 rounded-full bg-green-100 text-green-600 font-medium">
              {shopOrder.status}
            </span>
          </div>
        </div>
      ))}

      {/* Footer */}
      <div className="flex justify-between items-center pt-4 border-t">
        <p className="text-lg font-bold text-gray-800">
          Total: ₹{data.totalAmount}
        </p>

        <button
          onClick={() => navigate(`/trackorder/${data._id}`)}
          className="px-5 py-2 rounded-xl bg-orange-600 text-white font-medium hover:bg-indigo-700 transition shadow"
        >
          Track Order
        </button>
      </div>
    </div>
  );
};

export default UserOrderCard;