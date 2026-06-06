import React from "react";
import { FiEdit } from "react-icons/fi";
import { IoTrash } from "react-icons/io5";
import { useNavigate } from "react-router-dom";
import { serverUrl } from "../App";
import { useDispatch } from "react-redux";
import { setMyShopData } from "../redux/ownerSlice";
import axios from "axios";
import { useState } from "react";
import { createPortal } from "react-dom";

const OwnerItemCard = ({ data }) => {
  const dispatch = useDispatch()
  const navigate = useNavigate();
  const [showConfirm, setShowConfirm] = useState(false);
  const handleDelete = async () => {
    setShowConfirm(false);
  try {
    const result = await axios.delete(
      `${serverUrl}/api/item/delete/${data._id}`,
      { withCredentials: true }
    );

    
      dispatch(setMyShopData({ ...result.data }));

  } catch (error) {
    console.log(error);
  }
};
  return (
    <>
    <div className="group flex bg-white rounded-2xl border border-orange-200 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden max-w-3xl w-full">
      
      {/* Image */}
      <div className="w-32 h-32 bg-gray-100 overflow-hidden">
        <img
          src={data.image}
          alt={data.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
        />
      </div>

      {/* Content */}
      <div className="flex-1 p-4 flex flex-col justify-between">
        <div>
          <h2 className="text-lg font-bold text-[#ff4d2d] tracking-wide">
            {data.name}
          </h2>

          <div className="flex gap-3 mt-2 flex-wrap">
            <span className="px-3 py-1 text-xs rounded-full bg-orange-100 text-orange-600 font-medium">
              {data.category}
            </span>
            <span className="px-3 py-1 text-xs rounded-full bg-green-100 text-green-600 font-medium">
              {data.foodType}
            </span>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between">
          <p className="text-lg font-semibold text-gray-800">
            ₹{data.price}
          </p>

          {/* Actions */}
          <div className="flex gap-3">
            <button className="p-2 rounded-full bg-orange-50 text-orange-600 hover:bg-orange-500 hover:text-white transition"
            onClick={()=>navigate(`/edititem/${data._id}`)}>
              <FiEdit size={18} />
            </button>

            <button className="p-2 rounded-full bg-red-50 text-red-600 hover:bg-red-500 hover:text-white transition"
            onClick={() => setShowConfirm(true)}>
              <IoTrash size={18} />
            </button>
          </div>
        </div>
      </div>


    

    </div>

    {showConfirm &&
  createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl w-[90%] max-w-sm p-6">
        <h3 className="text-xl font-bold mb-2">Delete Item?</h3>

        <p className="text-gray-600 mb-6">
          Are you sure you want to delete{" "}
          <span className="font-semibold">{data.name}</span>?
        </p>

        <div className="flex justify-end gap-3">
          <button
            className="px-4 py-2 border rounded"
            onClick={() => setShowConfirm(false)}
          >
            Cancel
          </button>

          <button
            className="px-4 py-2 bg-red-500 text-white rounded"
            onClick={handleDelete}
          >
            Delete
          </button>
        </div>
      </div>
    </div>,
    document.body
  )}
    </>
  );
};

export default OwnerItemCard;
