import axios from "axios";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { serverUrl } from "../App";


const useUpdateLocation = () => {
  const dispatch = useDispatch();
  const {userData} = useSelector(state=>state.user)
  useEffect(() => {
    if (!userData || userData.user?.role !== "deliveryBoy") return;

   const updateLocation = async(lat, lon)=>{
     const result =  await axios.post(`${serverUrl}/api/user/update-location`,{lat, lon},{withCredentials:true})
   }
   navigator.geolocation.watchPosition((pos)=>{
    updateLocation(pos.coords.latitude, pos.coords.longitude)
   })
  }, [userData]);
};

export default useUpdateLocation;