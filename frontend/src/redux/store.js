import {configureStore} from '@reduxjs/toolkit'
import userSlice from './userSlice.js'   // Import the user reducer by any name as it is default export from userSlice.js
import ownerSlice from './ownerSlice.js'
import mapSlice from './mapSlice.js'

export const store = configureStore({
  reducer:{
    user:userSlice,
    owner:ownerSlice,
    map:mapSlice
  }
})