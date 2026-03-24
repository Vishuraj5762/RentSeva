import React, { useState } from "react";
import { FaLocationDot } from "react-icons/fa6";
import { CiSearch } from "react-icons/ci";
import { FaCartPlus } from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import { RxCross2 } from "react-icons/rx";
import { serverUrl } from "../App";
import { setUserData } from "../redux/userSlice";
import axios from "axios";
import { CiSquarePlus } from "react-icons/ci";
import { TbReceipt2 } from "react-icons/tb";
import { useNavigate } from "react-router-dom";
import SearchBar from "./SearchBar";

const Nav = () => {
  const navigate = useNavigate();
  const { userData, currentCity, cartItems } = useSelector(
    (state) => state.user,
  );
  const { myShopData } = useSelector((state) => state.owner);
  const [showInfo, setShowInfo] = useState(false);
  const [showSearch, setShowSearch] = useState(false);

  const dispatch = useDispatch();

  const handleLogOut = async () => {
    try {
      await axios.get(`${serverUrl}/api/auth/signout`, {
        withCredentials: true,
      });
      dispatch(setUserData(null));
      navigate("/signin");
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="w-full h-[80px] flex items-center justify-between px-[20px] fixed top-0 z-[9999] bg-[#f0eae7]">
      <h1
        onClick={() => navigate("/")}
        className="text-2xl md:text-3xl font-bold text-[#ff4d2d] cursor-pointer"
      >
        RentSeva
      </h1>

      {/* DESKTOP SEARCH BAR */}
      {userData?.role === "user" && (
        <div className="hidden md:flex bg-white w-[45%] lg:w-[40%] h-[55px] shadow-lg rounded-lg items-center gap-[20px] px-[10px]">
          {/* Location */}
          <div className="flex items-center w-[35%] border-r-[2px] gap-[8px] border-gray-300">
            <FaLocationDot size={20} className="text-[#ff4d2d]" />
            <span className="text-gray-600 truncate">
              {currentCity || "Detecting..."}
            </span>
          </div>

          {/* Search -> Using SearchBar Component */}
          <div className="flex items-center w-[65%] gap-[10px]">
            <SearchBar />
          </div>
        </div>
      )}

      {/* RIGHT SIDE */}
      <div className="flex items-center gap-3">
        {/* MOBILE SEARCH ICON */}
        {userData?.role === "user" &&
          (showSearch ? (
            <RxCross2
              onClick={() => setShowSearch(false)}
              size={24}
              className="text-[#ff4d2d] md:hidden cursor-pointer"
            />
          ) : (
            <CiSearch
              onClick={() => setShowSearch(true)}
              size={24}
              className="text-[#ff4d2d] md:hidden cursor-pointer"
            />
          ))}

        {userData?.role === "owner" ? (
          <>
            {myShopData && (
              <>
                <button
                  onClick={() => navigate("/add-item")}
                  className="hidden md:flex items-center p-2 cursor-pointer rounded-full gap-1 bg-[#ff4d2d]/10 text-[#ff4d2d]"
                >
                  <CiSquarePlus size={25} />
                  <span>Add Items</span>
                </button>
                <button
                  onClick={() => navigate("/add-item")}
                  className="md:hidden flex items-center p-2 cursor-pointer rounded-full bg-[#ff4d2d]/10 text-[#ff4d2d]"
                >
                  <CiSquarePlus size={25} />
                </button>
              </>
            )}
            <div className="hidden bg-[#ff4d2d]/10 text-[#ff4d2d] md:flex items-center gap-2 cursor-pointer relative px-3 py-1 rounded-lg font-medium">
              <TbReceipt2 size={20} />
              <span>My Orders</span>
              <span className="absolute -right-2 -top-2 text-xs font-bold text-white rounded-full px-[6px] py-[1px] bg-[#ff4d2d]">
                0
              </span>
            </div>
            <div className="md:hidden bg-[#ff4d2d]/10 text-[#ff4d2d] flex items-center gap-2 cursor-pointer relative px-3 py-1 rounded-lg font-medium">
              <TbReceipt2 size={20} />
              <span className="absolute -right-2 -top-2 text-xs font-bold text-white rounded-full px-[6px] py-[1px] bg-[#ff4d2d]">
                0
              </span>
            </div>
          </>
        ) : (
          <>
            {/* CART */}
            <div
              onClick={() => navigate("/cart")}
              className="relative cursor-pointer"
            >
              <FaCartPlus size={24} className="text-[#ff4d2d]" />
              <span className="absolute right-[-7px] top-[-9px] text-[#ff4d2d] text-sm">
                {cartItems?.length || 0}
              </span>
            </div>

            {/* WORK BUTTON */}
            <button
              onClick={() => navigate("/work")}
              className="px-2 md:px-3 py-1 rounded-lg bg-blue-400 text-white text-xs md:text-sm font-medium hover:bg-blue-500 transition"
            >
              Work
            </button>

            {/* DESKTOP MY ORDERS */}
            {userData?.role === "user" && (
              <button
                onClick={() => navigate("/my-orders")}
                className="hidden md:block px-3 py-1 rounded-lg bg-[#ff4d2d]/10 text-[#ff4d2d] text-sm font-medium hover:bg-[#ff4d2d]/20 transition"
              >
                My Orders
              </button>
            )}
          </>
        )}

        {/* PROFILE */}
        <div
          onClick={() => setShowInfo((prev) => !prev)}
          className="w-[36px] h-[36px] md:w-[40px] md:h-[40px] text-white text-[16px] md:text-[18px] shadow-xl font-semibold cursor-pointer flex items-center rounded-full bg-[#ff4d2d] justify-center"
        >
          {userData?.fullName?.slice(0, 1) || "U"}
        </div>

        {/* PROFILE DROPDOWN */}
        {showInfo && (
          <div className="fixed top-[80px] right-[10px] md:right-[10%] lg:right-[20%] w-[180px] bg-white shadow-2xl rounded-xl p-[20px] flex flex-col gap-[10px] z-50">
            <div className="text-[17px] font-semibold">
              {userData?.fullName}
            </div>

            {/* Mobile My Orders */}
            {userData?.role === "user" && (
              <div
                onClick={() => {
                  navigate("/my-orders");
                  setShowInfo(false);
                }}
                className="text-[#ff4d2d] md:hidden font-semibold cursor-pointer"
              >
                My Orders
              </div>
            )}

            <div
              className="text-[#ff4d2d] font-semibold cursor-pointer"
              onClick={handleLogOut}
            >
              Log Out
            </div>
          </div>
        )}
      </div>

      {/* MOBILE SEARCH POPUP */}
      {showSearch && userData?.role === "user" && (
        <div className="bg-white w-[90%] h-[65px] shadow-xl rounded-lg items-center gap-[15px] flex fixed top-[85px] left-[5%] px-[10px] md:hidden z-50">
          <div className="flex items-center w-[40%] border-r-[2px] pr-[10px] gap-[6px] border-gray-300">
            <FaLocationDot size={18} className="text-[#ff4d2d]" />
            <span className="text-gray-600 truncate text-sm">
              {currentCity || "Detecting..."}
            </span>
          </div>
          <div className="flex items-center w-[60%] gap-[6px]">
            <SearchBar />
          </div>
        </div>
      )}
    </div>
  );
};

export default Nav;
