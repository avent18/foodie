/** @format */

import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { serverUrl } from "../App";
import axios from "axios";
import { GrLinkPrevious } from "react-icons/gr";
import {socket} from "../App"

import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
} from "react-leaflet";


/* ------------------ Custom Map Icons ------------------ */

const deliveryIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/1048/1048315.png",
  iconSize: [35, 35],
  iconAnchor: [17, 35],
});

const homeIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/25/25694.png",
  iconSize: [35, 35],
  iconAnchor: [17, 35],
});

/* ------------------ Map Component ------------------ */

const OrderMap = ({ deliveryAddress, deliveryBoyLocation }) => {
  if (
    !deliveryAddress?.latitude ||
    !deliveryAddress?.longitude ||
    !deliveryBoyLocation?.coordinates
  )
    return null;

  // Customer location (already lat/lon)
  const customerLat = deliveryAddress.latitude;
  const customerLon = deliveryAddress.longitude;

  // Delivery Boy location (GeoJSON: [lon, lat])
  const deliveryLat = deliveryBoyLocation.coordinates[1];
  const deliveryLon = deliveryBoyLocation.coordinates[0];

  const path = [
    [deliveryLat, deliveryLon],
    [customerLat, customerLon],
  ];

  return (
    <div className="h-80 rounded-xl overflow-hidden shadow-lg border">
      <MapContainer
        center={[deliveryLat, deliveryLon]}
        zoom={14}
        className="h-full w-full">
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Delivery Boy */}
        <Marker position={[deliveryLat, deliveryLon]}>
          <Popup>Delivery Partner</Popup>
        </Marker>

        {/* Customer */}
        <Marker position={[customerLat, customerLon]}>
          <Popup>Customer Location</Popup>
        </Marker>

        <Polyline positions={path} color="orange" />
      </MapContainer>
    </div>
  );
};

/* ------------------ Main Page ------------------ */

const TrackOrderPage = () => {

  const { orderId } = useParams();
  const navigate = useNavigate();
  const [currentOrder, setCurrentOrder] = useState(null);
  const [liveLocation, setLiveLocation] = useState({});

  const handleGetOrder = async () => {
    try {
      const result = await axios.get(
        `${serverUrl}/api/order/getorderbyid/${orderId}`,
        { withCredentials: true },
      );
      console.log(result.data);
      setCurrentOrder(result.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(()=>{
    socket.on('updateDeliveryLocation',({deliveryBoyId, latitude, longitude })=>{
setLiveLocation(prev=>({
  ...prev,
  [deliveryBoyId]:{lat:latitude, lon:longitude}
}))
    })
  })

  useEffect(() => {
    handleGetOrder();
  }, [orderId]);

  if (!currentOrder) return null;

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-full bg-white shadow hover:bg-orange-500 hover:text-white transition">
            <GrLinkPrevious size={22} />
          </button>

          <div>
            <h1 className="text-2xl font-extrabold text-gray-900">
              Track Order
            </h1>
            <p className="text-sm text-gray-500">
              Order #{currentOrder._id.slice(-6)}
            </p>
          </div>
        </div>

        {/* Shop Orders */}
        {currentOrder.shopOrders.map((shopOrder, index) => {
          const isDelivered = shopOrder.status === "delivered";

          return (
            <div
              key={index}
              className="bg-white p-6 rounded-2xl shadow-md border border-gray-100 space-y-6">
              {/* Shop Header */}
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-lg font-bold text-gray-800">
                    {shopOrder.shop?.name}
                  </h2>
                  <p className="text-sm text-gray-500 mt-1">
                    Payment: {currentOrder.paymentMethod}
                  </p>
                </div>

                <span
                  className={`px-4 py-1 rounded-full font-semibold text-sm capitalize
                  ${
                    isDelivered
                      ? "bg-green-100 text-green-600"
                      : "bg-orange-100 text-orange-600"
                  }`}>
                  {shopOrder.status}
                </span>
              </div>

              {/* Delivery Address */}
              <div className="bg-gray-50 p-4 rounded-xl border">
                <p className="text-sm text-gray-500">Delivery Address</p>
                <p className="font-medium text-gray-800">
                  {currentOrder.deliveryAddress?.text}
                </p>
              </div>

              {/* Items */}
              <div className="space-y-3">
                {shopOrder.shopOrderItems?.map((item, i) => (
                  <div
                    key={i}
                    className="flex justify-between items-center bg-orange-50/40 p-3 rounded-lg">
                    <div className="flex items-center gap-3">
                      <img
                        src={item.item?.image}
                        alt=""
                        className="w-14 h-14 rounded-lg object-cover"
                      />
                      <div>
                        <p className="font-medium">{item.name}</p>
                        <p className="text-sm text-gray-500">
                          ₹{item.price} × {item.quantity}
                        </p>
                      </div>
                    </div>

                    <p className="font-semibold">
                      ₹{item.price * item.quantity}
                    </p>
                  </div>
                ))}
              </div>

              {/* Subtotal */}
              <div className="flex justify-between pt-4 border-t font-semibold text-gray-800">
                <p>Subtotal</p>
                <p>₹{shopOrder.subtotal}</p>
              </div>

              {/* Conditional Section */}
              {!isDelivered ? (
                <>
                  {/* Delivery Partner Info */}

                  <div className="bg-blue-50 border border-blue-200 p-5 rounded-2xl shadow-sm flex items-center gap-4">
                    {/* Avatar */}
                    <div className="w-14 h-14 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xl shadow">
                      {shopOrder.assignedDeliveryBoy?.fullName?.charAt(0) ||
                        "D"}
                    </div>

                    {/* Info */}
                    <div className="flex-1">
                      <p className="text-sm text-gray-500">
                        Your Delivery Agent
                      </p>
                      <p className="font-semibold text-gray-800 text-lg">
                        {shopOrder.assignedDeliveryBoy?.fullName ||
                          "Delivery Partner"}
                      </p>
                      <p className="text-sm text-gray-600">
                        {shopOrder.assignedDeliveryBoy?.mobile ||
                          "Contact not available"}
                      </p>
                    </div>
                  </div>

                  {/* Map */}
                  <OrderMap
                    deliveryAddress={currentOrder.deliveryAddress}
                    deliveryBoyLocation={
  liveLocation[shopOrder.assignedDeliveryBoy?._id]
    ? {
        coordinates: [
          liveLocation[shopOrder.assignedDeliveryBoy._id].lon,
          liveLocation[shopOrder.assignedDeliveryBoy._id].lat,
        ],
      }
    : shopOrder.assignedDeliveryBoy?.location
}
                  />
                </>
              ) : (
                <div className="bg-green-50 border border-green-200 p-6 rounded-xl text-center space-y-2">
                  <div className="text-4xl">✅</div>
                  <p className="text-lg font-bold text-green-700">
                    Order Delivered Successfully
                  </p>
                  <p className="text-sm text-gray-600">
                    Thank you for ordering with us!
                  </p>
                </div>
              )}
            </div>
          );
        })}

        {/* Total */}
        <div className="bg-white p-6 rounded-2xl shadow-md border flex justify-between text-lg font-bold">
          <p>Total Paid</p>
          <p>₹{currentOrder.totalAmount}</p>
        </div>
      </div>
    </div>
  );
};

export default TrackOrderPage;
