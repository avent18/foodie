/** @format */

import React from "react";
import Nav from "./Nav";
import { useSelector } from "react-redux";
import { FaUtensils } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { MdEdit } from "react-icons/md";
import OwnerItemCard from "./OwnerItemCard.jsx";
import { useDispatch } from "react-redux";

const OwnerDashboard = () => {
  const { myShopData } = useSelector((state) => state.owner);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  return (
    <div className="w-full min-h-screen bg-[#fff9f6] flex flex-col items-center">
      <Nav />
      {!myShopData && (
        <div className="flex justify-center items-center p-4 sm:p-6">
          <div
            className="w-full max-w-md bg-white shadow-lg 
          rounded-2xl p-6 border border-gray-100  hover:shadow-2xl
           transition-shadow duration-300">
            <div className="flex flex-col items-center text-center">
              <FaUtensils className="text-[#ff4d2d] w-16 h-16 sm:w-20 sm:h-20 mb-4" />
              <h2 className="text-xl font-semibold text-gray-800 mb-2 ">
                Add Your kitchen
              </h2>
              <div className="text-center px-6 py-6 rounded-2xl bg-gradient-to-r from-[#ff4d2d]/10 to-orange-100 shadow-xl">
                <p className="text-lg md:text-xl font-bold text-gray-900 leading-relaxed">
                  Rasoi teri, <span className="text-[#ff4d2d]">rule tera.</span>
                  <br />
                  Apna kitchen online daal, orders utha aur khaane ka business
                  <span className="text-[#ff4d2d]"> full tight </span> chala 🔥
                </p>

                <button
                  className="mt-6 px-7 py-2.5 rounded-full bg-[#ff4d2d] text-white font-semibold
               hover:scale-105 hover:shadow-lg transition-all duration-300"
                  onClick={() => navigate("/create-edit-shop")}>
                  Get Started
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {myShopData && (
        <div className="w-full flex flex-col items-center justify-center gap-6 px-4 sm:px-6 mt-10">
          <h1 className="text-2xl font-bold flex text-gray-800 mb-4">
            Welcome to your {myShopData?.name} Dashboard
          </h1>

          <div
            className="bg-white shadow-lg rounded-xl overflow-hidden border border-orange-100 
          hover:shadow-2xl transition-shadow duration-300 w-full max-w-4xl relative">
            <div
              className="absolute top-4 right-4 bg-[#ff4d2d] text-white p-2 rounded-full shadow-md
            hover:bg-orange-600 transition-colors cursor-pointer"
              onClick={() => navigate("/create-edit-shop")}>
              <MdEdit size={25} />
            </div>
            <img
              src={myShopData?.image}
              alt={myShopData?.name}
              className="w-full h-48 sm:h-64 object-contain bg-[#ff4d2d]/10"
            />
            <div className="p-5 sm:p-6 bg-white rounded-2xl shadow-md border border-orange-100">
              <h1 className="text-xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
                {myShopData?.name}
              </h1>

              <p className="mt-2 text-sm sm:text-base text-gray-600 font-medium flex items-center gap-1">
                📍 {myShopData?.city}, {myShopData?.state}
              </p>

              <p className="mt-3 text-gray-700 leading-relaxed max-w-2xl">
                {myShopData?.address}
              </p>
            </div>
          </div>

          {myShopData.items.length == 0 && (
            <div className="flex justify-center items-center p-4 sm:p-6">
              <div
                className="w-full max-w-md bg-white shadow-lg 
          rounded-2xl p-6 border border-gray-100  hover:shadow-2xl
           transition-shadow duration-300">
                <div className="flex flex-col items-center text-center">
                  <FaUtensils className="text-[#ff4d2d] w-16 h-16 sm:w-20 sm:h-20 mb-4" />
                  <h2 className="text-xl font-semibold text-gray-800 mb-2 ">
                    Add Your Food Items
                  </h2>
                  <div className="text-center px-6 py-6 rounded-2xl bg-gradient-to-r from-[#ff4d2d]/10 to-orange-100 shadow-xl">
                    <p className="text-lg md:text-xl font-bold text-gray-900 leading-relaxed">
                      Share your delicious dishes with the world! Add your food
                      items now and let the cravings begin. Your kitchen, your
                      rules, your flavors - it's time to serve up some
                      happiness! 🍽️✨
                    </p>

                    <button
                      className="mt-6 px-7 py-2.5 rounded-full bg-[#ff4d2d] text-white font-semibold
               hover:scale-105 hover:shadow-lg transition-all duration-300"
                      onClick={() => navigate("/addfood")}>
                      Get Started
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {myShopData.items.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-6xl">
              {myShopData.items.map((item) => (
                <OwnerItemCard data={item} key={item._id} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default OwnerDashboard;
