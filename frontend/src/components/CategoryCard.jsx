/** @format */

import React from "react";

const CategoryCard = ({ data, onClick }) => {
  return (
    <div onClick={() => onClick()}
      className="
        w-[110px] sm:w-[130px] md:w-[160px]
        h-[130px] sm:h-[150px] md:h-[190px]
        shrink-0
        rounded-2xl
        bg-white
        border border-orange-200
        shadow-md hover:shadow-xl
        transition-all duration-300
        cursor-pointer
        group
      "
    >
      {/* IMAGE */}
      <div className="w-full h-[70%] overflow-hidden rounded-t-2xl">
        <img
          src={data.image}
          alt={data.category}
          className="
            w-full h-full object-cover
            group-hover:scale-110
            transition-transform duration-300
          "
        />
      </div>

      {/* CATEGORY NAME */}
      <div className="h-[30%] flex items-center justify-center px-2">
        <p
          className="
            text-sm sm:text-base
            font-semibold text-gray-800
            text-center leading-tight
          "
        >
          {data.category}
        </p>
      </div>
    </div>
  );
};

export default CategoryCard;