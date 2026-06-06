import axios from "axios";
import { useEffect } from "react";
import { serverUrl } from "../App";
import { useDispatch, useSelector } from "react-redux";
import { setMyShopData } from "../redux/ownerSlice";

const useGetMyShop = () => {
  const dispatch = useDispatch();
  const {userData} = useSelector(state => state.user)
  useEffect(() => {
    if(!userData){
      return;
    }
    const fetchShop = async () => {
      try {
        const myShop = await axios.get(`${serverUrl}/api/shop/get-myshop`, {
          withCredentials: true,
        });
        dispatch(setMyShopData(myShop.data));
      } catch (error) {
        console.error("Error fetching current user:", error);
      }
    };
    fetchShop();
  }, [userData, dispatch]);
};

export default useGetMyShop;