import Shop from "../models/shopmodel.js";
import Item from "../models/itemmodel.js";
import uploadOnCloudinary from "../utils/cloudinary.js";
import itemRouter from "../routes/itemRoute.js";



export const addItem = async(req, res)=>{
  try {
    const {name,price, foodType, category } = req.body;
    let image;
    if(req.file){
      const uploaded = await uploadOnCloudinary(req.file.path)
      image = uploaded.secure_url; // ✅ FIXED
    }
    const shop = await Shop.findOne({owner:req.userId})
    if(!shop){
      return res.status(400).json({message:"shop not found"})
    }
    const item = await Item.create({
      name, category, foodType, price, image, shop:shop._id
    })
    shop.items.push(item._id);

    await shop.save();
    const populatedShop = await Shop.findById(shop._id).populate("owner").populate({
      path: "items",
      options: { sort: { updatedAt: -1 } },
    });

    return res.status(201).json(populatedShop);
  } catch (error) {
    console.log(error)
    return res.status(500).json({message:"add item error "})
  }
}


export const editItem = async(req, res)=>{
  try{
    const itemId = req.params.itemId
    const {name, category, foodType, price} = req.body
    let image;
    if(req.file){
      image = await uploadOnCloudinary(req.file.path)
    }
    const item = await Item.findByIdAndUpdate(itemId, {
      name, category, foodType, price, image
    }, {new:true})
    if(!item){
      return res.status(400).json({message:"item not found"})
    }
    const shop = await Shop.findOne({owner:req.userId}).populate({
      path: "items",
      options: { sort: { updatedAt: -1 } },
    })
    return res.status(200).json(shop)
  }catch(error){
  console.log(error)
  return res.status(500).json({message:"editItem error"})
  }
}


export const getItemById = async(req, res)=>{
  try {
    const itemId = req.params.itemId;
    const item = await Item.findById(itemId);
    if(!item){
      return res.status(500).json({"message":"item not found"})
    }
    res.status(200).json(item);
  } catch (error) {
    res.status(400).json({"message":error})
  }
}

export const updateItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    const { name, category, foodType, price } = req.body;

    // Find shop of logged-in owner
    const shop = await Shop.findOne({ owner: req.userId });
    if (!shop) {
      return res.status(404).json({ message: "Shop not found" });
    }

    //  Find item & verify ownership
    const item = await Item.findOne({
      _id: itemId,
      shop: shop._id,
    });

    if (!item) {
      return res.status(404).json({ message: "Item not found or unauthorized" });
    }

    //  Update image only if new one uploaded
    if (req.file) {
      const uploaded = await uploadOnCloudinary(req.file.path);
      item.image = uploaded.secure_url;
    }

    //  Update other fields
    item.name = name ?? item.name;
    item.category = category ?? item.category;
    item.foodType = foodType ?? item.foodType;
    item.price = price ?? item.price;

    await item.save();

    // 5️⃣ Return updated shop with items
    const updatedShop = await Shop.findById(shop._id).populate({
      path: "items",
      options: { sort: { updatedAt: -1 } },
    });

    return res.status(200).json(updatedShop);

  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Update item failed" });
  }
};


export const deleteItem = async (req, res) => {
  try {
    const { itemId } = req.params;

    const item = await Item.findByIdAndDelete(itemId);
    if (!item) {
      return res.status(404).json({ message: "Item not found" });
    }

    const shop = await Shop.findOne({ owner: req.userId });
    if (!shop) {
      return res.status(404).json({ message: "Shop not found" });
    }

    //correct ObjectId comparison
    shop.items = shop.items.filter(
      (id) => id.toString() !== itemId
    );

    await shop.save();

    const updatedShop = await Shop.findById(shop._id).populate({
      path: "items",
      options: { updatedAt: -1 },
    });

    // 🔥 MOST IMPORTANT LINE
    return res.status(200).json(updatedShop);

  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Delete item failed" });
  }
};


export const getItemsByCity = async(req, res)=>{
  try {
    const {city} = req.params
    if(!city){
      res.status(500).json("city not found")
    }

    const shops = await Shop.find({
      city:{ $regex: new RegExp(`^${city.trim()}$`, "i"),}
    }).populate("items")

    if(!shops){
      return res.status(400).json({message:`No shops found in ${city}`})
    }

    const shopIDs = shops.map((shop)=>shop._id)
    const items = await Item.find({
      shop: { $in: shopIDs },
    });

    return res.status(200).json(items);

  } catch (error) {
    res.status(500).json({message:`getItemsByCityError ${error}`})
  }
}


export const getItemsByShop = async(req, res)=>{
  try{
     const {shopId} = req.params;
     const shop = await Shop.findById(shopId).populate("items")
     if(!shop){
      return res.status(400).json({message:"shop not found"})
     }
      return res.status(200).json({shop,items: shop.items});
  }catch(error){
    res.status(500).json({message:`getItemsByShopError ${error}`})
  }
}

export const searchItems = async(req, res)=>{
  try{
      const {query, city} = req.query;
      if(!query || !city){
        return res.status(400).json({message:"query and city are required"})
      }

      const shops = await Shop.find({
      city:{ $regex: new RegExp(`^${city.trim()}$`, "i"),}
    }).populate("items")

    if(!shops){
      return res.status(400).json({message:`No shops found in ${city}`})
    }

    const shopIDs = shops.map((shop)=>shop._id);
    const items = await Item.find({
      shop: { $in: shopIDs },
      $or: [
        { name: { $regex: new RegExp(query.trim(), "i") } },
        { category: { $regex: new RegExp(query.trim(), "i") } },
        { foodType: { $regex: new RegExp(query.trim(), "i") } },
      ]
    }).populate("shop", "name image");
    return res.status(200).json(items);
  }catch(error){
      res.status(500).json({message:`searchItemsError ${error}`})
  }
}

export const  rating = async(req, res)=>{
  try{
    const {itemId, rating} = req.body;
    if(!itemId || !rating){
      return res.status(400).json({message:"itemid or rating is required"})
    }

    if(rating<1 || rating >5){
      return res.status(400).json({message:"itemid or rating is required"})
    }

    const item = await Item.findById(itemId);
    if(!item){
      return res.status(400).json({message:"items not found"});
    }
    
    const newCount = item.rating.count;
    const newAverage = (item.rating.average*item.rating.count)/newCount;
    item.rating.count = newCount
    item.rating.average = newAverage
    await item.save();
    
    return res.status(200).json({rating:item.rating});

  }catch(error){
    res.status(500).json({message:`rating ${error}`})
  }
}