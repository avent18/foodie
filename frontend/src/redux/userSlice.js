/** @format */

import { createSlice } from "@reduxjs/toolkit";

const userSlice = createSlice({
  name: "user",
  initialState: {
    userData: null,
    city: null,
    state: null,
    currentAddress: null,
    shopsInMyCity: null,
    itemsOfCity: null,
    cartItems: [],
    totalAmount: 0,
    myOrders: null,
    searchItems:null,
    socket:null
  },
  reducers: {
    setUserData: (state, action) => {
      state.userData = action.payload;
    },
    setCity: (state, action) => {
      state.city = action.payload;
    },
    setState: (state, action) => {
      state.state = action.payload;
    },
    setCurrentAddress: (state, action) => {
      state.currentAddress = action.payload;
    },
    setShopsInMyCity: (state, action) => {
      state.shopsInMyCity = action.payload;
    },
    setItemsOfCity: (state, action) => {
      state.itemsOfCity = action.payload;
    },
    setSocket: (state, action) => {
      state.socket = action.payload;
    },
    addToCart: (state, action) => {
      const cartItem = action.payload;
      const existingItem = state.cartItems.find((i) => i.id == cartItem.id);
      if (existingItem) {
        existingItem.quantity += cartItem.quantity;
      } else {
        state.cartItems.push(cartItem);
      }

      state.totalAmount = state.cartItems.reduce(
        (sum, i) => sum + (i.price || 0) * (i.quantity || 0),
        0,
      );
    },

    updateQuantity: (state, action) => {
      const { id, quantity } = action.payload;
      const item = state.cartItems.find((i) => i.id == id);
      if (item) {
        item.quantity = quantity;
      }
      state.totalAmount = state.cartItems.reduce(
        (sum, i) => sum + (i.price || 0) * (i.quantity || 0),
        0,
      );
    },

    removeCartItem: (state, action) => {
      state.cartItems = state.cartItems.filter((i) => i.id !== action.payload);
      state.totalAmount = state.cartItems.reduce(
        (sum, i) => sum + (i.price || 0) * (i.quantity || 0),
        0,
      );
    },

    setMyOrders: (state, action) => {
      state.myOrders = action.payload;
    },
    addMyOrder: (state, action) => {
      if (!state.myOrders) {
        state.myOrders = [];
      }
      state.myOrders.unshift(action.payload);
    },
    updateOrderStatus: (state, action) => {
      const { orderId, shopId, status } = action.payload;

      const order = state.myOrders.find((o) => o._id === orderId);
      if (!order) return;

      const shopOrder = order.shopOrders.find(
        (o) => (o.shop?._id || o.shop) === shopId,
      );

      if (!shopOrder) return;

      shopOrder.status = status;
    },

    updateRealtimeOrderStatus:(state, action)=>{
     const {orderId, shopId, status} = action.payload
     const order = state.myOrders.find((o) => o._id === orderId);
     if(order){
      const shopOrder = order.shopOrders.find(
        (o) => (o.shop?._id || o.shop) === shopId,
      );
      if(shopOrder){
        shopOrder.status = status;
      }
     }
    },

    setSearchItems:(state, action)=>{
      state.searchItems = action.payload;
   },
  }
});

export const {
  setUserData,
  setSearchItems,
  setCity,
  setState,
  addToCart,
  setCurrentAddress,
  setShopsInMyCity,
  setItemsOfCity,
  updateQuantity,
  removeCartItem,
  setMyOrders,
  addMyOrder,
  updateOrderStatus,
  setSocket,
  updateRealtimeOrderStatus
} = userSlice.actions;
export default userSlice.reducer;
