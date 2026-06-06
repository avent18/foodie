import axios from "axios";
import { useEffect } from "react";
import { serverUrl } from "../App";
import { useDispatch, useSelector } from "react-redux";
import { setMyOrders } from "../redux/userSlice";

const useGetMyOrders = () => {
  const dispatch = useDispatch();
  const {userData} = useSelector(state => state.user)
  useEffect(() => {
    if(!userData){
      return;
    }
    const fetchMyOrders = async () => {
      try {
        const myorders = await axios.get(`${serverUrl}/api/order/getmyOrders`, {
          withCredentials: true,
        });
        dispatch(setMyOrders(myorders.data));
      } catch (error) {
        console.error("Error fetching current user:", error);
      }
    };
    fetchMyOrders();
  }, [userData]);
};

export default useGetMyOrders;