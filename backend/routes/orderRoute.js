import express from "express";
import { isAuthenticated } from "../middlewares/isAuthenticated.js";
import { acceptOrder, getCurrentOrder, verifyDeliveryOtp, getDeliveryAsssignment, getMyOrders, getOrderById, placeorder, updateOrderStatus, sendDeliveryOtp, verifyPayment, getTodayDeliveries } from "../controllers/orderController.js";

const orderRouter = express.Router();


orderRouter.post("/placeorder", isAuthenticated,  placeorder);
orderRouter.post("/verifypayment", isAuthenticated,  verifyPayment);
orderRouter.get("/getmyOrders", isAuthenticated,  getMyOrders);
orderRouter.get("/getcurrentOrder", isAuthenticated,  getCurrentOrder);
orderRouter.get("/getassignments", isAuthenticated,  getDeliveryAsssignment);
orderRouter.post("/senddeliveryotp", isAuthenticated,  sendDeliveryOtp);
orderRouter.post("/verifydeliveryotp", isAuthenticated,  verifyDeliveryOtp);
orderRouter.post("/updateStatus/:orderId/:shopId", isAuthenticated,  updateOrderStatus);
orderRouter.get("/acceptedOrder/:assignmentId", isAuthenticated, acceptOrder)
orderRouter.get("/getorderbyid/:orderId/", isAuthenticated,  getOrderById);
orderRouter.get("/todaydeliveries", isAuthenticated,  getTodayDeliveries);



export default orderRouter;