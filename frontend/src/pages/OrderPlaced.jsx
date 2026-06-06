/** @format */

import React from "react";
import { FaHeartCircleCheck } from "react-icons/fa6";
import { useNavigate } from "react-router-dom";

const OrderPlaced = () => {
  const navigate = useNavigate();

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-[#fff9f6] via-orange-50 to-orange-100
      flex flex-col justify-center items-center px-4 text-center relative overflow-hidden"
    >
      {/* Floating glow */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-[#ff4d2d]/20 rounded-full blur-3xl" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-orange-300/20 rounded-full blur-3xl" />

      {/* Card */}
      <div
        className="relative z-10 bg-white/90 backdrop-blur-xl
        shadow-2xl rounded-3xl p-8 sm:p-12 max-w-lg w-full
        border border-orange-100"
      >
        {/* Icon */}
        <div className="flex justify-center mb-6">
          <FaHeartCircleCheck className="text-green-500 w-20 h-20 animate-bounce" />
        </div>

        {/* Heading */}
        <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-3">
          Order Placed Successfully 🎉
        </h1>

        {/* Subtitle */}
        <p className="text-gray-600 text-base sm:text-lg leading-relaxed mb-6">
          Your food is being prepared with
          <span className="text-[#ff4d2d] font-semibold"> love </span>
          and care. Sit back, relax, and let the magic cook 🍳✨
        </p>

        {/* Divider */}
        <div className="w-16 h-1 bg-[#ff4d2d] rounded-full mx-auto mb-6" />

        {/* Info */}
        <p className="text-sm sm:text-base text-gray-700 mb-8">
          You can track your order anytime from the
          <span className="font-semibold"> “My Orders” </span>
          section.
        </p>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={() => navigate("/")}
            className="px-6 py-3 rounded-full bg-gray-100 text-gray-800 font-semibold
            hover:bg-gray-200 transition-all duration-300"
          >
            🏠 Back to Home
          </button>

          <button
            onClick={() => navigate("/myorders")}
            className="px-6 py-3 rounded-full bg-[#ff4d2d] text-white font-semibold
            hover:scale-105 hover:shadow-lg transition-all duration-300"
          >
            📦 My Orders
          </button>
        </div>
      </div>

      {/* Footer text */}
      <p className="mt-8 text-sm text-gray-500">
        Thanks for choosing us — your cravings are our command 😄
      </p>
    </div>
  );
};

export default OrderPlaced;