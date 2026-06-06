import express from "express";
import { isAuthenticated } from "../middlewares/isAuthenticated.js";
import { createEditShop, getShop, getShopByCity } from "../controllers/shopControllers.js";
import { upload } from "../middlewares/multer.js";

const shopRouter = express.Router();


shopRouter.post("/createnedit", isAuthenticated, upload.single("image"), createEditShop);
shopRouter.get("/get-myshop", isAuthenticated, getShop)
shopRouter.get("/get-shopby-city/:city", isAuthenticated, getShopByCity)


export default shopRouter;