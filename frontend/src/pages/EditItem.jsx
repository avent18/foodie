/** @format */

import React from "react";
import { GrLinkPrevious } from "react-icons/gr";
import { useNavigate, useParams } from "react-router-dom";
import { FaUtensils } from "react-icons/fa";
import { useState } from "react";
import axios from "axios";
import { serverUrl } from "../App";
import { useEffect } from "react";
import { setMyShopData } from "../redux/ownerSlice";
import { useDispatch } from "react-redux";


const EditItem = () => {
  const dispatch = useDispatch()
  const [ currentItem, setCurrentItem] = useState(null)
  const {itemId} = useParams();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [price, setPrice] = useState(0);
  const [category, setCategory] = useState("All");
  const [foodType, setFoodType] = useState("Veg");
  

  const [banner, setBanner] = useState(null);
  const [backendImage, setBackendImage] = useState(null);
  const categories = [
    "All",
        "Pizza",
        "Burgers",
        "Biryani",
        "North Indian",
        "South Indian",
        "Chinese",
        "Italian",
        "Fast Food",
        "Street Food",
        "Desserts",
        "Bakery",
        "Ice Cream",
        "Cakes",
        "Healthy Food",
        "Salads",
        "Vegan",
        "Seafood",
        "BBQ & Grill",
        "Cafe",
        "Beverages",
        "Others"
  ]

  const handleImage = (e) => {
    const file = e.target.files[0];
    setBackendImage(file);
    setBanner(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("category", category);
      formData.append("foodType", foodType);
      formData.append("price", price);
      if (backendImage) {
        formData.append("image", backendImage);
      }
      const result = await axios.put(
        `${serverUrl}/api/item/updateItem/${itemId}`,
        formData,
        {
          withCredentials: true,
        }
      );
      dispatch(setMyShopData(result.data));
      navigate("/")
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(()=>{
    const handleItemById = async()=>{
      try {
        const result = await axios.get(`${serverUrl}/api/item/getitembyid/${itemId}`,
         { withCredentials:true}
        )
        const item = result.data;

      setCurrentItem(item);

      //set form state ONCE
      setName(item?.name || "");
      setPrice(item?.price || "");
      setCategory(item?.category || "All");
      setFoodType(item?.foodType || "Veg");
      setBanner(item?.image || null);

      } catch (error) {
        console.log(error)
      }
    }
    handleItemById();
  },[itemId])


  return (
    <div
      className="flex justify-center flex-col items-center p-4 py-20 min-h-screen
                    bg-gradient-to-br from-[#fff5f0] via-[#ffe2d9] to-[#ffd1c4]">
      <div className="absolute top-[20px] left-[20px] z-[10] mb-[10px]">
        <GrLinkPrevious
          className="cursor-pointer text-2xl text-[#ff4d2d]"
          onClick={() => navigate(-1)}
          size={35}
        />
      </div>
      <div className="max-w-lg w-full bg-white shadow-xl rounded-2xl p-8 border border-orange-100">
        <div className="flex flex-col items-center mb-6">
          <div className="bg-orange-100 p-4 rounded-full mb-4">
            <FaUtensils className="text-[#ff4d2d] w-16 h-16 sm:w-20 sm:h-20 mb-4" />
          </div>
          <div className="text-3xl font-extrabold text-gray-900">
            Add Your Food Items
          </div>
        </div>

        <form className="space-y-6"  onSubmit={handleSubmit}>
          {/* Shop Name */}
          <div className="flex flex-col gap-1">
            <label className="text-sm font-semibold text-gray-700">
              Item Name
            </label>
            <input
              type="text"
              placeholder="Enter Item name"
              className="w-full px-4 py-3 rounded-xl border border-orange-200 
                 bg-orange-50/40 text-gray-800 placeholder-gray-400
                 focus:outline-none focus:ring-2 focus:ring-[#ff4d2d] focus:border-[#ff4d2d]
                 hover:border-[#ff4d2d] transition-all duration-200"
              onChange={(e) => setName(e.target.value)}
              value={name}
            />
          </div>

          {/* Banner Upload */}
          <div className="flex flex-col gap-1">
            <label className="text-sm font-semibold text-gray-700">
              Item Image
            </label>
            <input
              type="file"
              accept="image/*"
              className="w-full cursor-pointer rounded-xl border border-dashed border-orange-300 
                 bg-orange-50/30 px-4 py-3 text-sm text-gray-600
                 file:mr-4 file:py-2 file:px-4
                 file:rounded-full file:border-0
                 file:bg-[#ff4d2d] file:text-white file:font-semibold
                 hover:border-[#ff4d2d] transition-all duration-200"
              onChange={handleImage}
            />
            {banner && (
              <div>
                <img
                  src={banner}
                  alt=""
                  className="w-full h-48 object-cover rounded-lg border"
                />
              </div>
            )}
          </div>

          {/* Price */}
          <div className="flex flex-col gap-1">
            <label className="text-sm font-semibold text-gray-700">
              Price in ₹
            </label>
            <input
              type="number"
              min="0"
              step="1"
              placeholder="Enter price in ₹"
              className="w-full px-4 py-3 rounded-xl border border-orange-200 
                 bg-orange-50/40 text-gray-800 placeholder-gray-400
                 focus:outline-none focus:ring-2 focus:ring-[#ff4d2d] focus:border-[#ff4d2d]
                 hover:border-[#ff4d2d] transition-all duration-200"
              onChange={(e) => setPrice(e.target.value)}
              value={price}
            />
          </div>

          {/* categories */}
          <div className="flex flex-col gap-1">
            <label className="text-sm font-semibold text-gray-700">
              Select Category
            </label>
            <select
              className="w-full px-4 py-3 rounded-xl border border-orange-200 
                 bg-orange-50/40 text-gray-800 placeholder-gray-400
                 focus:outline-none focus:ring-2 focus:ring-[#ff4d2d] focus:border-[#ff4d2d]
                 hover:border-[#ff4d2d] transition-all duration-200"
              onChange={(e) => setCategory(e.target.value)}
              value={category}
            >
              <option value="" disabled>Select a category</option>
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
           </select>
          </div>

              {/* foodType */}
          <div className="flex flex-col gap-1">
            <label className="text-sm font-semibold text-gray-700">
              Select foodType
            </label>
            <select
              className="w-full px-4 py-3 rounded-xl border border-orange-200 
                 bg-orange-50/40 text-gray-800 placeholder-gray-400
                 focus:outline-none focus:ring-2 focus:ring-[#ff4d2d] focus:border-[#ff4d2d]
                 hover:border-[#ff4d2d] transition-all duration-200"
              onChange={(e) => setFoodType(e.target.value)}
              value={foodType}
            >
                <option value="Veg">Veg</option>
                <option value="Non-veg">Non-veg</option>

            </select>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-[#ff4d2d] text-white font-bold text-lg
               hover:bg-[#e63f27] hover:scale-[1.02]
               active:scale-95 transition-all duration-300 shadow-lg">
            Save Edit
          </button>
        </form>

      </div>
    </div>
  );
};

export default EditItem;
