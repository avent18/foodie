/** @format */

import React from "react";
import { GrLinkPrevious } from "react-icons/gr";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { FaUtensils } from "react-icons/fa";
import {useState} from "react"
import axios from "axios";
import { serverUrl } from "../App";
import { setMyShopData } from "../redux/ownerSlice";

const CreateEditShop = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch()
  const { myShopData } = useSelector((state) => state.owner);
  const {city, state, currentAddress} = useSelector(state=>state.user);
  const [name, setName] = useState(myShopData?.name || "")
  const [address, setAddress] = useState(myShopData?.address || currentAddress)
  const [City, setCity] = useState(myShopData?.city ||city)
  const [State, setState] = useState(myShopData?.state|| state)

  const [banner, setBanner] = useState(myShopData?.image || null);
  const [backendImage, setBackendImage] = useState(null)
  


  const handleImage = (e)=>{
    const file = e.target.files[0]
    setBackendImage(file)
    setBanner(URL.createObjectURL(file))
  }

  const handleSubmit = async(e)=>{
    e.preventDefault();
    try {
       const formData =  new FormData();
       formData.append("name", name)
       formData.append("city", city)
       formData.append("state", state)
       formData.append("address", address)
       if(backendImage){
        formData.append("image", backendImage)
       }
       const result = await axios.post(`${serverUrl}/api/shop/createnedit`, formData, {
       withCredentials: true,
       })
       dispatch(setMyShopData(result.data))
       navigate("/")
    } catch (error) {
      console.log(error)
    }
  }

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
            {myShopData ? "Edit Shop" : "Add Shop"}
          </div>
        </div>

        <form className="space-y-6">
          {/* Shop Name */}
          <div className="flex flex-col gap-1">
            <label className="text-sm font-semibold text-gray-700">
              Shop Name
            </label>
            <input
              type="text"
              placeholder="Enter shop name"
              className="w-full px-4 py-3 rounded-xl border border-orange-200 
                 bg-orange-50/40 text-gray-800 placeholder-gray-400
                 focus:outline-none focus:ring-2 focus:ring-[#ff4d2d] focus:border-[#ff4d2d]
                 hover:border-[#ff4d2d] transition-all duration-200"
            onChange={(e)=>setName(e.target.value)} value={name}/>
          </div>

          {/* Banner Upload */}
          <div className="flex flex-col gap-1">
            <label className="text-sm font-semibold text-gray-700">
              Banner Image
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
            onChange={handleImage}/>
            {banner && 
            <div>
              <img src={banner} alt="" className="w-full h-48 object-cover rounded-lg border"/>
            </div>
            }
            
          </div>

          {/* State + City */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-sm font-semibold text-gray-700">
                State
              </label>
              <input
                type="text"
                placeholder="e.g. Delhi"
                className="w-full px-4 py-3 rounded-xl border border-orange-200 
                   bg-orange-50/40 text-gray-800
                   focus:outline-none focus:ring-2 focus:ring-[#ff4d2d]
                   hover:border-[#ff4d2d] transition-all duration-200"
              onChange={(e)=>setState(e.target.value)} value={State}/>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-sm font-semibold text-gray-700">
                City
              </label>
              <input
                type="text"
                placeholder="e.g. Mainpuri"
                className="w-full px-4 py-3 rounded-xl border border-orange-200 
                   bg-orange-50/40 text-gray-800
                   focus:outline-none focus:ring-2 focus:ring-[#ff4d2d]
                   hover:border-[#ff4d2d] transition-all duration-200"
              onChange={(e)=>setCity(e.target.value)} value={City}/>
            </div>
          </div>

          {/* Address */}
          <div className="flex flex-col gap-1">
            <label className="text-sm font-semibold text-gray-700">
              Address
            </label>
            <input
              type="text"
              placeholder="Provide full address"
              className="w-full px-4 py-3 rounded-xl border border-orange-200 
                 bg-orange-50/40 text-gray-800
                 focus:outline-none focus:ring-2 focus:ring-[#ff4d2d]
                 hover:border-[#ff4d2d] transition-all duration-200"
            onChange={(e)=>setAddress(e.target.value)} value={address}/>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-[#ff4d2d] text-white font-bold text-lg
               hover:bg-[#e63f27] hover:scale-[1.02]
               active:scale-95 transition-all duration-300 shadow-lg" onClick={handleSubmit}>
            {myShopData ? "Update Shop" : "Save Shop"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateEditShop;
