import Shop from "../models/shopmodel.js";
import uploadOnCloudinary from "../utils/cloudinary.js";


export const createEditShop = async(req, res)=>{
  try {
    const {name, city, state, address} = req.body
    let shop = await Shop.findOne({owner:req.userId})
    let image = shop?.image; //keeps the old image

    if(req.file){
      const uploaded = await uploadOnCloudinary(req.file.path)
      image = uploaded.secure_url;
    }
    
    if(!shop){
      shop = await Shop.create({
      name, city, state, address, image, owner:req.userId
    })
    }else{
      shop = await Shop.findByIdAndUpdate(shop._id,{
      name, city, state, address, image
    }, {new:true})
    }
    
    (await shop.populate("owner")).populate({
      path: "items",
      options: { sort: { updatedAt: -1 } },
    })
    return res.status(201).json(shop)
  } catch (error) {
    console.log(error)
    return res.status(500).json({message:"create/edit shop error"})
  }
}


export const getShop = async(req, res)=>{
  try {
    const shop = await Shop.findOne({owner:req.userId}).populate("owner").populate({
      path: "items",
      options: { sort: { updatedAt: -1 } },
    });
    if(!shop){
      return null;
    }
    return res.status(200).json(shop)
  } catch (error) {
    return res.status(500).json({message:`get my shop ${error}`})
  }
}


export const getShopByCity = async(req, res)=>{
  try {
    const {city} = req.params;

    const shops = await Shop.find({
      city:{ $regex: new RegExp(`^${city.trim()}$`, "i"),}
    }).populate("items")

    if(!shops){
      return res.status(400).json({message:`No shops found in ${city}`})
    }

    return res.status(200).json(shops);
  } catch (error) {
    return res.status(500).json({message:`cannot get shop ${error}`})
  }
}


