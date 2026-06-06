/** @format */

import React from "react";
import { FaLeaf, FaDrumstickBite } from "react-icons/fa";
import { CiStar } from "react-icons/ci";
import { FaStar } from "react-icons/fa";
import { FaShoppingCart } from "react-icons/fa";
import { FaPlus } from "react-icons/fa";
import { FaMinus } from "react-icons/fa";
import { useState } from "react";
import {useDispatch, useSelector} from "react-redux"
import { addToCart } from "../redux/userSlice";

const FoodCard = ({ data }) => {
  const [quantity, setQuantity] = useState(0);
  const dispatch = useDispatch();
  const {cartItems} = useSelector(state=>state.user)

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        i <= rating ? (
          <FaStar className="text-yellow-600" />
        ) : (
          <CiStar className="text-yellow-600" />
        )
      );
    }
    return stars;
  };

  const handleIncrease = () => {
    const newQty = quantity + 1;
    setQuantity(newQty);
  };

  const handleDecrese = () => {
    if (quantity > 0) {
      const newQty = quantity - 1;
      setQuantity(newQty);
    }
  };

  return (
    <div
      className="
        group
        w-[230px] sm:w-[250px]
        bg-white
        rounded-2xl
        overflow-hidden
        shadow-lg hover:shadow-2xl
        transition-all duration-300
        cursor-pointer
        flex flex-col
        border border-gray-100
      ">
      {/* IMAGE SECTION */}
      <div className="relative h-[160px] overflow-hidden">
        <img
          src={data.image}
          alt={data.name}
          className="
            w-full h-full object-cover
            group-hover:scale-110
            transition-transform duration-500
          "
        />

        {/* DARK GRADIENT OVER IMAGE */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />

        {/* VEG / NON-VEG ICON */}
        <div className="absolute top-3 right-3 bg-white/90 backdrop-blur rounded-full p-1.5 shadow">
          {data.foodType === "Veg" ? (
            <FaLeaf className="text-green-700 text-sm" />
          ) : (
            <FaDrumstickBite className="text-red-600 text-sm" />
          )}
        </div>

        {/* ITEM NAME OVER IMAGE */}
        <h3
          className="
            absolute bottom-3 left-3 right-3
            text-white font-bold text-sm sm:text-base
            line-clamp-2
          ">
          {data.name}
        </h3>
      </div>

      {/* CONTENT SECTION */}
      <div className="p-4 flex flex-col gap-2 flex-1">
        {/* CATEGORY */}
        <div className="flex items-center justify-between w-full">
          <span className="text-xs text-gray-500 uppercase tracking-wide">
            {data.category}
          </span>

          <span className="text-xs text-gray-500 uppercase tracking-wide flex flex-row">
            {renderStars(data.rating?.average || 0)}
            {data.rating?.count || 0}
          </span>
        </div>

        {/* PRICE + CTA */}
        <div className="mt-auto flex items-center justify-between">
          <p className="text-lg font-extrabold text-gray-900">₹{data.price}</p>

          <button
  className="
    flex items-center gap-2
    px-3 py-1.5
    rounded-full
    bg-[#ff4d2d]
    text-white text-sm font-semibold
    hover:bg-orange-600
    transition
  "
>
  <FaMinus className="cursor-pointer hover:scale-110 transition" onClick={handleDecrese} />

  <span className="min-w-[16px] text-center">{quantity}</span>

  <FaPlus className="cursor-pointer hover:scale-110 transition" onClick={handleIncrease} />

  <span className="w-px h-4 bg-white/40 mx-1" />

  <FaShoppingCart className={`${cartItems.some(i=>i.id==data._id)?"text-gray-800 ":"bg-[#ff4d2d]"}`} size={16} onClick={()=>{
    if (quantity > 0) {
      dispatch(
        addToCart({
          id: data._id,
          name: data.name,
          price: data.price,
          image: data.image,
          shop: data.shop,
          quantity,
          foodType: data.foodType,
        })
      );
    }}}/>
</button>

        </div>
      </div>
    </div>
  );
};

export default FoodCard;
