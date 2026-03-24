import axios from "axios";
import React from "react";
import { FaPen } from "react-icons/fa";
import { FaRegTrashAlt } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { serverUrl } from "../App";
import { useDispatch } from "react-redux";
import { setMyShopData } from "../redux/ownerSlice";

const OwnerItemCard = ({ data }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const handleDeleteItem = async () => {
    try {
      const result = await axios.delete(
        `${serverUrl}/api/item/delete/${data._id}`,
        { withCredentials: true },
      );
      dispatch(setMyShopData(result.data));
    } catch (error) {
      console.log(error);
    }
  };
  return (
    <div className="flex flex-col md:flex-row bg-white rounded-lg shadow-md overflow-hidden border border-[#ff4d2d] w-full max-w-2xl">
      {/* Image */}
      <div className="w-full md:w-32 h-40 md:h-auto flex-shrink-0 bg-gray-50">
        <img
          className="w-full h-full object-cover"
          src={data.image}
          alt={data.name}
        />
      </div>

      <div className="flex flex-col justify-between p-3 flex-1">
        <div>
          <h2 className="text-base md:text-lg font-semibold text-[#ff4d2d]">
            {data.name}
          </h2>
          <p className="text-sm md:text-base">
            <span className="font-medium text-gray-700">Category: </span>
            {data.category}
          </p>
        </div>

        <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4 justify-between mt-3">
          {/* Prices */}
          <div className="grid grid-cols-2 sm:grid-cols-2 md:flex flex-wrap gap-2 text-sm">
            <div>
              <span className="font-semibold text-gray-900">
                Selling Price:{" "}
              </span>
              <span className="text-[#ff4d2d]">{data.sellPrice}</span>
            </div>

            <div>
              <span className="font-semibold text-gray-900">
                RentPricePerDay Price:
              </span>
              <span className="text-[#ff4d2d]">{data.rentPricePerDay}</span>
            </div>

            <div>
              <span className="font-semibold text-gray-900">
                RentPricePerWeek Price:{" "}
              </span>
              <span className="text-[#ff4d2d]">{data.rentPricePerWeek}</span>
            </div>

            <div>
              <span className="font-semibold text-gray-900">
                RentPricePerMonth Price:{" "}
              </span>
              <span className="text-[#ff4d2d]">{data.rentPricePerMonth}</span>
            </div>
          </div>

          <div>
            <p className="text-sm ">{data.description}</p>
          </div>

          <div className="flex items-center gap-3 mt-2 md:mt-0">
            <div
              onClick={() => navigate(`/edit-item/${data._id}`)}
              className="p-2 cursor-pointer text-[#ff4d2d] hover:bg-[#ff4d2d]/10 rounded-full"
            >
              <FaPen size={16} />
            </div>

            <div
              onClick={handleDeleteItem}
              className="p-2 cursor-pointer text-[#ff4d2d] hover:bg-[#ff4d2d]/10 rounded-full"
            >
              <FaRegTrashAlt size={16} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OwnerItemCard;
