import React, { useState, useEffect, useRef } from "react";
import { CiSearch } from "react-icons/ci";
import { IoClose } from "react-icons/io5";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { serverUrl } from "../App";
import { useSelector } from "react-redux";

const SearchBar = () => {
  const navigate = useNavigate();
  const { currentCity } = useSelector((state) => state.user);
  const [searchTerm, setSearchTerm] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loading, setLoading] = useState(false);
  const searchRef = useRef(null);

  // ALl products from current city
  useEffect(() => {
    const fetchAllProducts = async () => {
      if (!currentCity) return;
      try {
        const res = await axios.get(
          `${serverUrl}/api/item/get-by-city/${currentCity}`,
          {
            withCredentials: true,
          },
        );
        setAllProducts(res.data);
      } catch (error) {
        console.log("Error fetching products:", error);
      }
    };
    fetchAllProducts();
  }, [currentCity]);

  // Filter products based on search input
  useEffect(() => {
    if (!searchTerm.trim()) {
      setSuggestions([]);
      setFilteredProducts([]);
      return;
    }

    const searchLower = searchTerm.toLowerCase();

    // Filter products that match the search term (prefix match)
    const matches = allProducts.filter((product) =>
      product.name.toLowerCase().startsWith(searchLower),
    );

    // include products that contain the search input (but not exact prefix)
    const containsMatches = allProducts.filter(
      (product) =>
        !product.name.toLowerCase().startsWith(searchLower) &&
        product.name.toLowerCase().includes(searchLower),
    );

    const allMatches = [...matches, ...containsMatches];

    // Get unique products ->remove duplicates
    const uniqueMatches = allMatches.filter(
      (product, index, self) =>
        index === self.findIndex((p) => p._id === product._id),
    );

    setSuggestions(uniqueMatches.slice(0, 10)); // Show maximun 10 suggestions
    setFilteredProducts(uniqueMatches);
    setShowSuggestions(true);
  }, [searchTerm, allProducts]);

  // Close suggestions when click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Handle product click
  const handleProductClick = (product) => {
    setSearchTerm(product.name);
    setShowSuggestions(false);
    // Navigate to product detail or filter by category
    navigate(`/?category=${product.category}&product=${product._id}`);
    window.dispatchEvent(
      new CustomEvent("search-product", {
        detail: { category: product.category, productId: product._id },
      }),
    );
  };

  // Handle category click
  const handleCategoryClick = (category) => {
    setSearchTerm("");
    setShowSuggestions(false);
    navigate(`/?category=${category}`);
    window.dispatchEvent(
      new CustomEvent("search-category", { detail: { category } }),
    );
  };

  // Clear search
  const clearSearch = () => {
    setSearchTerm("");
    setSuggestions([]);
    setShowSuggestions(false);
  };

  const getGroupedSuggestions = () => {
    const grouped = {};
    suggestions.forEach((product) => {
      if (!grouped[product.category]) {
        grouped[product.category] = [];
      }
      grouped[product.category].push(product);
    });
    return grouped;
  };

  return (
    <div className="relative w-full" ref={searchRef}>
      <div className="flex items-center w-full gap-[10px]">
        <CiSearch size={22} className="text-[#ff4d2d]" />
        <input
          type="text"
          placeholder="Search Products..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onFocus={() => searchTerm && setShowSuggestions(true)}
          className="outline-none w-full text-gray-700 bg-transparent"
        />
        {searchTerm && (
          <button
            onClick={clearSearch}
            className="text-gray-400 hover:text-gray-600"
          >
            <IoClose size={18} />
          </button>
        )}
      </div>

      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border max-h-96 overflow-y-auto z-50">
          {Object.entries(getGroupedSuggestions()).map(
            ([category, products]) => (
              <div key={category} className="border-b last:border-b-0">
                <div className="px-4 py-2 bg-gray-50 sticky top-0">
                  <button
                    onClick={() => handleCategoryClick(category)}
                    className="text-xs font-semibold text-[#ff4d2d] hover:underline"
                  >
                    {category} ({products.length})
                  </button>
                </div>
                {products.map((product) => (
                  <div
                    key={product._id}
                    onClick={() => handleProductClick(product)}
                    className="px-4 py-2 hover:bg-gray-50 cursor-pointer flex items-center gap-3 transition"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-10 h-10 object-cover rounded"
                    />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-800">
                        {product.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        ₹{product.sellPrice.toLocaleString()} •{" "}
                        {product.category}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ),
          )}
        </div>
      )}
      {showSuggestions && searchTerm && suggestions.length === 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border p-4 text-center">
          <p className="text-gray-500">No products found for "{searchTerm}"</p>
          <p className="text-xs text-gray-400 mt-1">
            Try searching with different keywords
          </p>
        </div>
      )}
    </div>
  );
};

export default SearchBar;
