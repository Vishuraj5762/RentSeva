import { useEffect } from "react";
import axios from "axios";
import { serverUrl } from "../App";
import { useDispatch, useSelector } from "react-redux";
import { setItemsInMyCity } from "../redux/userSlice";

const useGetItemByCity = () => {
  const dispatch = useDispatch();
  const { currentCity, userData } = useSelector((state) => state.user);

  useEffect(() => {
    const fetchItems = async () => {
      if (!userData) {
        return;
      }

      if (!currentCity) {
        return;
      }

      try {
        const result = await axios.get(
          `${serverUrl}/api/item/get-by-city/${currentCity}`,
          {
            withCredentials: true,
          },
        );
        dispatch(setItemsInMyCity(result.data));
      } catch (error) {
        console.log("Error fetching items:", error);
        dispatch(setItemsInMyCity([]));
      }
    };

    fetchItems();
  }, [currentCity, dispatch, userData]);
};

export default useGetItemByCity;
