/** @format */

import React from "react";
import { CiLocationOn } from "react-icons/ci";
import { FaSearch } from "react-icons/fa";
import { FaShoppingCart } from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import { FaUserCircle } from "react-icons/fa";
import { useState , useEffect  } from "react";
import { ImCross } from "react-icons/im";
import { serverUrl } from "../App";
import { setUserData } from "../redux/userSlice";
import axios from "axios";
import { CiSquarePlus } from "react-icons/ci";
import { RiUserReceivedLine } from "react-icons/ri";
import { useNavigate } from "react-router-dom";
import { setSearchItems } from "../redux/userSlice";

const Nav = () => {
  const { userData, city, cartItems } = useSelector((state) => state.user);
  const { myShopData }  = useSelector((state) => state.owner)
  const [showInfo, setShowInfo] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [query, setQuery] = useState("");
  const dispatch = useDispatch();
  const navigate = useNavigate();

   const handleSearchItems = async()=>{
    try{
        const result = await axios.get(`${serverUrl}/api/item/searchItems?query=${query}&city=${city}`,{
          withCredentials:true
        })
        dispatch(setSearchItems(result.data))
    }catch(error){
      console.log(error)
    }
  }

  useEffect(()=>{
    if(query.trim()){
      handleSearchItems();
    }else{
      dispatch(setSearchItems(null))
    }
  }, [query]);

  const handleLogout = async () => {
    try {
      const result = await axios.get(`${serverUrl}/api/auth/signout`, {
        withCredentials: true,
      });
      dispatch(setUserData(null));
    } catch (error) {
      console.log(error);
    }
  };
  return (
    <div className="w-full h-[80px] flex items-center justify-between md:justify-center gap-[30px] px-[20px] fixed top-0 z-[9999] bg-[#fff9f6] overflow-visible">
      {showSearch && userData.user.role == "user" && (
        <div className="w-[90%] h-[70px] bg-white shadow-xl rounded-lg items-center gap-[20px] flex fixed top-[80px] left-[5%]">
          {/* location and icon */}
          <div className="flex items-center w-[30%] overflow-hidden gap-[10px] px-[10px] border-r-[2px] border-gray-400">
            <CiLocationOn size={25} className=" text-[#ff4d2d]" />
            <div className="w-[80%] truncate text-gray-600">{city}</div>
          </div>

          {/* search bar */}
          <div className="w-[80%] flex items-center gap-[10px]">
            <FaSearch size={25} className="text-[#ff4d2d]" />

            <input
              onChange={(e) => setQuery(e.target.value)}
              value={query}
              type="text"
              placeholder="Search for restaurant, cuisine or a dish"
              className="outline-none px-[10px] text-gray-700 w-full"
            />
          </div>
        </div>
      )}
      <h1 className="text-3xl font-bold mb-2 text-[#ff4d2d]">Foodie</h1>
      {userData.user.role == "user" && (
        <div className="md:w-[60%] lg:w-[40%] h-[70px] bg-white shadow-xl rounded-lg items-center gap-[20px] hidden md:flex px-4">
          {/* location and icon */}
          <div className="flex items-center w-[30%] overflow-hidden gap-[10px] px-[10px] border-r-[2px] border-gray-400">
            <CiLocationOn size={25} className=" text-[#ff4d2d]" />
            <div className="w-[80%] truncate text-gray-600">{city}</div>
          </div>

          {/* search bar */}
          <div className="w-[80%] flex items-center gap-[10px]">
            <FaSearch size={25} className="text-[#ff4d2d]" />
            <input
              onChange={(e) => setQuery(e.target.value)}
              value={query}
              type="text"
              placeholder="Search for restaurant, cuisine or a dish"
              className="outline-none px-[10px] text-gray-700 w-full"
            />
          </div>
        </div>
      )}

      <div className="flex items-center gap-5">
        {/* cart and profile icon */}

        {userData.user.role == "user" &&
          (showSearch ? (
            <ImCross
              size={10}
              className="text-[#ff4d2d]"
              onClick={() => setShowSearch((prev) => !prev)}
            />
          ) : (
            <FaSearch
              size={25}
              className="text-[#ff4d2d] md:hidden"
              onClick={() => setShowSearch((prev) => !prev)}
            />
          ))}

        {userData.user.role == "owner"? 
          <>
          {myShopData && 
          <>
          <button className="hidden md:flex items-center gap-1 p-2 cursor-pointer rounded-full bg-[#ff4d2d]/10  text-[#ff4d2d]" onClick={() => navigate("/addfood")}>
            <CiSquarePlus size={25}/>
            <span>Add food items</span>
          </button>
          <button className="md:hidden flex items-center  p-2 cursor-pointer rounded-full bg-[#ff4d2d]/10  text-[#ff4d2d]" onClick={() => navigate("/addfood")}>
            <CiSquarePlus size={25}/>
          </button>
          </>
          }
          
            
           
          <div className="relative hidden md:flex items-center  p-2 cursor-pointer rounded-full bg-[#ff4d2d]/10  text-[#ff4d2d]" onClick={()=>navigate("/myorders")}>
            <RiUserReceivedLine  size={25}/>
            <span >My Orders</span>
            <span className="absolute -right-2 -top-2 text-xs font-bold text-white bg-[#ff4d2d] rounded-full px-[6px] py-[1px] ">0</span>
          </div>

          <div className="relative md:hidden flex items-center  p-2 cursor-pointer rounded-full bg-[#ff4d2d]/10  text-[#ff4d2d]" onClick={()=>navigate("/myorders")}>
            <RiUserReceivedLine  size={25}/>
            {/* <span className="absolute -right-2 -top-2 text-xs font-bold text-white bg-[#ff4d2d] rounded-full px-[6px] py-[1px] ">0</span> */}
          </div>
          </> : (
            <>
            {userData.user.role == "user" &&
            <div className="cursor-pointer relative">
            <FaShoppingCart size={25} className="text-[#ff4d2d]" onClick={()=>navigate("/cart")}/>
            <span className="absolute right-[-9px] top-[-12px] text-[#ff4d2d]">
              {cartItems.length}
            </span>
          </div>
          }
      

        <button className="hidden md:block px-3 py-1 rounded-lg bg-[#ff4d2d]/10 text-[#ff4d2d] text-sm font-medium" onClick={()=>navigate("/myorders")}>
          My Order
        </button>
            </>
          )
          
        }

       
          

        {/* MY profile */}
        <div
          className="w-10 h-10 rounded-full bg-[#ff4d2d] text-white flex items-center justify-center font-semibold text-lg cursor-pointer select-none"
          onClick={() => setShowInfo((prev) => !prev)}>
          {userData?.user?.fullName ? (
            userData.user.fullName.slice(0, 1).toUpperCase()
          ) : (
            <FaUserCircle size={22} />
          )}
        </div>
        <div className="relative">
  

  {showInfo && (
    <div className="
      absolute right-0 mt-5
      w-[200px] bg-white shadow-2xl rounded-xl p-5
      flex flex-col gap-3 z-[9999]
    ">
      <div className="text-[17px] font-semibold">
        {userData?.user?.fullName}
      </div>

      {userData.user.role === "user" && (
        <div
          className="md:hidden text-[#ff4d2d] font-semibold cursor-pointer"
          onClick={() => navigate("/myorders")}
        >
          My Orders
        </div>
      )}

      <div
        className="text-[#ff4d2d] font-semibold cursor-pointer"
        onClick={handleLogout}
      >
        Log Out
      </div>
    </div>
  )}
</div>
      </div>

      
    </div>
  );
};

export default Nav;
