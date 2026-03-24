import React, { useEffect, useRef, useState } from "react";
import { IoMdArrowBack } from "react-icons/io";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { FaShopify } from "react-icons/fa";
import axios from "axios";
import { serverUrl } from "../App";
import { setMyShopData } from "../redux/ownerSlice";
import { ClipLoader } from "react-spinners";

const EditItem = () => {
  const navigate = useNavigate();
  const { myShopData } = useSelector((state) => state.owner);
  const { itemId } = useParams();
  const [currentItem, setCurrentItem] = useState(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [sellPrice, setSellPrice] = useState(0);
  const [rentPricePerDay, setRentPricePerDay] = useState(0);
  const [rentPricePerWeek, setRentPricePerWeek] = useState(0);
  const [rentPricePerMonth, setRentPricePerMonth] = useState(0);
  const [category, setCategory] = useState("");
  const categories = [
    "electronic",
    "shoo",
    "furniture",
    "smartphone",
    "books",
    "hardware",
    "cloth",
  ];

  const [loading, setLoading] = useState(false);

  const [frontendImage, setFrontendImage] = useState("");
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
        `${serverUrl}/api/item/edit-item/${itemId}`,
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

  useEffect(() => {
    const handleGetItemById = async () => {
      try {
        const result = await axios.get(
          `${serverUrl}/api/item/get-by-id/${itemId}`,
          { withCredentials: true },
        );
        setCurrentItem(result.data);
      } catch (error) {
        console.log(error);
      }
    };
    handleGetItemById();
  }, [itemId]);

  useEffect(() => {
    setName(currentItem?.name || "");
    setName(currentItem?.description || "");
    setSellPrice(currentItem?.sellPrice || "");
    setRentPricePerDay(currentItem?.rentPricePerDay || "");
    setRentPricePerWeek(currentItem?.rentPricePerWeek || "");
    setRentPricePerMonth(currentItem?.rentPricePerMonth || "");
    setCategory(currentItem?.category || "");
    setFrontendImage(currentItem?.image || "");
  }, [currentItem]);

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
            Edit Product
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Name
            </label>
            <input
              placeholder="Enter Item Name"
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
              placeholder="Enter Item Name"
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
            className="w-full bg-[#ff4d2d] text-white px-6 py-3 rounded-lg font-semibold shadow-md cursor-pointer hover:bg-orange-600 hover:shadow-lg transition-all"
            disabled={loading}
          >
            {loading ? <ClipLoader size={20} color="white" /> : "save"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default EditItem;
