import React, { useRef, useState } from "react";
import { IoMdArrowBack } from "react-icons/io";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { FaShopify } from "react-icons/fa";
import axios from "axios";
import { serverUrl } from "../App";
import { setMyShopData } from "../redux/ownerSlice";
import { ClipLoader } from "react-spinners";

const AddItem = () => {
  const navigate = useNavigate();
  const { myShopData } = useSelector((state) => state.owner);
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [sellPrice, setSellPrice] = useState(0);
  const [rentPricePerDay, setRentPricePerDay] = useState(0);
  const [rentPricePerWeek, setRentPricePerWeek] = useState(0);
  const [rentPricePerMonth, setRentPricePerMonth] = useState(0);
  const [category, setCategory] = useState("");
  const categories = [
    "Watches",
    "Jewelry",
    "Beauty",
    "Sports",
    "Outdoors",
    "Automotive",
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
    "Deals",
  ];

  const [frontendImage, setFrontendImage] = useState(null);
  const [backendImage, setBackendImage] = useState(null);

  const dispatch = useDispatch();

  const handleImage = (e) => {
    const file = e.target.files[0];
    setBackendImage(file);
    setFrontendImage(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("description", description);
      formData.append("category", category);
      formData.append("sellPrice", sellPrice);
      formData.append("rentPricePerDay", rentPricePerDay);
      formData.append("rentPricePerWeek", rentPricePerWeek);
      formData.append("rentPricePerMonth", rentPricePerMonth);
      if (backendImage) {
        formData.append("image", backendImage);
      }
      const result = await axios.post(
        `${serverUrl}/api/item/add-item`,
        formData,
        { withCredentials: true },
      );
      dispatch(setMyShopData(result.data));
      setLoading(false);
      navigate("/");
    } catch (error) {
      console.log(error);
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-center flex-col items-center p-6 min-h-screen bg-gradient-to-br from-orange-50 relative to-white ">
      <div
        onClick={() => navigate("/")}
        className="absolute top-[20px] left-[20px] z-[10] mb-[10px] "
      >
        <IoMdArrowBack size={35} className="text-[#ff4d2d]" />
      </div>

      <div className="max-w-lg w-full bg-white shadow-xl rounded-2xl p-8 border border-orange-100">
        <div className="flex flex-col items-center mb-6">
          <div className="bg-orange-100 p-4 rounded-full mb-4">
            <FaShopify className="text-[#ff4d2d] w-16 h-16" />
          </div>
          <div className="text-3xl font-extrabold text-gray-900">
            Add Product
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Name
            </label>
            <input
              placeholder="Enter Product Name"
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-orange-500"
              type="text"
              onChange={(e) => setName(e.target.value)}
              value={name}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Product Image
            </label>
            <input
              accept="image/*"
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-orange-500"
              type="file"
              onChange={handleImage}
            />
            {frontendImage && (
              <div className="mt-4">
                <img
                  src={frontendImage}
                  alt=""
                  className="w-full h-48 object-cover rounded-lg border "
                />
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              sellingPrice
            </label>
            <input
              placeholder="0"
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-orange-500"
              type="Number"
              onChange={(e) => setSellPrice(e.target.value)}
              value={sellPrice}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              RentalPricePerDay
            </label>
            <input
              placeholder="0"
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-orange-500"
              type="Number"
              onChange={(e) => setRentPricePerDay(e.target.value)}
              value={rentPricePerDay}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              RentalPricePerWeek
            </label>
            <input
              placeholder="0"
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-orange-500"
              type="Number"
              onChange={(e) => setRentPricePerWeek(e.target.value)}
              value={rentPricePerWeek}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              RentalPricePerMonth
            </label>
            <input
              placeholder="0"
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-orange-500"
              type="Number"
              onChange={(e) => setRentPricePerMonth(e.target.value)}
              value={rentPricePerMonth}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <input
              placeholder="Enter Product Name"
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-orange-500"
              type="text"
              onChange={(e) => setDescription(e.target.value)}
              value={description}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Select Category
            </label>
            <select
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              onChange={(e) => setCategory(e.target.value)}
              value={category}
            >
              <option value="">Select Category</option>
              {categories.map((cat, index) => (
                <option value={cat} key={index}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <button
            disabled={loading}
            className="w-full bg-[#ff4d2d] text-white px-6 py-3 rounded-lg font-semibold shadow-md cursor-pointer hover:bg-orange-600 hover:shadow-lg transition-all"
          >
            {loading ? <ClipLoader size={20} color="white" /> : "save"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddItem;
