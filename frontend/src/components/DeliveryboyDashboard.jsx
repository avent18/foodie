/** @format */

import React, { useEffect } from "react";
import Nav from "./Nav";
import { useSelector } from "react-redux";
import { serverUrl } from "../App";
import axios from "axios";
import { useState } from "react";
import DeliveryBoyTracking from "./DeliveryBoyTracking";
import { ResponsiveContainer, Tooltip } from "recharts";
import { CartesianGrid, BarChart, XAxis, YAxis, Bar } from "recharts";
import { FaInfoCircle } from "react-icons/fa";

const DeliveryboyDashboard = () => {
  const { userData, socket } = useSelector((state) => state.user);
  const [showOtpBox, setShowOtpBox] = useState(false);
  const [currentOrder, setCurrentOrder] = useState();
  const [availableAssignments, setAvailableAssignments] = useState([]);
  const [otp, setOtp] = useState("");
  const [myLocation, setMyLocation] = useState({});
  const [todayDeliveries, setTodayDeliveries] = useState([]);

  useEffect(() => {
    if (!socket || userData.role !== "deliveryBoy") return;
    let watchId;

    if (navigator.geolocation) {
      watchId = navigator.geolocation.watchPosition(
        (position) => {
          const latitude = position.coords.latitude;
          const longitude = position.coords.longitude;

          setMyLocation({
            coordinates: [longitude, latitude],
          });

          socket.emit("updateLocation", {
            latitude,
            longitude,
            userId: userData.user._id,
          });
        },
        (error) => {
          console.log(error);
        },
        {
          enableHighAccuracy: true,
        },
      );
    }

    return () => {
      if (watchId && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, [socket, userData]);

  const getAssignments = async () => {
    try {
      const result = await axios.get(`${serverUrl}/api/order/getassignments`, {
        withCredentials: true,
      });
      console.log("Assignments:", result.data);
      setAvailableAssignments(result.data);
    } catch (error) {
      console.log(error);
    }
  };

  const getCurrentOrder = async () => {
    try {
      const result = await axios.get(`${serverUrl}/api/order/getcurrentOrder`, {
        withCredentials: true,
      });
      console.log(result.data);
      setCurrentOrder(result.data || null);
    } catch (error) {
      console.log(error);
      console.log("Status:", error.response?.status);
      console.log("Data:", error.response?.data);
      setCurrentOrder(null);
    }
  };

  const acceptOrder = async (assignmentId) => {
    try {
      const result = await axios.get(
        `${serverUrl}/api/order/acceptedOrder/${assignmentId}`,
        {
          withCredentials: true,
        },
      );
      await getCurrentOrder();
      await getAssignments();
    } catch (error) {
      console.log(error);
    }
  };

  const sendOtp = async () => {
    try {
      const result = await axios.post(
        `${serverUrl}/api/order/senddeliveryotp`,
        {
          orderId: currentOrder._id,
          shopOrderId: currentOrder.shopOrder._id,
        },
        {
          withCredentials: true,
        },
      );
      setShowOtpBox(true);
      console.log(result.data);
    } catch (error) {
      console.log(error);
    }
  };

  const verifyOtp = async () => {
    try {
      console.log("message", {
        orderId: currentOrder._id,
        shopOrderId: currentOrder.shopOrder._id,
        otp,
      });
      const result = await axios.post(
        `${serverUrl}/api/order/verifydeliveryotp`,
        {
          orderId: currentOrder._id,
          shopOrderId: currentOrder.shopOrder._id,
          otp,
        },
        {
          withCredentials: true,
        },
      );
      setShowOtpBox(false);
      setOtp("");
      await getCurrentOrder();
      await getAssignments();
    } catch (error) {
      console.log(error.response?.data);
    }
  };

  useEffect(() => {
    socket?.on("newAssignment", (data) => {
      if (data.sentTo == userData.user._id) {
        setAvailableAssignments([...availableAssignments, data]);
      }
    });
    return () => {
      socket?.off("newAssignment");
    };
  }, [socket]);

  const handleTodayDeliveries = async () => {
    try {
      const result = await axios.get(`${serverUrl}/api/order/todaydeliveries`, {
        withCredentials: true,
      });
      console.log("todayDeliveries", result.data);
      setTodayDeliveries(result.data);
    } catch (error) {
      console.log(error.response?.data);
    }
  };

  useEffect(() => {
    if (!userData) return;
    getAssignments();
    getCurrentOrder();
    handleTodayDeliveries();
  }, [userData]);

  const ratePerDelivery = 50;
  const todayEarning = todayDeliveries.reduce(
    (sum, d) => sum + d.count * ratePerDelivery,
    0,
  );

  return (
    <div className="w-full min-h-screen bg-[#fff7f2] flex">
      <Nav />

      <div className="w-full max-w-[900px] mx-auto flex flex-col gap-6 py-8 items-center">
        {/* Welcome Card */}
        <div className="w-[95%] bg-white rounded-3xl shadow-lg p-6 border border-orange-100">
          <h1 className="text-2xl font-semibold text-gray-800">
            Welcome Back,{" "}
            <span className="text-orange-500">{userData?.user?.fullName}</span>
          </h1>

          <p className="text-gray-600 mt-2 text-sm">
            <span className="font-medium">Lat:</span>{" "}
            {userData?.user?.location?.coordinates?.[1]} |{" "}
            <span className="font-medium">Lon:</span>{" "}
            {userData?.user?.location?.coordinates?.[0]}
          </p>
        </div>

        {/* Today Deliveries */}
        <div className="bg-white rounded-2xl shadow-lg p-5 border border-orange-100">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-xl font-bold text-gray-800">
              Today's Deliveries
            </h1>

            <span className="px-3 py-1 bg-orange-100 text-orange-600 text-sm rounded-full font-medium">
              Live Stats
            </span>
          </div>

          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={todayDeliveries}>
              <CartesianGrid strokeDasharray="3 3" />

              <XAxis dataKey="hour" tickFormatter={(h) => `${h}:00`} />

              <YAxis allowDecimals={false} />

              <Tooltip
                formatter={(value) => [`${value}`, "Orders"]}
                labelFormatter={(label) => `${label}:00`}
              />

              <Bar dataKey="count" fill="#f97316" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>

          {todayDeliveries.length === 0 && (
            <p className="text-center text-gray-500 mt-4">
              No deliveries completed today
            </p>
          )}

          <div className="flex items-center gap-2 border rounded  border-gray-200">
            <p><span className="text-orange-600">Today's Earnings:</span> <span className="text-green-600">₹{todayEarning}</span></p>

            <div className="relative group">
              <FaInfoCircle className="text-gray-500 cursor-pointer" />

              <span className="absolute bottom-6 left-0 hidden group-hover:block bg-black text-white text-xs px-2 py-1 rounded">
                One delivery = ₹50
              </span>
            </div>
          </div>
        </div>

        {/* Available Orders Section */}
        {!currentOrder && (
          <div className="w-[95%]">
            <h1 className="text-xl font-semibold text-gray-800 mb-4">
              Available Orders
            </h1>

            <div className="flex flex-col gap-4">
              {availableAssignments.length > 0 ? (
                availableAssignments.map((a, index) => (
                  <div
                    key={index}
                    className="bg-white rounded-2xl shadow-md p-5 border border-orange-100 
              hover:shadow-xl transition duration-300 cursor-pointer">
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-lg font-semibold text-gray-900">
                          {a.shopName}
                        </p>
                        <p className="text-lg font-semibold text-gray-700">
                          {a.items.length} items | ₹{a.subtotal}/-
                        </p>
                        <div className="text-sm text-gray-500 mt-2 space-y-1">
                          <span className="text-orange-800 bg-orange-300/10 rounded px-2 py-1 text-xs font-medium">
                            Delivery Address
                          </span>

                          <p>{a.deliveryAddress?.text}</p>

                          <p className="text-xs text-gray-400">
                            Lat: {a.deliveryAddress?.latitude} | Lon:{" "}
                            {a.deliveryAddress?.longitude}
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() => acceptOrder(a.assignmentId)}
                        className="bg-orange-500 hover:bg-orange-600 text-white 
                  px-4 py-2 rounded-xl text-sm font-medium transition duration-200">
                        Accept
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="bg-white p-6 rounded-2xl shadow-md text-center text-gray-500">
                  No Available Orders
                </div>
              )}
            </div>
          </div>
        )}

        {currentOrder && (
          <div className="w-[95%] bg-white rounded-3xl shadow-xl border border-orange-200 p-6 space-y-5 transition hover:shadow-2xl">
            {/* Header */}
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold text-gray-800">
                🚚 Current Order
              </h2>
              <span className="px-3 py-1 text-xs font-medium bg-orange-100 text-orange-600 rounded-full">
                {currentOrder?.shopOrder?.status}
              </span>
            </div>

            {/* Shop Info */}
            <div className="space-y-1">
              <p className="text-lg font-semibold text-gray-900">
                {currentOrder?.shopOrder?.shop?.name || "Shop"}
              </p>

              <p className="text-sm text-gray-500">
                {currentOrder?.shopOrder?.shopOrderItems?.length} items
              </p>
            </div>

            {/* Divider */}
            <div className="border-t border-gray-200"></div>

            {/* Delivery Address */}
            <div className="space-y-2">
              <p className="text-xs font-medium text-orange-600 uppercase tracking-wide">
                Delivery Address
              </p>

              <p className="text-sm text-gray-700 leading-relaxed">
                {currentOrder?.deliveryAddress?.text}
              </p>

              <p className="text-xs text-gray-400">
                📍 Lat: {currentOrder?.customerLocation?.lat} | Lon:{" "}
                {currentOrder?.customerLocation?.lon}
              </p>
            </div>

            {/* Track */}
            <div className="space-y-3">
              <DeliveryBoyTracking
                data={{
                  ...currentOrder,
                  deliveryBoyLocation: myLocation,
                }}
              />
              {!showOtpBox ? (
                <button
                  className="w-full bg-green-700 rounded text-white "
                  onClick={sendOtp}>
                  Mark as Delivered
                </button>
              ) : (
                <div className="mt-6 p-6 rounded-2xl bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-200 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 flex items-center justify-center bg-indigo-500 text-white rounded-full text-lg font-semibold shadow">
                      otp
                    </div>

                    <div>
                      <p className="text-sm text-gray-500">
                        Verification Required
                      </p>
                      <p className="text-base  font-semibold text-gray-800">
                        Enter OTP sent to{" "}
                        <span className="text-indigo-600 font-bold">
                          {currentOrder.user.fullName} :
                        </span>
                        <input
                          className="border rounded "
                          placeholder="Enter otp"
                          onChange={(e) => setOtp(e.target.value)}
                          value={otp}
                        />
                        <button
                          className="bg-gray-400 rounded p-1"
                          onClick={verifyOtp}>
                          Submit Otp
                        </button>
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Price Section */}
            <div className="flex justify-between items-center pt-3 border-t border-gray-200">
              <span className="text-sm text-gray-500">Subtotal</span>
              <span className="text-lg font-semibold text-orange-600">
                ₹{currentOrder?.shopOrder?.subtotal}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DeliveryboyDashboard;
