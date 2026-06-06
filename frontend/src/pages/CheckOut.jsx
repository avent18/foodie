import React, { useEffect } from 'react'
import {useNavigate} from "react-router-dom";
import {GrLinkPrevious }from "react-icons/gr";
import { IoLocation } from "react-icons/io5";
import { BiCurrentLocation } from "react-icons/bi";
import { FaSearch } from "react-icons/fa";
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import { useDispatch, useSelector } from 'react-redux';
import "leaflet/dist/leaflet.css"
import { useState } from 'react';
import { setAddress, setLocation } from '../redux/mapSlice';
import axios from 'axios';
import {serverUrl} from "../App"
import { addMyOrder } from '../redux/userSlice';


function RecenterMap({location}){
   if(location.lat && location.lon){
     const map = useMap();
    map.setView([location.lat,location.lon], 16, {animate:true})
   }
}

const CheckOut = () => {
   const {location, address} = useSelector(state=>state.map)
   const {cartItems, totalAmount} = useSelector(state=>state.user);
   const apikey = import.meta.env.VITE_GEOAPI_KEY;
   const dispatch = useDispatch();
   const [addressInput, setAddressInput] = useState("")
   const [paymentMethod, setPaymentMethod] = useState("cod");
   const center = location?.lat && location?.lon
  ? [location.lat, location.lon]
  : [28.6139, 77.2090];
  const navigate = useNavigate();

  const deliveryFee = totalAmount>500?0:99;
  const amountWithDeliveryFee  = totalAmount + deliveryFee;

  const onDragEnd = (e)=>{
    const {lat, lng} = e.target._latlng
    dispatch(setLocation({lat:lat, lon:lng}))
   getAddressByLatlng(lat, lng)
  }

  const getAddressByLatlng = async(lat, lng)=>{
    try {
      
      const response = await axios.get(`https://api.geoapify.com/v1/geocode/reverse?lat=${lat}&lon=${lng}&format=json&apiKey=${apikey}`);
      const result = response.data.results?.[0];
      const fullAddress =
      result?.formatted ||
      result?.address_line2 ||
      result?.address_line1 ||
      "";
      dispatch(setAddress(fullAddress))
    } catch (error) {
      console.log(error)
    }
  }

  const getCurrentLocation = () => {
  if (!navigator.geolocation) {
    alert("Geolocation is not supported by your browser");
    return;
  }

  navigator.geolocation.getCurrentPosition(
    (position) => {
      const latitude = position.coords.latitude;
      const longitude = position.coords.longitude;

      dispatch(setLocation({ lat: latitude, lon: longitude }));
      getAddressByLatlng(latitude, longitude)
    },
    (error) => {
      console.error("Location error:", error);
      alert("Location access denied or unavailable");
    },
    {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0,
    }
  );
};


const getLatLngByAddress = async()=>{
try {
  const result = await axios.get(`https://api.geoapify.com/v1/geocode/search?text=${encodeURIComponent(addressInput)}&apiKey=${apikey}`)
 
  const {lat, lon} =  result.data.features[0].properties;
  dispatch(setLocation({lat, lon}))
} catch (error) {
  console.log(error)
}
}


const handlePlaceOrder = async()=>{
  try {
    const result = await axios.post(`${serverUrl}/api/order/placeorder`,{
      paymentMethod,
      deliveryAddress:{
        text:addressInput,
        latitude:location.lat,
        longitude:location.lon
      },
      totalAmount,
      cartItems
    },{withCredentials:true})
   

    if(paymentMethod === "cod"){
    dispatch(addMyOrder(result.data))
    navigate("/placed")
    }else{
     const orderId = result.data.orderId;
     const razorOrder = result.data.razorOrder
     openRazorpayWindow(orderId, razorOrder);
    }
    
  } catch (error) {
    console.log("STATUS 👉", error);
  }
}

const openRazorpayWindow = (orderId, razorOrder)=>{
     const options = {
      key: import.meta.env.VITE_RAZORPAY_APIKEY_ID,
      amount: razorOrder.amount,
      currency: 'INR',
      name: 'Foodie',
      description: 'Test Transaction',
      order_id: razorOrder.id,
      handler:async function(response){
        try{
          const verifyResponse = await axios.post(`${serverUrl}/api/order/verifypayment`,{
            razorpay_payment_id: response.razorpay_payment_id,
            orderId
          },{withCredentials:true})
          dispatch(addMyOrder(verifyResponse.data));
          navigate("/placed")

        }catch(error){
          console.log("Payment verification error", error)
        }
      }
     }

      const rzp = new window.Razorpay(options);
      rzp.open();
}

useEffect(()=>{
  setAddressInput(address)
},[address])
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#fff6f2] via-[#fff] to-[#fff1ea] px-3 sm:px-6 py-6 flex justify-center">
  <div className="w-full max-w-[900px]">

    {/* HEADER */}
    <div className="flex items-center gap-4 mb-6">
      <button
        onClick={() => navigate(-1)}
        className="
          p-2 rounded-full
          bg-white shadow-md
          hover:bg-[#ff4d2d] hover:text-white
          transition
        "
      >
        <GrLinkPrevious size={22} />
      </button>

      <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900">
        Checkout
      </h1>
    </div>

    {/* MAIN CARD */}
    <div
      className="
        w-full
        bg-white/90 backdrop-blur
        rounded-3xl
        shadow-2xl
        border border-gray-100
        p-4 sm:p-6
        space-y-6
      "
    >
      {/* TITLE */}
      <h1 className="text-lg sm:text-xl font-bold text-gray-800">
        Confirm your delivery location
      </h1>

      {/* LOCATION SECTION */}
      <section className="space-y-4">
        <h2 className="text-base sm:text-lg font-semibold flex items-center gap-2 text-gray-800">
          <IoLocation size={20} className="text-[#ff4d2d]" />
          Delivery Location
        </h2>

        {/* SEARCH BAR */}
        <div
          className="
            flex items-center gap-2
            bg-gray-100
            rounded-xl
            p-2
          "
        >
          <input
            type="text"
            placeholder="Enter your delivery address"
            value={addressInput}
            onChange={(e) => setAddressInput(e.target.value)}
            className="
              flex-1
              bg-transparent
              outline-none
              px-3 py-2
              text-sm sm:text-base
            "
          />

          <button
            onClick={getLatLngByAddress}
            className="
              p-2 rounded-lg
              bg-white shadow
              hover:bg-[#ff4d2d] hover:text-white
              transition
            "
          >
            <FaSearch />
          </button>

          <button
            onClick={getCurrentLocation}
            className="
              p-2 rounded-lg
              bg-white shadow
              hover:bg-[#ff4d2d] hover:text-white
              transition
            "
          >
            <BiCurrentLocation />
          </button>
        </div>

        {/* MAP CARD */}
        <div
          className="
            rounded-2xl
            overflow-hidden
            border
            shadow-inner
          "
        >
          <div className="h-[220px] sm:h-[300px] w-full">
            <MapContainer
              className="w-full h-full"
              zoom={16}
              center={center}
              style={{ height: "100%", width: "100%" }}
            >
              <TileLayer
                attribution='&copy; OpenStreetMap contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              <RecenterMap location={location} />

              {location?.lat && location?.lon && (
                <Marker
                  position={[location.lat, location.lon]}
                  draggable
                  eventHandlers={{ dragend: onDragEnd }}
                >
                  <Popup>{address || "Delivery Location"}</Popup>
                </Marker>
              )}
            </MapContainer>
          </div>
        </div>
      </section>

{/* payment section */}
      <section className="mt-8">
  <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900 mb-4">
    Payment Method
  </h1>

  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
    {/* CASH ON DELIVERY */}
    <div
      onClick={() => setPaymentMethod("cod")}
      className={`
        cursor-pointer
        p-5 rounded-2xl
        border
        flex items-center gap-4
        transition-all duration-300
        ${
          paymentMethod === "cod"
            ? "border-green-600 bg-green-50 shadow-lg"
            : "border-gray-200 bg-white hover:shadow-md"
        }
      `}
    >
      <div
        className={`
          w-12 h-12 rounded-full
          flex items-center justify-center
          font-bold
          ${
            paymentMethod === "cod"
              ? "bg-green-600 text-white"
              : "bg-green-100 text-green-700"
          }
        `}
      >
        ₹
      </div>

      <div className="flex-1">
        <h2 className="text-base font-semibold text-gray-900">
          Cash on Delivery
        </h2>
        <p className="text-sm text-gray-500">
          Pay when your food arrives 🍽️
        </p>
      </div>

      {paymentMethod === "cod" && (
        <span className="text-xs font-bold text-green-700">
          SELECTED
        </span>
      )}
    </div>

    {/* ONLINE PAYMENT */}
    <div
      onClick={() => setPaymentMethod("online")}
      className={`
        cursor-pointer
        p-5 rounded-2xl
        border
        flex items-center gap-4
        transition-all duration-300
        ${
          paymentMethod === "online"
            ? "border-[#ff4d2d] bg-[#ff4d2d]/10 shadow-lg"
            : "border-gray-200 bg-white hover:shadow-md"
        }
      `}
    >
      <div
        className={`
          w-12 h-12 rounded-full
          flex items-center justify-center
          font-bold
          ${
            paymentMethod === "online"
              ? "bg-[#ff4d2d] text-white"
              : "bg-[#ff4d2d]/10 text-[#ff4d2d]"
          }
        `}
      >
        💳
      </div>

      <div className="flex-1">
        <h2 className="text-base font-semibold text-gray-900">
          Online Payment
        </h2>
        <p className="text-sm text-gray-500">
          UPI • Card • NetBanking
        </p>
      </div>

      {paymentMethod === "online" && (
        <span className="text-xs font-bold text-[#ff4d2d]">
          SELECTED
        </span>
      )}
    </div>
  </div>
</section>

      {/* Amount Section */}
    <section className="mt-8">
  <div className="text-lg sm:text-xl font-extrabold text-gray-900 mb-3">
    Order Summarization
  </div>

  <div
    className="
      rounded-2xl
      border border-gray-200
      bg-white
      p-4 sm:p-5
      space-y-3
      shadow-sm
    "
  >
    {cartItems.map((item, index) => (
      <div
        key={index}
        className="
          flex justify-between items-center
          text-sm sm:text-base
          text-gray-700
        "
      >
        <span className="font-medium truncate max-w-[70%]">
          {item.name} × {item.quantity}
        </span>

        <span className="font-semibold text-gray-900">
          ₹{item.price * item.quantity}
        </span>
      </div>
    ))}

    <hr className="border-dashed border-gray-300 my-3" />

    <div className="flex justify-between text-sm sm:text-base text-gray-600">
      <span>Subtotal</span>
      <span className="font-semibold text-gray-900">
        ₹{totalAmount}
      </span>
    </div>

    <div className="flex justify-between text-sm sm:text-base text-gray-600">
      <span>Delivery Fee</span>
      <span
        className={`font-semibold ${
          deliveryFee === 0 ? "text-green-600" : "text-gray-900"
        }`}
      >
        {deliveryFee === 0 ? "FREE" : `₹${deliveryFee}`}
      </span>
    </div>

    <hr className="border-dashed border-gray-300 my-3" />

    <div className="flex justify-between text-sm sm:text-base text-gray-600">
      <span className='text-orange-500 p-2 font-semibold bg-gray-800 rounded-xl'>Total Payable Amount</span>
      <span className='text-orange-500 p-2 font-semibold bg-gray-800 rounded-xl'>
        ₹{" "}{amountWithDeliveryFee}
      </span>
    </div>
  </div>
</section>


{/* place order button */}
<button className='w-full bg-orange-700 text-white py-3 rounded-xl' onClick={()=>{
    console.log("BUTTON CLICKED");
    handlePlaceOrder();
  }}>
  {paymentMethod == "cod" ? "Place Order" : "Pay & Place Order"}
</button>
    </div>
  </div>
</div>
  )
}

export default CheckOut