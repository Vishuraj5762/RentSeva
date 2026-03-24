import React, { useEffect, useRef, useState } from "react";
import Nav from "./Nav";
import { categories } from "../category";
import CategoryCard from "./CategoryCard";
import { FaArrowAltCircleLeft } from "react-icons/fa";
import { FaArrowCircleRight } from "react-icons/fa";
import { useSelector } from "react-redux";
import FoodCard from "./FoodCard";

const UserDashboard = () => {
  const { currentCity, shopsInMyCity, itemsInMyCity } = useSelector(
    (state) => state.user,
  );
  const cateScrollref = useRef();
  const shopScrollref = useRef();

  const [showLeftCateButton, setShowLeftCateButton] = useState(false);
  const [showRightCateButton, setShowRightCateButton] = useState(false);
  const [showLeftShopButton, setShowLeftShopButton] = useState(false);
  const [showRightShopButton, setShowRightShopButton] = useState(false);

  const [selectedCategory, setSelectedCategory] = useState(null);

  // Filter items based on selected category
  const getFilteredItems = () => {
    if (selectedCategory && itemsInMyCity) {
      return itemsInMyCity.filter((item) => item.category === selectedCategory);
    }
    return itemsInMyCity || [];
  };

  const filteredItems = getFilteredItems();

  const handleCategoryClick = (categoryName) => {
    if (selectedCategory === categoryName) {
      // If same category clicked again-> remove filter
      setSelectedCategory(null);
    } else {
      setSelectedCategory(categoryName);
    }
  };

  const updateButton = (ref, setLeftButton, setRightButton) => {
    const element = ref.current;
    if (element) {
      setLeftButton(element.scrollLeft > 0);
      setRightButton(
        element.scrollLeft + element.clientWidth < element.scrollWidth,
      );
    }
  };

  const scrollHandler = (ref, direction) => {
    if (ref.current) {
      ref.current.scrollBy({
        left: direction == "left" ? -200 : 200,
        behavior: "smooth",
      });
    }
  };

  useEffect(() => {
    if (cateScrollref.current) {
      updateButton(
        cateScrollref,
        setShowLeftCateButton,
        setShowRightCateButton,
      );
      updateButton(
        shopScrollref,
        setShowLeftShopButton,
        setShowRightShopButton,
      );

      cateScrollref.current.addEventListener("scroll", () => {
        updateButton(
          cateScrollref,
          setShowLeftCateButton,
          setShowRightCateButton,
        );
      });
      shopScrollref.current.addEventListener("scroll", () => {
        updateButton(
          shopScrollref,
          setShowLeftShopButton,
          setShowRightShopButton,
        );
      });
    }
    return () => {
      cateScrollref?.current?.removeEventListener("scroll", () => {
        updateButton(
          cateScrollref,
          setShowLeftCateButton,
          setShowRightCateButton,
        );
      });
      shopScrollref?.current?.removeEventListener("scroll", () => {
        updateButton(
          shopScrollref,
          setShowLeftShopButton,
          setShowRightShopButton,
        );
      });
    };
  }, []);

  return (
    <div className="w-screen min-h-screen flex flex-col gap-5 items-center bg-[#fff9f6] overflow-y-auto">
      <Nav />

      <div className="w-full max-w-6xl flex flex-col gap-5 items-start p-[10px] mt-[80px]">
        <h1 className="text-gray-800 text-2xl sm:text-3xl">
          Inspiration for your first order
        </h1>
        <div className="w-full relative">
          {showLeftCateButton && (
            <button
              onClick={() => scrollHandler(cateScrollref, "left")}
              className="absolute left-0 top-1/2 -translate-y-1/2 bg-[#ff4d2d] text-white p-2 rounded-full shadow-lg hover:bg-[#e64528] z-10"
            >
              <FaArrowAltCircleLeft />
            </button>
          )}
          <div
            className="w-full flex overflow-x-auto gap-4 pb-2 scroll-smooth"
            ref={cateScrollref}
          >
            {categories?.map((cate, index) => (
              <CategoryCard
                key={index}
                name={cate.category}
                image={cate.image}
                isSelected={selectedCategory === cate.category}
                onClick={() => handleCategoryClick(cate.category)}
              />
            ))}
          </div>
          {showRightCateButton && (
            <button
              onClick={() => scrollHandler(cateScrollref, "right")}
              className="absolute right-0 top-1/2 -translate-y-1/2 bg-[#ff4d2d] text-white p-2 rounded-full shadow-lg hover:bg-[#e64528] z-10"
            >
              <FaArrowCircleRight />
            </button>
          )}
        </div>
      </div>
      {/* show when category clicked */}
      {selectedCategory && (
        <div className="w-full max-w-6xl px-4">
          <div className="bg-[#ff4d2d]/10 rounded-lg p-4 flex justify-between items-center">
            <div>
              <h2 className="text-lg font-semibold text-[#ff4d2d]">
                {selectedCategory}
              </h2>
              <p className="text-sm text-gray-600">
                {filteredItems.length} products found
              </p>
            </div>
            <button
              onClick={() => setSelectedCategory(null)}
              className="text-sm text-gray-500 hover:text-[#ff4d2d] transition flex items-center gap-1"
            >
              Clear Filter X
            </button>
          </div>
        </div>
      )}

      <div className="w-full max-w-6xl flex flex-col gap-5 items-start p-[10px]">
        <h1 className="text-gray-800 text-2xl sm:text-3xl">
          {selectedCategory
            ? selectedCategory
            : `Best Shop in ${currentCity || "your city"}`}
        </h1>
        <div className="w-full relative">
          {showLeftShopButton && (
            <button
              onClick={() => scrollHandler(shopScrollref, "left")}
              className="absolute left-0 top-1/2 -translate-y-1/2 bg-[#ff4d2d] text-white p-2 rounded-full shadow-lg hover:bg-[#e64528] z-10"
            >
              <FaArrowAltCircleLeft />
            </button>
          )}
          <div
            className="w-full flex overflow-x-auto gap-4 pb-2 scroll-smooth"
            ref={shopScrollref}
          >
            {shopsInMyCity?.map((shop, index) => (
              <CategoryCard
                key={index}
                name={shop.name}
                image={shop.image}
                isSelected={false}
                onClick={() => {}}
              />
            ))}
          </div>
          {showRightShopButton && (
            <button
              onClick={() => scrollHandler(shopScrollref, "right")}
              className="absolute right-0 top-1/2 -translate-y-1/2 bg-[#ff4d2d] text-white p-2 rounded-full shadow-lg hover:bg-[#e64528] z-10"
            >
              <FaArrowCircleRight />
            </button>
          )}
        </div>
      </div>

      <div className="w-full max-w-6xl flex flex-col gap-5 items-start p-[10px]">
        <h1 className="text-gray-800 text-2xl sm:text-3xl">
          {selectedCategory
            ? selectedCategory
            : `Suggested Products in ${currentCity || "your city"}`}
        </h1>
        <div className="w-full h-auto flex flex-wrap gap-[20px] justify-center">
          {filteredItems?.length > 0 ? (
            filteredItems?.map((item, index) => (
              <FoodCard key={index} data={item} />
            ))
          ) : (
            <div className="w-full text-center py-8">
              <p className="text-gray-500">
                {selectedCategory
                  ? `No products found in "${selectedCategory}" category`
                  : `No products found in ${currentCity || "your city"}`}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
