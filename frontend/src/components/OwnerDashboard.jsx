import { FaShopify } from "react-icons/fa";
import React from "react";
import Nav from "./Nav";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { FaPen } from "react-icons/fa";
import OwnerItemCard from "./OwnerItemCard";

const OwnerDashboard = () => {
  const { myShopData } = useSelector((state) => state.owner);
  const navigate = useNavigate();
  return (
    <div className="w-full min-h-screen flex flex-col items-center bg-[#fff9f6]">
      <Nav />
      {!myShopData && (
        <div className="flex justify-center items-center p-4 sm:p-6">
          <div className="w-full max-w-md bg-white shadow-lg rounded-2xl p-6 border border-gray-100 hover:shadow-xl transition-shadow duration-300">
            <div className="flex flex-col items-center text-center">
              <FaShopify className="text-[#ff4d2d] w-16 h-16 sm:w-20 sm:h-20 mb-4" />
              <h1 className="text-xl sm:text-2xl font-bold text-gray-800 mb-2">
                Add your Shop
              </h1>
              <p className="text-gray-600 mb-4 text-sm sm:text-base">
                Join our product rental plateform and reach thousands of needed
                customers every day
              </p>
              <button
                onClick={() => navigate("/create-edit-shop")}
                className="bg-[#ff4d2d] text-white px-5 sm:px-6 py-2 rounded-full font-medium shadow-md hover:bg-orange-600 transition-colors duration-200"
              >
                Get Started
              </button>
            </div>
          </div>
        </div>
      )}

      {myShopData && (
        <div className="w-full flex flex-col items-center gap-6 px-4 sm:px-6">
          <h1 className="text-2xl sm:text-3xl text-gray-900 flex items-center gap-3 text-center mt-8">
            <FaShopify className="text-[#ff4d2d] w-14 h-14 sm:w-20 sm:h-20 mb-4" />
            Welcome to {myShopData.name}
          </h1>

          <div className="bg-white shadow-lg rounded-xl w-full max-w-3xl transition-all duration-300 relative overflow-hidden border border-orange-100 hover:shadow-2xl ">
            <div
              onClick={() => navigate("/create-edit-shop")}
              className="absolute top-4 right-4 rounded-full shadow-md hover:bg-orange-600 transition-colors bg-[#ff4d2d] text-white p-2"
            >
              <FaPen />
            </div>
            <img
              src={myShopData.image}
              alt={myShopData.name}
              className="w-full h-48 sm:h-64 object-cover"
            />
            <div className="p-4 sm:p-6">
              <h1 className="mb-2 sm:text-2xl font-bold text-gray-800 text-xl">
                {myShopData.name}
              </h1>
              <p className="text-gray-500 ">
                {myShopData.city},{myShopData.state}
              </p>
              <p className="text-gray-500 mb-4">{myShopData.address}</p>
            </div>
          </div>
          {myShopData.items.length == 0 && (
            <div className="flex justify-center items-center p-4 sm:p-6">
              <div className="w-full max-w-md bg-white shadow-lg rounded-2xl p-6 border border-gray-100 hover:shadow-xl transition-shadow duration-300">
                <div className="flex flex-col items-center text-center">
                  <FaShopify className="text-[#ff4d2d] w-16 h-16 sm:w-20 sm:h-20 mb-4" />
                  <h1 className="text-xl sm:text-2xl font-bold text-gray-800 mb-2">
                    Add Product Items
                  </h1>
                  <p className="text-gray-600 mb-4 text-sm sm:text-base">
                    Share your best products with our customers by adding them
                  </p>
                  <button
                    onClick={() => navigate("/add-item")}
                    className="bg-[#ff4d2d] text-white px-5 sm:px-6 py-2 rounded-full font-medium shadow-md hover:bg-orange-600 transition-colors duration-200"
                  >
                    Add Product
                  </button>
                </div>
              </div>
            </div>
          )}
          {myShopData.items.length > 0 && (
            <div className="flex flex-col items-center gap-4 w-full max-w-3xl">
              {myShopData.items.map((item, index) => (
                <OwnerItemCard data={item} key={index} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default OwnerDashboard;
