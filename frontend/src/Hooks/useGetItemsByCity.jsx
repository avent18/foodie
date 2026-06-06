import axios from "axios";
import { useEffect } from "react";
import { serverUrl } from "../App";
import { useDispatch, useSelector } from "react-redux";
import { setItemsOfCity } from "../redux/userSlice";

const useGetItemsByCity = () => {
  const dispatch = useDispatch();
  const {city} = useSelector(state=>state.user)
  useEffect(() => {
    const fetchCityItems = async () => {
      try {
        const myShop = await axios.get(`${serverUrl}/api/item/getitembyCity/${city}`, {
          withCredentials: true,
        });
        dispatch(setItemsOfCity(myShop.data));
      } catch (error) {
        console.error("Error fetching city items:", error);
      }
    };
    fetchCityItems();
  }, [city, dispatch]);
};

export default useGetItemsByCity;