import express from "express";
import { getUser, updateUserLocation } from "../controllers/userControllers.js";
import { isAuthenticated } from "../middlewares/isAuthenticated.js";


const router = express.Router();


router.get("/current", isAuthenticated, getUser);
router.post("/update-location", isAuthenticated, updateUserLocation);


export default router;