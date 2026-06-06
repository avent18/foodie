/** @format */

import React from "react";
import { MdPhone } from "react-icons/md";
import { RiSecurePaymentFill } from "react-icons/ri";
import axios from "axios";
import { serverUrl } from "../App";
import { updateOrderStatus } from "../redux/userSlice";
import { useDispatch } from "react-redux";
import { useState } from "react";

const OwnerOrderCard = ({ data }) => {
  const dispatch = useDispatch();
  const [availableBoys, setAvailableBoys] = useState([]);
  const toProperCase = (str) => {
    return str
      .toLowerCase()
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  const handleUpdateStatus = async (orderId, shopId, status) => {
    try {
      const result = await axios.post(
        `${serverUrl}/api/order/updateStatus/${orderId}/${shopId}`,
        { status },
        { withCredentials: true },
      );
      dispatch(updateOrderStatus({ orderId, shopId, status }));
      setAvailableBoys(result.data.availableBoys);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6 space-y-6 border border-gray-100">
      {/* Customer Info */}
      <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
        <h2 className="text-lg font-semibold text-gray-800">
          {toProperCase(data.user.fullName)}
        </h2>

        <p className="text-sm text-gray-600">{data.user.email}</p>

        <p className="flex items-center gap-2 text-sm text-gray-700 mt-1">
          <MdPhone className="text-gray-500" />
          <span>{data.user.mobile}</span>
        </p>
        <p className="flex items-center gap-2 text-sm text-gray-700 mt-1">
          <RiSecurePaymentFill className="text-gray-500" />
          <span>
            {data.paymentMethod === "online"
              ? `Payment: ${data.payment ? "True" : "False"}`
              : "Cash on Delivery"}
          </span>
        </p>
      </div>

      {/* Address */}
      <div className="bg-[#fff9f5] rounded-xl p-4 border border-orange-100">
        <p className="text-sm text-gray-800">{data.deliveryAddress.text}</p>

        <p className="text-xs text-gray-500 mt-1">
          lat: {data.deliveryAddress.latitude}, lon:{" "}
          {data.deliveryAddress.longitude}
        </p>
      </div>

      {/* Shop Orders */}
      <div className="space-y-6">
        {data.shopOrders.map((shopOrder, index) => {
          const shopTotal = shopOrder.shopOrderItems.reduce(
            (acc, item) => acc + item.price * item.quantity,
            0,
          );

          return (
            <div
              key={index}
              className="rounded-2xl border border-gray-200 p-5 bg-gradient-to-br from-[#fff9f5] via-[#fff5ef] to-[#fff1ea] shadow-md space-y-4">
              {/* Shop Name */}
              <p className="font-bold text-gray-800 text-lg border-b pb-2">
                {shopOrder.shop.name}
              </p>

              {/* Items */}
              <div className="flex space-x-5 overflow-x-auto pb-2">
                {shopOrder.shopOrderItems.map((item, index) => (
                  <div
                    key={index}
                    className="flex-shrink-0 w-44 bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-lg transition duration-300 p-3">
                    <img
                      src={item.item.image}
                      alt=""
                      className="w-full h-28 object-cover rounded-lg"
                    />

                    <p className="text-sm font-semibold text-gray-800 mt-2">
                      {item.name}
                    </p>

                    <p className="text-sm text-gray-600 mt-1">
                      ₹{item.price} × {item.quantity}
                    </p>
                  </div>
                ))}
              </div>

              {/* Shop Summary */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-t pt-3 gap-3">
                <div className="space-y-1">
                  <p className="font-semibold text-gray-700">
                    SubTotal: ₹{shopOrder.subtotal}
                  </p>

                  <p className="text-sm font-semibold text-orange-600">
                    Shop Total: ₹{shopTotal}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span className="px-3 py-1 text-xs bg-green-100 text-green-700 rounded-full font-semibold">
                    {shopOrder.status}
                  </span>

                  <select
                    value={shopOrder.status}
                    onChange={(e) =>
                      handleUpdateStatus(
                        data._id,
                        shopOrder.shop._id,
                        e.target.value,
                      )
                    }
                    className="border border-gray-300 rounded-lg px-2 py-1 text-sm focus:ring-2 focus:ring-orange-400 outline-none">
                    <option value="">change</option>
                    <option value={"pending"}>pending</option>
                    <option value={"preparing"}>preparing</option>
                    <option value={"out for delivery"}>out for delivery</option>
                  </select>
                </div>
                {shopOrder.status === "out for delivery" && (
                  <div className="mt-3 p-3 border rounded-lg text-sm bg-orange-500 text-white space-y-2">
                    <p className="font-semibold">Delivery Info</p>

                    {availableBoys?.length > 0 ? (
                      availableBoys.map((b, index) => (
                        <div key={b.id || index}>
                          {b.fullName} - {b.mobile}
                        </div>
                      ))
                    ) : shopOrder.assignedDeliveryBoy ? (
                      <div>
                        Assigned To: {shopOrder.assignedDeliveryBoy.fullName} (
                        {shopOrder.assignedDeliveryBoy.mobile})
                      </div>
                    ) : (
                      <div>No available delivery boys</div>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default OwnerOrderCard;
