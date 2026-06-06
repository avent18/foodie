/** @format */

import React from "react";
import Nav from "./Nav";
import { categories } from "../categories";
import CategoryCard from "./CategoryCard";
import { useRef, useState, useEffect } from "react";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import TypingText from "./TypingText";
import { useSelector } from "react-redux";
import ShopCard from "./ShopCard";
import FoodCard from "./FoodCard";

import { useNavigate } from "react-router-dom";

const UserDashboard = () => {
  const { city, shopsInMyCity, itemsOfCity, searchItems } = useSelector(
    (state) => state.user,
  );

  const navigate = useNavigate();

  const categoryRef = useRef(null);
  const shopRef = useRef(null);

  const [showCategoryBtns, setShowCategoryBtns] = useState(false);
  const [showShopBtns, setShowShopBtns] = useState(false);
  const [visibleCount, setVisibleCount] = useState(10);
  const [updateItemsList, setUpdateItemsList] = useState(itemsOfCity);

  const handleFilterByCategory = (category) => {
    if (category === "All") {
      setUpdateItemsList(itemsOfCity);
    } else {
      const filteredList = itemsOfCity.filter(
        (item) => item.category === category,
      );
      setUpdateItemsList(filteredList);
    }
  };

  useEffect(() => {
    setUpdateItemsList(itemsOfCity);
  }, [itemsOfCity]);

 

  const scrollLeft = (ref) => {
    ref.current?.scrollBy({ left: -300, behavior: "smooth" });
  };

  const scrollRight = (ref) => {
    ref.current?.scrollBy({ left: 300, behavior: "smooth" });
  };

  useEffect(() => {
    const el = categoryRef.current;
    if (!el) return;

    const observer = new ResizeObserver(() => {
      setShowCategoryBtns(el.scrollWidth > el.clientWidth);
    });

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = shopRef.current;
    if (!el) return;

    const observer = new ResizeObserver(() => {
      setShowShopBtns(el.scrollWidth > el.clientWidth);
    });

    observer.observe(el);
    return () => observer.disconnect();
  }, [shopsInMyCity]);

  return (
    <div className="w-full min-h-screen flex flex-col">
      <Nav />

      {searchItems && searchItems.length > 0 && (
        <div className="w-full px-3 sm:px-6 mt-2 sm:mt-4">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Search Results</h2>
          <div className="flex flex-wrap gap-4">
            {searchItems.map((item) => (
              <FoodCard key={item._id} data={item} />
            ))}
          </div>
        </div>
      )}

      {/* FULL WIDTH SECTION */}
      <div className="w-full px-3 sm:px-6 mt-2 sm:mt-4">
        <div className="bg-gradient-to-r from-orange-50 to-red-50 p-4 sm:p-6 rounded-2xl shadow-sm w-full">
          <div className="text-2xl sm:text-3xl font-extrabold text-gray-900">
            <TypingText text="Mood ho khaane ka? " speed={70} />
            <span className="text-[#ff4d2d]">
              <TypingText text="Yahin se shuru karo." speed={70} />
            </span>
          </div>

          {/* CATEGORY SCROLLER */}
          <div className="relative w-full mt-4">
            {showCategoryBtns && (
              <button
                onClick={() => scrollLeft(categoryRef)}
                className="
      hidden md:flex
      absolute left-2 top-1/2 -translate-y-1/2 z-10
      bg-white shadow-md p-2 rounded-full
      hover:bg-[#ff4d2d] hover:text-white
      transition
    ">
                <FaChevronLeft />
              </button>
            )}

            <div
              ref={categoryRef}
              className="hide-scrollbar w-full flex gap-4 overflow-x-auto scroll-smooth
               px-4 md:px-10 py-4">
              {categories.map((cate, index) => (
                <CategoryCard data={cate} key={index} onClick={()=>handleFilterByCategory(cate.category)} />
              ))}
            </div>

            {showCategoryBtns && (
              <button
                onClick={() => scrollRight(categoryRef)}
                className="
      hidden md:flex
      absolute right-2 top-1/2 -translate-y-1/2 z-10
      bg-white shadow-md p-2 rounded-full
      hover:bg-[#ff4d2d] hover:text-white
      transition
    ">
                <FaChevronRight />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="w-full mt-12 px-3 sm:px-6">
        <div
          className="
      relative overflow-hidden
      rounded-3xl
      bg-gradient-to-br from-[#1f1f1f] via-[#2a2a2a] to-[#111]
      p-5 sm:p-8
    ">
          {/* GLOW BACKGROUND */}
          <div className="absolute -top-20 -left-20 w-72 h-72 bg-[#ff4d2d]/30 rounded-full blur-3xl" />
          <div className="absolute -bottom-20 -right-20 w-72 h-72 bg-orange-400/20 rounded-full blur-3xl" />

          {/* HEADER */}
          <div className="relative z-10 flex items-center justify-between mb-6">
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">
              Best shops, Cafe, Restaurants near{" "}
              <span className="text-[#ff4d2d]">{city}</span>
            </h2>

            <span className="hidden sm:block text-sm text-gray-300">
              Handpicked for you 🔥
            </span>
          </div>

          {/* SCROLLER */}
          <div className="relative z-10">
            {showShopBtns && (
              <button
                onClick={() => scrollLeft(shopRef)}
                className="hidden md:flex absolute left-0 top-1/2 -translate-y-1/2 z-20
                     bg-black/60 backdrop-blur border border-white/10
                     p-3 rounded-full text-white
                     hover:bg-[#ff4d2d] transition">
                <FaChevronLeft />
              </button>
            )}

            <div
              className="
          hide-scrollbar
          flex gap-6 overflow-x-auto scroll-smooth
          px-2 md:px-14 py-4
        ">
              {shopsInMyCity?.map((shop, index) => (
                <ShopCard key={index} data={shop} onClick={()=>navigate(`/shop/${shop._id}`)}/>
              ))}
            </div>

            {showShopBtns && (
              <button
                onClick={() => scrollRight(shopRef)}
                className="hidden md:flex absolute right-0 top-1/2 -translate-y-1/2 z-20
                     bg-black/60 backdrop-blur border border-white/10
                     p-3 rounded-full text-white
                     hover:bg-[#ff4d2d] transition">
                <FaChevronRight />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* to show products */}
      {/* SUGGESTED FOOD ITEMS */}
      {/* ================= SUGGESTED FOOD ITEMS ================= */}
      <div className="w-full mt-10 px-3 sm:px-6">
        <div
          className="
      relative rounded-3xl
      bg-gradient-to-br from-[#fff5f0] via-[#ffe4d9] to-[#ffd1c4]
      p-4 sm:p-6 lg:p-8
      shadow-xl
      overflow-hidden
    ">
          {/* Decorative blobs */}
          <div className="absolute -top-24 -left-24 w-72 h-72 bg-[#ff4d2d]/20 rounded-full blur-3xl" />
          <div className="absolute -bottom-24 -right-24 w-72 h-72 bg-orange-400/20 rounded-full blur-3xl" />

          {/* HEADER */}
          <div className="relative z-10 mb-4 sm:mb-6">
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-gray-900">
              Suggested <span className="text-[#ff4d2d]">Food Items</span>
            </h1>

            <p className="mt-1 sm:mt-2 text-sm sm:text-base text-gray-600">
              Aaj ke mood ke hisaab se specially picked for you 🍽️
            </p>
          </div>

          {/* FOOD GRID */}
          <div
            className="
        relative z-10
        grid
        grid-cols-1
        sm:grid-cols-2
        md:grid-cols-3
        lg:grid-cols-4
        xl:grid-cols-5
        gap-4 sm:gap-6
      ">
            {updateItemsList?.slice(0, visibleCount).map((item) => (
              <FoodCard key={item._id} data={item} />
            ))}
          </div>

          {/* LOAD MORE */}
          {updateItemsList?.length > visibleCount && (
            <div className="mt-6 flex justify-center relative z-10">
              <button
                onClick={() => setVisibleCount((prev) => prev + 10)}
                className="
            px-6 py-2
            rounded-full
            bg-[#ff4d2d]
            text-white font-semibold
            hover:bg-orange-600
            transition
          ">
                Load more 🍕
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
