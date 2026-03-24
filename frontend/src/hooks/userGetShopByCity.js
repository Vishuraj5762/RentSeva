import { useEffect } from "react";
import axios from "axios";
import { serverUrl } from "../App";
import { useDispatch, useSelector } from "react-redux";
import { setShopsInMyCity } from "../redux/userSlice";

const useGetShopByCity = () => {
  const dispatch = useDispatch();
  const { currentCity, userData } = useSelector((state) => state.user);

  useEffect(() => {
    const fetchShops = async () => {
      if (!userData) {
        return;
      }

      if (!currentCity) {
        return;
      }

      try {
        const result = await axios.get(
          `${serverUrl}/api/shop/get-by-city/${currentCity}`,
          {
            withCredentials: true,
          },
        );
        dispatch(setShopsInMyCity(result.data));
      } catch (error) {
        console.log("Error fetching shops:", error);
        dispatch(setShopsInMyCity([]));
      }
    };

    fetchShops();
  }, [currentCity, dispatch, userData]);
};

export default useGetShopByCity;
