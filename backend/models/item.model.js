import mongoose from "mongoose";

const itemSchema=new mongoose.Schema({
    name:{
        type:String,
        required:true
      },
      image:{
        type:String,
        required:true
      },
      shop:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Shop"
      },
      category: {
  type: String,
  enum: [
    "Books",
    "Clothes",
    "Electronics",
    "Furniture",
    "Toys",
    "Groceries",
    "Shoes",
    "Watches",
    "Jewelry",
    "Beauty",
    "Sports",
    "Outdoors",
    "Automobile",
    "Music",
    "Movies",
    "Games",
    "Health",
    "Baby",
    "Pets",
    "Office",
    "Stationery",
    "Kitchen",
    "Home Decor",
    "Lighting",
    "Tools",
    "Garden",
    "Travel",
    "Luggage",
    "Accessories",
    "Sunglasses",
    "Mobile Phones",
    "Laptops",
    "Tablets",
    "Cameras",
    "Headphones",
    "Speakers",
    "Fitness",
    "Yoga",
    "Cycling",
    "Running",
    "Swimming",
    "Gaming Consoles",
    "Board Games",
    "Art Supplies",
    "Crafts",
    "Party Supplies",
    "Seasonal",
    "Festive",
    "Luxury",
    "Deals"
  ],
  required: true
},
      sellPrice:{
        type:Number,
        min:0,
        required:true
      },
      rentPricePerDay:{
        type:Number,
        min:0,
      },
      rentPricePerWeek:{
        type:Number,
        min:0,
      },
      rentPricePerMonth:{
        type:Number,
        min:0,
      },
      rating:{
        average:{type:Number,default:0},
        count:{type:Number,default:0}
      },
      description:{
        type:String,
        required:true
      }

},{timestamps:true})

const Item=mongoose.model("Item",itemSchema)
export default Item