import React from 'react'
import { useParams } from 'react-router-dom'
import axios from 'axios'
import { serverUrl } from '../App'
import { useEffect } from 'react'
import { useState } from 'react'
import FoodCard from '../components/FoodCard'
import { FaArrowLeft } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

const Shop = () => {
  const {shopId} = useParams();
  const [items, setItems] = useState([]);
  const [shop, setShop] = useState([]);

  const navigate = useNavigate();

  const handleshop = async()=>{
    try{
      const result = await axios.get(`${serverUrl}/api/item/getitembyShop/${shopId}`,{
        withCredentials:true
      })
      setItems(result.data.items);
      setShop(result.data.shop);
      console.log(result.data)
    }catch(error){
        console.log(error.response?.data);
    }
  }

  useEffect(()=>{
    handleshop();
  },[shopId])
  return (
  <div className="min-h-screen bg-[#fff8f5]">

    {/* SHOP HERO */}
    {shop && (
      <div className="relative">
        <img
          src={shop.image}
          alt={shop.name}
          className="w-full h-[300px] md:h-[400px] object-cover"
        />

        <div className="absolute top-5 left-5 z-20">
  <button
    onClick={() => navigate(-1)}
    className="
      flex items-center gap-2
      bg-white/90 backdrop-blur
      text-gray-800
      px-4 py-2
      rounded-full
      shadow-lg
      hover:bg-white
      transition
    "
  >
    <FaArrowLeft />
  </button>
</div>

        <div className="absolute inset-0 bg-black/40 flex items-end">
          <div className="p-6 md:p-10 text-white">
            <h1 className="text-3xl md:text-5xl font-bold">
              {shop.name}
            </h1>

            <p className="mt-2 text-lg opacity-90">
              📍 {shop.address}
            </p>

            <p className="text-sm mt-1">
              {shop.city}, {shop.state}
            </p>

            <div className="mt-4">
              <span className="bg-white/20 backdrop-blur px-4 py-2 rounded-full text-sm">
                {items.length} Menu Items
              </span>
            </div>
          </div>
        </div>
      </div>
    )}

    {/* MENU SECTION */}
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-3xl font-bold text-gray-800">
          🍽️ Menu
        </h2>

        <span className="text-gray-500">
          {items.length} items available
        </span>
      </div>

      {items.length > 0 ? (
        <div
          className="
            grid
            grid-cols-1
            sm:grid-cols-2
            md:grid-cols-3
            lg:grid-cols-4
            gap-6
          "
        >
          {items.map((item) => (
            <FoodCard
              key={item._id}
              data={item}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 text-gray-500">
          No menu items available
        </div>
      )}
    </div>
  </div>
);
}

export default Shop