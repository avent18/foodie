import express from "express";
import { signUp, signIn, singOut, sendOtp, verifyOtp, resetPassword, googleAuth } from "../controllers/authControllers.js";


const router = express.Router();


router.post("/signup", signUp);
router.post("/signin", signIn);
router.get("/signout", singOut);
router.post("/sendotp", sendOtp);
router.post("/verifyotp", verifyOtp);
router.post("/resetpassword", resetPassword);
router.post("/googleauth", googleAuth);

export default router;