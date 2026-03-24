import Shop from "../models/shop.model.js";
import uploadOnCloudinary from "../utils/cloudinary.js";

export const createEditShop = async (req, res) => {
  try {
    const { name, city, state, address } = req.body;
    let imageUrl;
    if (req.file) {
      const uploaded = await uploadOnCloudinary(req.file.path);
      imageUrl =
        typeof uploaded === "string"
          ? uploaded
          : uploaded.secure_url;

    }
    let shop = await Shop.findOne({ owner: req.userId });

    if (!shop) {
      if (!imageUrl) {
        return res.status(400).json({
          message: "Image is required",
        });
      }

      shop = await Shop.create({
        name,
        city,
        state,
        address,
        owner: req.userId,
        image: imageUrl,
      });

    } else {
      shop = await Shop.findByIdAndUpdate(
        shop._id,
        {
          name,
          city,
          state,
          address,
          owner: req.userId,
          ...(imageUrl && { image: imageUrl }),
        },
        { new: true }
      );
    }

    await shop.populate("owner items");

    return res.status(201).json(shop);

  } catch (error) {
    console.log("CREATE SHOP ERROR:", error);
    return res.status(500).json({
      message: `create shop error ${error.message}`,
    });
  }
};

export const getMyShop = async (req, res) => {
  try {
    const shop = await Shop.findOne({ owner: req.userId }).populate("owner");
    if (!shop) {
      return res.status(200).json(null); // ya {}
    }
    await shop.populate({
      path: "items",
      options: { sort: { updatedAt: -1 } }
    });

    return res.status(200).json(shop);
  } catch (error) {
    console.log("GET MY SHOP ERROR:", error); 
    return res.status(500).json({
      message: `get my shop error ${error.message}`
    });
  }
};

export const getShopByCity=async(req,res)=>{
    try {
        const {city}=req.params

        const shops=await Shop.find({
            city:{$regex:new RegExp(`^${city}$`,"i")}
        }).populate("items")
        if(!shops){
            return res.status(400).json({message:"Shops not found"})
        }
        return res.status(200).json(shops)
    } catch (error) {
         return res.status(500).json({message:`get shop by city error ${error}`})
    }
}