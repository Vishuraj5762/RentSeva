import { useEffect, useState } from "react";
import axios from "axios";
import { serverUrl } from "../App";
import { useDispatch, useSelector } from "react-redux";
import { setMyShopData } from "../redux/ownerSlice";

const useGetMyShop = () => {
  const dispatch = useDispatch();
  const { userData } = useSelector((state) => state.user);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchShop = async () => {
      if (!userData) {
        setLoading(false);
        return;
      }
      if (userData.role !== "owner") {
        setLoading(false);
        return;
      }

      try {
        const result = await axios.get(`${serverUrl}/api/shop/get-my`, {
          withCredentials: true,
        });
        dispatch(setMyShopData(result.data));
      } catch (error) {
        console.log("Error fetching shop:", error);
        dispatch(setMyShopData(null));
      } finally {
        setLoading(false);
      }
    };

    fetchShop();
  }, [userData, dispatch]);

  return { loading };
};

export default useGetMyShop;
