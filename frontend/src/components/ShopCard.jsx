/** @format */

import React from "react";

const ShopCard = ({ data , onClick }) => {
  return (
    <div onClick={()=>onClick()}
      className="
        w-[260px] sm:w-[300px] md:w-[340px]
        shrink-0
        bg-white
        rounded-2xl
        border border-gray-200
        shadow-sm hover:shadow-xl
        transition-all duration-300
        cursor-pointer
        overflow-hidden
        group
      "
    >
      {/* IMAGE */}
      <div className="w-full h-[160px] overflow-hidden">
        <img
          src={data.image}
          alt={data.name}
          className="w-full h-full object-cover
                     group-hover:scale-105 transition-transform duration-300"
        />
      </div>

      {/* INFO */}
      <div className="p-4">
        <h3 className="text-lg font-bold text-gray-900 truncate">
          {data.name}
        </h3>

        <p className="text-sm text-gray-500 mt-1 truncate">
          📍 {data.city}
        </p>

        <p className="text-sm text-gray-600 mt-2 line-clamp-2">
          {data.address}
        </p>
      </div>
    </div>
  );
};

export default ShopCard;