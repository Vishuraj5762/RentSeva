import React, { useState } from "react";
import {
  FaStar,
  FaRegStar,
  FaPlus,
  FaMinus,
  FaShoppingCart,
  FaCheck,
} from "react-icons/fa";
import { useDispatch } from "react-redux";
import { addToCart } from "../redux/userSlice";

const FoodCard = ({ data }) => {
  const dispatch = useDispatch();
  const [quantity, setQuantity] = useState(1);
  const [showOptions, setShowOptions] = useState(false);
  const [selectedType, setSelectedType] = useState("buy");
  const [isAdding, setIsAdding] = useState(false); // Button ->loading/disabled state

  const rentTypes = [
    { value: "buy", label: "Buy Now", price: data.sellPrice },
    { value: "rentPerDay", label: "Rent Per Day", price: data.rentPricePerDay },
    {
      value: "rentPerWeek",
      label: "Rent Per Week",
      price: data.rentPricePerWeek,
    },
    {
      value: "rentPerMonth",
      label: "Rent Per Month",
      price: data.rentPricePerMonth,
    },
  ];

  const handleAddToCart = async () => {
    if (isAdding) return; // Prevent multiple clicks

    setIsAdding(true);

    const cartItem = {
      id: data._id,
      name: data.name,
      image: data.image,
      description: data.description,
      sellPrice: data.sellPrice,
      rentPricePerDay: data.rentPricePerDay,
      rentPricePerWeek: data.rentPricePerWeek,
      rentPricePerMonth: data.rentPricePerMonth,
      quantity: quantity,
      rentType: selectedType,
    };

    setTimeout(() => {
      dispatch(addToCart(cartItem));
      alert(`Added ${quantity} item(s) to cart!`);
      setQuantity(1);
      setIsAdding(false);
    }, 500);
  };

  const getCurrentPrice = () => {
    const type = rentTypes.find((t) => t.value === selectedType);
    return type?.price || data.sellPrice;
  };

  const availableRentTypes = rentTypes.filter((type) => type.price > 0);

  return (
    <div className="bg-white rounded-xl shadow hover:shadow-lg transition w-full max-w-[280px] overflow-hidden">
      <img
        src={data.image}
        alt={data.name}
        className="w-full h-48 object-cover"
      />
      <div className="p-4">
        <h3 className="font-semibold text-gray-800 text-lg truncate">
          {data.name}
        </h3>
        <p className="text-sm text-gray-500 mt-1 line-clamp-2">
          {data.description}
        </p>

        {/* Rating */}
        <div className="flex items-center gap-1 mt-2">
          {[...Array(5)].map((_, i) =>
            i < Math.floor(data.rating?.average || 0) ? (
              <FaStar key={i} className="text-yellow-500 text-sm" />
            ) : (
              <FaRegStar key={i} className="text-gray-300 text-sm" />
            ),
          )}
          <span className="text-xs text-gray-500 ml-1">
            ({data.rating?.count || 0})
          </span>
        </div>

        {/* Rent or Buy Options */}
        <div className="mt-3 relative">
          <button
            onClick={() => setShowOptions(!showOptions)}
            className="w-full flex items-center justify-between px-3 py-2 bg-gray-100 rounded-lg text-sm hover:bg-gray-200 transition"
          >
            <span className="truncate">
              {rentTypes.find((t) => t.value === selectedType)?.label}
            </span>
            <svg
              className={`w-4 h-4 ml-2 transition-transform ${showOptions ? "rotate-180" : ""}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </button>

          {showOptions && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white border rounded-lg shadow-lg z-10 max-h-48 overflow-y-auto">
              {availableRentTypes.map((type) => (
                <button
                  key={type.value}
                  onClick={() => {
                    setSelectedType(type.value);
                    setShowOptions(false);
                  }}
                  className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-100 transition ${
                    selectedType === type.value
                      ? "bg-gray-100 text-[#ff4d2d]"
                      : "text-gray-700"
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <span>{type.label}</span>
                    <span className="font-medium">
                      ₹ {type.price.toLocaleString()}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Price Display */}
        <div className="mt-2">
          <p className="text-xs text-gray-500">Price</p>
          <p className="text-xl font-bold text-[#ff4d2d]">
            ₹ {getCurrentPrice().toLocaleString()}
          </p>
        </div>

        {/* Quantity Controls */}
        <div className="flex items-center gap-3 mt-3">
          <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              disabled={isAdding}
              className="p-1 bg-white rounded hover:bg-gray-200 disabled:opacity-50 transition"
            >
              <FaMinus size={10} />
            </button>
            <span className="w-8 text-center text-sm">{quantity}</span>
            <button
              onClick={() => setQuantity(quantity + 1)}
              disabled={isAdding}
              className="p-1 bg-white rounded hover:bg-gray-200 disabled:opacity-50 transition"
            >
              <FaPlus size={10} />
            </button>
          </div>

          <button
            onClick={handleAddToCart}
            disabled={isAdding}
            className={`flex-1 py-2 rounded-lg transition flex items-center justify-center gap-2 ${
              isAdding
                ? "bg-gray-400 text-white cursor-not-allowed"
                : "bg-[#ff4d2d] text-white hover:bg-[#e64528]"
            }`}
          >
            {isAdding ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Adding...</span>
              </>
            ) : (
              <>
                <FaShoppingCart size={14} />
                <span>Add to Cart</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default FoodCard;
