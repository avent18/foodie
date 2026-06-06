/** @format */

import React from "react";
import { useState } from "react";
import { FaRegEye } from "react-icons/fa";
import { FaEyeSlash } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import axios from "axios";
import { serverUrl } from "../App";
import { useNavigate } from "react-router-dom";
import { signInWithPopup } from "firebase/auth";
import { GoogleAuthProvider } from "firebase/auth";
import { auth } from "../../firebase";
import ClipLoader from "react-spinners/ClipLoader";
import { useDispatch } from "react-redux";
import { setUserData } from "../redux/userSlice";

const SignIn = () => {
  const primaryColor = "#E63946";
  const hoverColor = "#D62828";
  const bgColor = "#E5E5E5";
  const textColor = "#2B2B2B";

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();

  const handleSignIn = async () => {
    try {
      setLoading(true);
      const result = await axios.post(
        `${serverUrl}/api/auth/signin`,
        { email, password },
        { withCredentials: true }
      );
      setError("");
      dispatch(setUserData(result.data));
      // navigate("/");
      setLoading(false);
     
    } catch (error) {
      setError(error?.response.data.message)
    }
  };


  const handleGoogleAuth = async () => {

    try {
      const provider = new GoogleAuthProvider(); //from firebase/auth
      const result = await signInWithPopup(auth, provider);
      const { data } = await axios.post(
        `${serverUrl}/api/auth/googleauth`,
        {
          email: result.user.email,
        },
        { withCredentials: true }
      );
      setError("");
      dispatch(setUserData(data));
      // navigate("/");
    } catch (error) {
      setError(error?.response.data.message) 
    }
  };


  return (
    <div
      className="w-full flex justify-center px-4 py-8 sm:py-12"
      style={{ backgroundColor: bgColor }}
    >
      <div
        className="bg-white rounded-xl shadow-lg w-full max-w-md p-5 sm:p-6 md:p-8 border"
        style={{ borderColor: textColor }}
      >
        {/* Heading */}
        <h1
          className="text-2xl sm:text-3xl text-center font-bold mb-2"
          style={{ color: primaryColor }}
        >
          Foodie
        </h1>

        <p className="text-gray-600 mb-6 text-center text-sm sm:text-base">
          Find exotic taste of your choice
        </p>

        {/* Email */}
        <div className="mb-4">
          <label className="block text-gray-700 mb-2 text-sm">
            Email
          </label>
          <input
            type="email"
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
            style={{ outlineColor: primaryColor }}
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          required />
        </div>

        {/* Password */}
        <div className="mb-5">
          <label className="block text-gray-700 mb-2 text-sm">
            Password
          </label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
              style={{ outlineColor: primaryColor }}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
             required/>
            <button
              type="button"
              className="absolute right-3 top-2.5 text-gray-500"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <FaEyeSlash /> : <FaRegEye />}
            </button>
          </div>
        </div>
        <div className="text-right text-sm text-orange-500 mb-4">
          <p onClick={()=>navigate("/forgotpassword")} className="hover:underline cursor-pointer">
            Forgot password?
          </p>
        </div>

        {/* Sign In Button */}
        <button
          className="w-full py-2 rounded-lg text-white font-medium transition duration-200"
          style={{ backgroundColor: primaryColor }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.backgroundColor = hoverColor)
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.backgroundColor = primaryColor)
          }
          onClick={handleSignIn}
         disabled={loading} >
          {loading ? <ClipLoader color="#fff" size={20} /> : "Sign In"}
        </button>
        {error && <p className="text-red-500 text-sm mt-2">{error}</p>}

        {/* Redirect */}
        <div className="text-gray-600 mt-4 flex items-center justify-center text-sm">
          New to Foodie?{" "}
          <p
            
            style={{ color: primaryColor }}
            className="font-semibold hover:underline cursor-pointer"
            onClick={() => navigate("/signup")}>
            Sign Up
          </p>
        </div>

        {/* Google Button */}
        <button
          type="button"
          className="w-full mt-4 flex items-center justify-center gap-3 border border-gray-200 rounded-lg py-2 px-4 bg-white hover:bg-gray-50 transition"
        >
          <FcGoogle size={22} onClick={handleGoogleAuth}/>
          <span className="font-medium text-gray-700">
            Sign in with Google
          </span>
        </button>
      </div>
    </div>
  );
};


export default SignIn;
