import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  setCurrentAddress,
  setCurrentCity,
  setCurrentState,
} from "../redux/userSlice";
import axios from "axios";

const useGetCity = () => {
  const { userData, currentCity } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const apikey = import.meta.env.VITE_GEOAPIKEY;

  useEffect(() => {
    if (!userData) {
      return;
    }

    if (currentCity) {
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;

        try {
          const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`;
          const result = await axios.get(url);

          const data = result.data;
          const city =
            data.city || data.locality || data.principalSubdivision || "Mumbai";
          const state = data.principalSubdivision || "Maharashtra";
          const address = `${data.locality || city}, ${city}, ${state}`;

          dispatch(setCurrentCity(city));
          dispatch(setCurrentState(state));
          dispatch(setCurrentAddress(address));
        } catch (error) {
          console.log("API Error:", error);
          dispatch(setCurrentCity("Mumbai"));
          dispatch(setCurrentState("Maharashtra"));
        }
      },
      (error) => {
        console.log("Geolocation Error:", error);
        dispatch(setCurrentCity("Mumbai"));
        dispatch(setCurrentState("Maharashtra"));
      },
    );
  }, [dispatch, userData, currentCity]);
};

export default useGetCity;
