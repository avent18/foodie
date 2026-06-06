import React from 'react'
import { Route, Routes } from 'react-router-dom'
import SignUp from './pages/SignUp'
import SignIn from './pages/SignIn'
import ForgotPassword from './pages/ForgotPassword'
import useGetCurrentUser from './Hooks/useGetCurrentUser'
import { useSelector } from 'react-redux'
import Home from './pages/Home'
import { Navigate } from 'react-router-dom'
import useGetCurrentCity from './Hooks/useGetCurrentCity'
import useGetShopByCity from './Hooks/useGetShopByCity'
import useGetMyShop from './Hooks/useGeMyShop'
import CreateEditShop from './pages/CreateEditShop'
import AddItem from './pages/AddItem'
import EditItem from './pages/EditItem'
import useGetItemsByCity from './Hooks/useGetItemsByCity'
import CartPage from './pages/CartPage'
import CheckOut from './pages/CheckOut'
import OrderPlaced from './pages/OrderPlaced'
import MyOrders from './pages/MyOrders'
import useGetMyOrders from './Hooks/useGetMyOrder'
import useUpdateLocation from './Hooks/useUpdateLocation'
import TrackOrderPage from './pages/TrackOrderPage'
import Shop from './pages/Shop'
import { useEffect } from 'react'
import { io } from "socket.io-client";
import { useDispatch } from 'react-redux'
import { setSocket } from './redux/userSlice'



export const serverUrl = "https://foodie-pa5p.onrender.com";

export const socket = io("https://foodie-pa5p.onrender.com");

const App = () => {
  useGetCurrentUser();
  useGetCurrentCity();
  useGetMyShop();
  useGetShopByCity();
  useGetItemsByCity();
  useGetMyOrders();
  useUpdateLocation();
  const dispatch = useDispatch();
const { userData } = useSelector((state) => state.user);

useEffect(() => {
  const onConnect = () => {
    console.log("Connected:", socket.id);
    if (userData) {
      socket.emit("identity", userData.user._id);
    }
  };

  socket.on("connect", onConnect);

  return () => {
    socket.off("connect", onConnect);
  };
}, [userData]);

useEffect(() => {
  if (socket.connected && userData) {
    socket.emit("identity", userData.user._id);
  }
}, [userData]);

useEffect(() => {
  dispatch(setSocket(socket));
}, [dispatch]);

  return (
    <Routes>
      <Route path='/signup' element={!userData?<SignUp /> : <Navigate to={"/"} />} />
      <Route path='/signin' element={!userData?<SignIn /> : <Navigate to={"/"} />} />
      <Route path='/' element={userData? <Home /> : <Navigate to={"/signin"} />} />
      <Route path='/forgotpassword' element={!userData?<ForgotPassword /> : <Navigate to={"/"} />} />
      <Route path='/create-edit-shop' element={userData?<CreateEditShop/>:<Navigate to={"/signin"} />} />
      <Route path='/addfood' element={userData? <AddItem /> : <Navigate to={"/signin"} />} />
      <Route path='/edititem/:itemId' element={userData? <EditItem /> : <Navigate to={"/signin"} />} />
      <Route path='/cart' element={userData? <CartPage /> : <Navigate to={"/signin"} />} />
      <Route path='/checkout' element={userData? <CheckOut /> : <Navigate to={"/signin"} />} />
      <Route path='/placed' element={userData? <OrderPlaced /> : <Navigate to={"/signin"} />} />
      <Route path='/myorders' element={userData? <MyOrders /> : <Navigate to={"/signin"} />} />
      <Route path='/trackorder/:orderId' element={userData? <TrackOrderPage /> : <Navigate to={"/signin"} />} />
       <Route path='/shop/:shopId' element={userData? <Shop /> : <Navigate to={"/signin"} />} />
    </Routes>
  )
}

export default App
