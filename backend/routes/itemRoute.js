import express from "express";
import { isAuthenticated } from "../middlewares/isAuthenticated.js";
import { addItem, deleteItem, rating, editItem, getItemById, getItemsByCity, updateItem ,getItemsByShop, searchItems} from "../controllers/itemControllers.js";
import { upload } from "../middlewares/multer.js";


const itemRouter = express.Router();


itemRouter.post("/createitem", isAuthenticated, upload.single("image"), addItem);
itemRouter.post("/edititem/:itemId", isAuthenticated,upload.single("image"), editItem);
itemRouter.get("/getitembyid/:itemId", isAuthenticated, getItemById);
itemRouter.put("/updateItem/:itemId", isAuthenticated, upload.single("image"), updateItem);
itemRouter.delete("/delete/:itemId", isAuthenticated, deleteItem);
itemRouter.get("/getitembyCity/:city", isAuthenticated, getItemsByCity);
itemRouter.get("/getitembyShop/:shopId", isAuthenticated, getItemsByShop);
itemRouter.get("/searchItems", isAuthenticated, searchItems);
itemRouter.get("/rating", isAuthenticated, rating);


export default itemRouter;