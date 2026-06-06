/** @format */

import mongoose from "mongoose";
import Shop from "../models/shopmodel.js";
import Order from "../models/ordermodel.js";
import User from "../models/usermodel.js";
import DeliveryAssignment from "../models/deliverassingmentmodel.js";
import { sendDeliveryOtpEmail } from "../utils/mail.js";
import Razorpay from "razorpay";
import dotenv from "dotenv";

dotenv.config();

var instance = new Razorpay({
  key_id: process.env.RAZORPAY_APIKEY_ID,
  key_secret: process.env.RAZORPAY_APIKEY_SECRET,
});

export const placeorder = async (req, res) => {
  try {
    const { cartItems, paymentMethod, deliveryAddress, totalAmount } = req.body;
    if (!cartItems || cartItems.length == 0) {
      return res.status(400).json({ message: "cart is empty" });
    }
    if (
      !deliveryAddress.text ||
      !deliveryAddress.latitude ||
      !deliveryAddress.longitude
    ) {
      return res.status(400).json({ message: "No delivery address available" });
    }

    const groupItemsByShop = {};
    cartItems.forEach((item) => {
      const shopId = item.shop?._id || item.shop;
      if (!groupItemsByShop[shopId]) {
        groupItemsByShop[shopId] = [];
      }
      groupItemsByShop[shopId].push(item);
    });

    const shopOrders = await Promise.all(
      Object.keys(groupItemsByShop).map(async (shopId) => {
        const shop = await Shop.findById(shopId).populate("owner");
        if (!shop) {
          throw new Error("Shop not found");
        }
        const items = groupItemsByShop[shopId];
        const subtotal = items.reduce(
          (sum, i) => sum + Number(i.price) * Number(i.quantity),
          0,
        );
        return {
          shop: shop._id,
          owner: shop.owner._id,
          subtotal,
          shopOrderItems: items.map((i) => ({
            item: i.id,
            name: i.name,
            price: i.price,
            quantity: i.quantity,
          })),
        };
      }),
    );

    if (paymentMethod === "online") {
      const razorOrder = await instance.orders.create({
        amount: Math.round(totalAmount * 100),
        currency: "INR",
        receipt: `receipt_order_${Date.now()}`,
      });

      const newOrder = await Order.create({
        user: req.userId,
        paymentMethod,
        deliveryAddress,
        totalAmount,
        shopOrders,
        razorpayOrderId: razorOrder.id,
        payment: false,
      });
      return res.status(201).json({
        razorOrder,
        orderId: newOrder._id,
        key_id: process.env.RAZORPAY_APIKEY_ID,
      });
    }

    const newOrder = await Order.create({
      user: req.userId,
      paymentMethod,
      deliveryAddress,
      totalAmount,
      shopOrders,
    });
    await newOrder.populate(
      "shopOrders.shopOrderItems.item",
      "name image price",
    );
    await newOrder.populate("shopOrders.shop", "name");
    await newOrder.populate("shopOrders.owner", "fullName socketId email mobile");
    await newOrder.populate("user","fullName email mobile")

    //socket.io
    const io = req.app.get('io');
    if(io){
      newOrder.shopOrders.forEach(shopOrder =>{
        const ownerId = shopOrder.owner._id.toString();
        io.to(ownerId).emit('newOrder',{//event name newOrder , same to be used in frontend in this case
          _id:newOrder._id,
          paymentMethod:newOrder.paymentMethod,
          user:newOrder.user,
          shopOrders:shopOrder,
          createdAt:newOrder.createdAt,
          deliveryAddress:newOrder.deliveryAddress,
          payment:newOrder.payment
        })
        console.log("event emitted to owner", ownerId);
      })
    }



    return res.status(201).json(newOrder);
  } catch (error) {
    console.error("PLACE ORDER ERROR:", error);
    return res.status(500).json({
      message: error.message,
      stack: error.stack,
    });
  }
};

export const verifyPayment = async (req, res) => {
  try {
    const { razorpay_payment_id, orderId } = req.body;
    const payment = await instance.payments.fetch(razorpay_payment_id);
    if (!payment || payment.status !== "captured") {
      return res.status(400).json({ message: "payment verification failed" });
    }
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(400).json({ message: "order not found" });
    }
    order.payment = true;
    order.razorpayPayment = razorpay_payment_id;
    await order.save();
    await order.populate("shopOrders.shopOrderItems.item", "name image price");
    await order.populate("shopOrders.shop", "name");
    await order.populate("shopOrders.owner", "fullName socketId email mobile");
    await order.populate("user","fullName email mobile")

    //socket
    const io = req.app.get('io');
    if(io){
      order.shopOrders.forEach(shopOrder =>{
        const ownerId = shopOrder.owner._id.toString();
        io.to(ownerId).emit('newOrder',{//event name newOrder , same to be used in frontend in this case
          _id:order._id,
          paymentMethod:order.paymentMethod,
          user:order.user,
          shopOrders:shopOrder,
          createdAt:order.createdAt,
          deliveryAddress:order.deliveryAddress,
          payment:order.payment
        })
      })
    }

    return res.status(200).json(order);
  } catch (error) {
    return res
      .status(500)
      .json({ message: `payment verification error ${error}` });
  }
};

export const getMyOrders = async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (user.role == "user") {
      const orders = await Order.find({ user: req.userId })
        .sort({ createdAt: -1 })
        .populate("shopOrders.shop", "name")
        .populate("shopOrders.owner", "name email mobile")
        .populate("shopOrders.shopOrderItems.item", "name image price");
      return res.status(200).json(orders);
    } else if (user.role == "owner") {
      const orders = await Order.find({ "shopOrders.owner": req.userId })
        .sort({ createdAt: -1 })
        .populate("shopOrders.shop", "name")
        .populate("user")
        .populate("shopOrders.shopOrderItems.item", "name image price")
        .populate("shopOrders.assignedDeliveryBoy", "fullName mobile");
      const filteredOrders = orders.map((order) => {
        return {
          ...order._doc,
          shopOrders: order.shopOrders.filter(
            (shopOrder) => shopOrder.owner.toString() === req.userId,
          ),
        };
      });
      return res.status(200).json(filteredOrders);
    }
  } catch (error) {
    return res.status(500).json({ message: `getUserOrders error ${error}` });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { orderId, shopId } = req.params;
    const { status } = req.body;
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }
    const shopOrder = order.shopOrders.find((o) => o.shop.toString() == shopId);
    if (!shopOrder) {
      return res.status(400).json({ message: "shop order not found" });
    }
    shopOrder.status = status;
    let deliveryBoyPayload = [];
    if (status === "out for delivery") {
      const existingAssignment = shopOrder.assignment
        ? await DeliveryAssignment.findById(shopOrder.assignment)
        : null;
      const shouldBroadcast =
        !shopOrder.assignment ||
        !existingAssignment ||
        existingAssignment.status === "completed";

      if (shouldBroadcast) {
        const shop = await Shop.findById(shopOrder.shop);
        let longitude = shop?.location?.coordinates?.[0];
        let latitude = shop?.location?.coordinates?.[1];

        if (longitude == null || latitude == null) {
          longitude = order.deliveryAddress?.longitude;
          latitude = order.deliveryAddress?.latitude;
        }

        let nearByDeliveryBoys = [];
        if (longitude != null && latitude != null) {
          nearByDeliveryBoys = await User.find({
            role: "deliveryBoy",
            location: {
              $near: {
                $geometry: {
                  type: "Point",
                  coordinates: [Number(longitude), Number(latitude)],
                },
                $maxDistance: 500000,
              },
            },
          });
        }

        if (nearByDeliveryBoys.length === 0) {
          nearByDeliveryBoys = await User.find({
            role: "deliveryBoy",
            isOnline: true,
          });
        }
        if (nearByDeliveryBoys.length === 0) {
          nearByDeliveryBoys = await User.find({ role: "deliveryBoy" });
        }

        const nearByIds = nearByDeliveryBoys.map((b) => String(b._id));
        const busyIds = await DeliveryAssignment.find({
          assignedTo: { $in: nearByIds },
          status: "assigned",
        }).distinct("assignedTo");

        const busyIdSet = new Set(busyIds.map((id) => String(id)));

        const availableBoys = nearByDeliveryBoys.filter(
          (b) => !busyIdSet.has(String(b._id)),
        );

        if (availableBoys.length == 0) {
          await order.save();
          return res.json({
            message:
              "order status updated but there is no delivery boy available",
          });
        }

        const deliveryAssignment = await DeliveryAssignment.create({
          order: order._id,
          shop: shopOrder.shop,
          shopOrderId: shopOrder._id,
          broadcastedTo: availableBoys.map((b) => b._id),
          status: "broadcasted",
        })
        await deliveryAssignment.populate("order");
       await deliveryAssignment.populate("shop");

        shopOrder.assignedDeliveryBoy = deliveryAssignment.assignedTo;
        shopOrder.assignment = deliveryAssignment._id;
        deliveryBoyPayload = availableBoys.map((b) => ({
          id: b._id,
          fullName: b.fullName,
          longitude: b.location?.coordinates?.[0],
          latitude: b.location?.coordinates?.[1],
          mobile: b.mobile,
        }));

        const io = req.app.get("io");
        if (io) {
          availableBoys.forEach((b) => {
            io.to(b._id.toString()).emit("newAssignment", {
              sentTo:b.id,
              assignmentId: deliveryAssignment._id,
          orderId: deliveryAssignment.order._id,
          shopName: deliveryAssignment.shop.name,
          deliveryAddress: deliveryAssignment.order.deliveryAddress,
          items: shopOrder.shopOrderItems || [],
          subtotal: shopOrder.subtotal,
            });
          });
        }
      }
    }

    await order.save();
    const updatedShopOrder = order.shopOrders.find(
      (o) => (o.shop._id || o.shop).toString() == shopId,
    );
    await order.populate("shopOrders.shop", "name");
    await order.populate(
      "shopOrders.assignedDeliveryBoy",
      "fullName email mobile",
    );
    await order.populate("user", "socketId");

    const io = req.app.get("io");
    if(io){
      const userSocketId = order.user.socketId;
      if(userSocketId){
        io.to(userSocketId).emit("update-status",{
          orderId:order._id,
          shopId:updatedShopOrder.shop._id,
          status:updatedShopOrder.status,
          userId:order.user._id
        })
      }
    }

    return res.status(200).json({
      shopOrder: updatedShopOrder,
      assignedDeliveryBoy: updatedShopOrder?.assignedDeliveryBoy,
      availableBoys: deliveryBoyPayload,
      assignment: updatedShopOrder?.assignment?._id,
    });
  } catch (error) {
    console.log("UPDATE ORDER STATUS ERROR:", error);
    return res.status(500).json({
      message: "update status error",
      error: error.message,
    });
  }
};

export const getDeliveryAsssignment = async (req, res) => {
  try {
    const deliveryBoyId = req.userId;
    await User.findByIdAndUpdate(deliveryBoyId, { isOnline: true });
    const assignments = await DeliveryAssignment.find({
      broadcastedTo: { $in: [new mongoose.Types.ObjectId(deliveryBoyId)] },
      status: "broadcasted",
    })
      .populate("order")
      .populate("shop");
    const formated = assignments
      .map((a) => {
        if (!a.order || !a.shop) return null;
        const shopOrder = a.order.shopOrders.find(
          (so) => so._id.toString() === a.shopOrderId.toString(),
        );
        if (!shopOrder) return null;
        return {
          assignmentId: a._id,
          orderId: a.order._id,
          shopName: a.shop.name,
          deliveryAddress: a.order.deliveryAddress,
          items: shopOrder.shopOrderItems || [],
          subtotal: shopOrder.subtotal,
        };
      })
      .filter(Boolean);
    return res.status(200).json(formated);
  } catch (error) {
    console.log("delivery assignment error ERROR:", error);
    return res.status(500).json({
      message: "delivery assignment error",
      error: error.message,
    });
  }
};

export const acceptOrder = async (req, res) => {
  try {
    const { assignmentId } = req.params;
    const assignment = await DeliveryAssignment.findById(assignmentId);
    if (!assignment) {
      return res.status(400).json({ message: "assignment is not found" });
    }
    const alreadyAssigned = await DeliveryAssignment.findOne({
      assignedTo: req.userId,
      status: { $nin: ["broadcasted", "completed"] },
    });
    if (alreadyAssigned) {
      return res
        .status(400)
        .json({ message: "You are already assigned to another order" });
    }
    assignment.assignedTo = req.userId;
    assignment.status = "assigned";
    assignment.acceptedAt = new Date();
    await assignment.save();

    const order = await Order.findById(assignment.order);
    if (!order) {
      return res.status(400).json({ message: "order not found" });
    }

    const shopOrder = order.shopOrders.find(
      (so) => so._id.toString() == assignment.shopOrderId.toString(),
    );
    shopOrder.assignedDeliveryBoy = req.userId;
    await order.save();
    return res.status(200).json({
      message: "order accepted",
    });
  } catch (error) {
    console.log("accepted order error ERROR:", error);
    return res.status(500).json({
      message: "accepted order error",
      error: error.message,
    });
  }
};

export const getCurrentOrder = async (req, res) => {
  try {
    const assignment = await DeliveryAssignment.findOne({
      assignedTo: req.userId,
      status: "assigned",
    })
      .populate("shop", "name")
      .populate("assignedTo", "fullName email mobile location")
      .populate({
        path: "order",
        populate: [
          { path: "user", select: "fullName email location mobile" },
          { path: "shopOrders.shop", select: "name" },
        ],
      });

    if (!assignment) {
      return res.status(200).json(null);
    }
    if (!assignment.order) {
      return res.status(200).json(null);
    }
    const shopOrder = assignment.order.shopOrders.find(
      (so) => so._id.toString() == assignment.shopOrderId.toString(),
    );
    if (!shopOrder) {
      return res.status(200).json(null);
    }
    let deliveryBoyLocation = { lat: null, lon: null };
    if (assignment.assignedTo?.location?.coordinates?.length == 2) {
      deliveryBoyLocation.lat = assignment.assignedTo.location.coordinates[1];
      deliveryBoyLocation.lon = assignment.assignedTo.location.coordinates[0];
    }

    const customerLocation = {
      lat: assignment.order?.deliveryAddress?.latitude ?? null,
      lon: assignment.order?.deliveryAddress?.longitude ?? null,
    };

    return res.status(200).json({
      _id: assignment.order._id,
      user: assignment.order.user,
      shopOrder,
      deliveryAddress: assignment.order.deliveryAddress,
      customerLocation,
    });
  } catch (error) {
    return res.status(500).json({
      message: `get current order error ${error}`,
    });
  }
};

export const getOrderById = async (req, res) => {
  try {
    const { orderId } = req.params;
    const order = await Order.findById(orderId)
      .populate("user")
      .populate({
        path: "shopOrders.shop",
        model: "Shop",
      })
      .populate({
        path: "shopOrders.shopOrderItems.item",
        model: "Item",
      })
      .populate("shopOrders.assignedDeliveryBoy")
      .lean();

    if (!order) {
      return res.status(400).json({ message: "order not found" });
    }
    return res.status(200).json(order);
  } catch (error) {
    return res.status(500).json({
      message: `get order by id error ${error}`,
    });
  }
};

export const sendDeliveryOtp = async (req, res) => {
  try {
    const { orderId, shopOrderId } = req.body;
    const order = await Order.findById(orderId).populate("user");
    const shopOrder = order.shopOrders.id(shopOrderId);
    if (!shopOrder || !order) {
      return res
        .status(400)
        .json({ message: "enter valid ordere/shoporder id" });
    }
    const otp = Math.floor(1000 + Math.random() * 9000).toString();
    shopOrder.deliveryOtp = otp;
    shopOrder.otpExpiryTime = new Date(Date.now() + 5 * 60 * 1000); // otp valid for 5 mins
    await order.save();
    await sendDeliveryOtpEmail(order.user, otp);
    return res
      .status(200)
      .json({ message: `otp sent to customer's ${order.user.fullName}` });
  } catch (error) {
    return res.status(500).json({
      message: `send delivery otp error ${error}`,
    });
  }
};

export const verifyDeliveryOtp = async (req, res) => {
  try {
    const { orderId, shopOrderId, otp } = req.body;
    const order = await Order.findById(orderId).populate("user");
    if (!order) {
      return res.status(400).json({
        message: "Order not found",
      });
    }
    const shopOrder = order.shopOrders.id(shopOrderId);
    if (!shopOrder) {
      return res.status(400).json({
        message: "Shop order not found",
      });
    }

    if (
      Number(shopOrder.deliveryOtp) !== Number(otp) ||
      !shopOrder.otpExpiryTime ||
      shopOrder.otpExpiryTime < new Date()
    ) {
      return res.status(400).json({ message: "invalid otp" });
    }
    shopOrder.status = "delivered";
    shopOrder.deliveredAt = new Date();
    shopOrder.deliveryOtp = null;
    shopOrder.otpExpiryTime = null;
    await order.save();
    const naveen = await DeliveryAssignment.deleteOne({
      shopOrderId: shopOrder._id,
      order: order._id,
      assignedTo: shopOrder.assignedDeliveryBoy,
    });

    return res
      .status(200)
      .json({ message: "otp verified, order marked as delivered" });
  } catch (error) {
    return res.status(500).json({
      message: `verify delivery otp error ${error}`,
    });
  }
};

export const getTodayDeliveries = async(req, res) => {
  try {
    const deliveryBoyId = req.userId
    const startOfDay = new Date()
    startOfDay.setHours(0,0,0,0)

    const orders = await Order.find({
      "shopOrders.assignedDeliveryBoy":deliveryBoyId,
      "shopOrders.status":"delivered",
      "shopOrders.deliveredAt":{$gte:startOfDay}
    }).lean()

    let todaysDeliveries = []

    orders.forEach(order=>{
      order.shopOrders.forEach(shopOrder =>{
        if(shopOrder.assignedDeliveryBoy?.toString() === deliveryBoyId.toString() && 
          shopOrder.status == "delivered" && 
          shopOrder.deliveredAt && 
          shopOrder.deliveredAt>=startOfDay
        ){
          todaysDeliveries.push(shopOrder)
        }
      })
    })

    let stats = {}

    todaysDeliveries.forEach(shopOrder=>{
      const hour = new Date(shopOrder.deliveredAt).getHours()
      stats[hour] = (stats[hour] || 0)+1
    })

    let formatedStates = Object.keys(stats).map(hour=>({
      hour:parseInt(hour),
      count:stats[hour]
    }))

    formatedStates.sort((a,b)=>a.hour-b.hour)
 
    
    return res.status(200).json(formatedStates)
  } catch (error) {
    return res.status(500).json({
      message: `get today delivery error ${error}`,
    });
  }
}
