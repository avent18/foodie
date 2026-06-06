/** @format */

import axios from "axios";
import { useEffect } from "react";
import { serverUrl } from "../App";
import { useDispatch } from "react-redux";
import { setUserData } from "../redux/userSlice";

const useGetCurrentUser = () => {
  const dispatch = useDispatch();
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const currentUser = await axios.get(`${serverUrl}/api/user/current`, {
          withCredentials: true,
        });
        dispatch(setUserData(currentUser.data));
      } catch (error) {
        console.error("Error fetching current user:", error);
      }
    };
    fetchUser();
  }, []);
};

export default useGetCurrentUser;
