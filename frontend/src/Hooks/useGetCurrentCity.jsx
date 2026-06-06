import axios from "axios";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setCity, setState, setCurrentAddress } from "../redux/userSlice";
import { setAddress, setLocation } from "../redux/mapSlice";


const useGetCurrentCity = () => {
  const dispatch = useDispatch();
  const {userData} = useSelector(state=>state.user)
  const apikey = import.meta.env.VITE_GEOAPI_KEY;
  useEffect(() => {
    navigator.geolocation.getCurrentPosition(async (position)=>{
      
      const latitude = position.coords.latitude;
      const longitude = position.coords.longitude;
      dispatch(setLocation({lat:latitude, lon:longitude}))
      const response = await axios.get(`https://api.geoapify.com/v1/geocode/reverse?lat=${latitude}&lon=${longitude}&format=json&apiKey=${apikey}`);
      dispatch(setCity(response?.data?.results?.[0]?.city ||response?.data?.results?.[0]?.county));
      dispatch(setState(response?.data?.results?.[0]?.state));
      dispatch(setCurrentAddress(response?.data?.results?.[0]?.address_line2));
      dispatch(setAddress(response.data.results?.[0]?.address_line2))
    })
  }, [userData]);
};

export default useGetCurrentCity;