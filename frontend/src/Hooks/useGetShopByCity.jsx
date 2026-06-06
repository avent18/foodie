


import axios from "axios";
import { useEffect } from "react";
import { serverUrl } from "../App";
import { useDispatch, useSelector } from "react-redux";
import { setShopsInMyCity } from "../redux/userSlice";

const useGetShopByCity = () => {
  const dispatch = useDispatch();
  const {city} = useSelector(state=>state.user)
  useEffect(() => {
    if (!city) return;
    const fetchShopsByCity= async () => {
      try {
        const shops = await axios.get(`${serverUrl}/api/shop/get-shopby-city/${city}`, {
          withCredentials: true,
        });
        dispatch(setShopsInMyCity(shops.data));
      } catch (error) {
        console.error("Error fetching shops:", error);
      }
    };
    fetchShopsByCity();
  }, [city, dispatch]);
};

export default useGetShopByCity;
