/** @format */

import React from "react";
import { GrLinkPrevious } from "react-icons/gr";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import CartItem from "../components/CartItem";

const CartPage = () => {
  const navigate = useNavigate();
  const { cartItems, totalAmount } = useSelector((state) => state.user);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#fff9f6] to-[#ffe8dd] flex justify-center px-3 sm:px-6 py-6">
      <div className="w-full max-w-3xl">
        {/* HEADER */}
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => navigate(-1)}
            className="
              p-2 rounded-full
              bg-white shadow
              hover:bg-[#ff4d2d] hover:text-white
              transition
            "
          >
            <GrLinkPrevious size={22} />
          </button>

          <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900">
            Your Cart
          </h1>
        </div>

        {/* EMPTY CART */}
        {cartItems.length === 0 ? (
          <div
            className="
              bg-white
              rounded-2xl
              p-8
              text-center
              shadow-md
            "
          >
            <h2 className="text-lg font-semibold text-gray-800">
              Your cart is empty 🛒
            </h2>
            <p className="text-gray-500 mt-2">
              Add some delicious food to continue
            </p>

            <button
              onClick={() => navigate("/")}
              className="
                mt-5
                px-6 py-2
                rounded-full
                bg-[#ff4d2d]
                text-white font-semibold
                hover:bg-orange-600
                transition
              "
            >
              Browse Food 🍕
            </button>
          </div>
        ) : (
          <>
            {/* CART ITEMS */}
            <div className="flex flex-col gap-4">
              {cartItems.map((item) => (
                <CartItem key={item.id} data={item} />
              ))}
            </div>

            {/* SUMMARY */}
            <div
              className="
                mt-6
                bg-white
                rounded-2xl
                p-5
                shadow-lg
                border
                flex flex-col sm:flex-row
                gap-4
                justify-between
                items-start sm:items-center
              "
            >
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Total Amount
                </h3>
                <p className="text-sm text-gray-500">
                  Inclusive of all taxes
                </p>
              </div>

              <div className="text-2xl font-extrabold text-[#ff4d2d]">
                ₹{totalAmount}
              </div>
            </div>

            {/* CHECKOUT */}
            <button
              className="
                w-full mt-4
                py-3
                rounded-2xl
                bg-[#ff4d2d]
                text-white text-lg font-bold
                hover:bg-orange-600
                transition
                cursor-pointer
              " onClick={()=>navigate("/checkout")}
            >
              Proceed to Checkout →
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default CartPage;