/** @format */

import mongoose from "mongoose";

const itemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    image: {
      type: String,
      required: true,
    },
    shop: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Shop",
    },
    category: {
      type: String,
      enum: [
        "All",
        "Pizza",
        "Burgers",
        "Biryani",
        "North Indian",
        "South Indian",
        "Chinese",
        "Italian",
        "Fast Food",
        "Street Food",
        "Desserts",
        "Bakery",
        "Ice Cream",
        "Cakes",
        "Healthy Food",
        "Salads",
        "Vegan",
        "Seafood",
        "BBQ & Grill",
        "Cafe",
        "Beverages",
        "Others"
      ],
      required:true
    },
    price:{
      type:Number,
      min:0,
      required:true
    },
    foodType:{
      type:String,
      enum:["Veg", "Non-veg"],
      required:true
    },
    rating:{
      average:{type:Number, default:0},
      count:{type:Number, default:0}
    }
  },
  { timestamps: true }
);

const Item = mongoose.model("Item", itemSchema)
export default Item;
