/** @format */

import React from "react";
import { FaMinus, FaPlus, FaTrash } from "react-icons/fa";
import { useDispatch } from "react-redux";
import { removeCartItem, updateQuantity } from "../redux/userSlice";

const CartItem = ({ data }) => {
  const dispatch = useDispatch();

  

  return (
    <div
      className="
        w-full
        bg-white
        rounded-2xl
        p-3 sm:p-4
        shadow
        flex flex-col sm:flex-row
        gap-3
        sm:gap-4
      "
    >
      {/* IMAGE */}
      <img
        src={data.image}
        alt={data.name}
        className="w-full sm:w-20 h-28 sm:h-20 object-cover rounded-xl"
      />

      {/* INFO */}
      <div className="flex-1">
        <h2 className="font-semibold text-gray-900 text-sm sm:text-base">
          {data.name}
        </h2>

        <p className="text-xs text-gray-500 mt-1">
          ₹{data.price} × {data.quantity}
        </p>

        <p className="font-bold text-[#ff4d2d] mt-1">
          ₹{data.price * data.quantity}
        </p>
      </div>

      {/* ACTIONS */}
      <div
        className="
          flex
          sm:flex-col
          justify-between sm:justify-center
          items-center
          gap-3
        "
      >
        <div className="flex items-center gap-3">
          <button
            onClick={() =>
              data.quantity > 1 &&
              dispatch(updateQuantity({ id: data.id, quantity: data.quantity - 1 }))
            }
            className="p-1 rounded-full bg-gray-100 hover:bg-gray-200"
          >
            <FaMinus size={12}  />
          </button>

          <span className="min-w-[20px] text-center text-sm font-semibold">
            {data.quantity}
          </span>

          <button
            onClick={() =>
              dispatch(updateQuantity({ id: data.id, quantity: data.quantity + 1 }))
            }
            className="p-1 rounded-full bg-gray-100 hover:bg-gray-200"
          >
            <FaPlus size={12}  />
          </button>
        </div>

        <button
          onClick={() => dispatch(removeCartItem(data.id))}
          className="text-red-500 hover:text-red-700"
        >
          <FaTrash size={14} />
        </button>
      </div>
    </div>
  );
};

export default CartItem;
