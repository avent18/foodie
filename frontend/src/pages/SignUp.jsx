/** @format */

import React from "react";
import { useState } from "react";
import { FaRegEye } from "react-icons/fa";
import { FaEyeSlash } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import axios from "axios";
import { serverUrl } from "../App";
import { signInWithPopup } from "firebase/auth";
import { GoogleAuthProvider } from "firebase/auth";
import { auth } from "../../firebase";
import ClipLoader from "react-spinners/ClipLoader";
import { useDispatch } from "react-redux";
import { setUserData } from "../redux/userSlice";
import { useNavigate } from "react-router-dom";

const SignUp = () => {
  const primaryColor = "#E63946"; // Indigo-600
  const hoverColor = "#D62828"; // Indigo-700
  const bgColor = "#E5E5E5"; // Gray-100
  const textColor = "#2B2B2B"; // Gray-200

  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState("user");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSignup = async () => {
    try {
      setLoading(true);
      const result = await axios.post(
        `${serverUrl}/api/auth/signup`,
        {
          fullName,
          email,
          mobile,
          password,
          role,
        },
        { withCredentials: true }
      );
      dispatch(setUserData(result.data));
      setError("");
      setLoading(false);
      // navigate("/");
    } catch (error) {
      setError(error?.response.data.message)
    }
  };

  const handleGoogleAuth = async () => {
    if (!mobile || !role) {
      return setError("Mobile Number is required");
    }

    try {
      const provider = new GoogleAuthProvider(); //from firebase/auth
      const result = await signInWithPopup(auth, provider);
      const { data } = await axios.post(
        `${serverUrl}/api/auth/googleauth`,
        {
          fullName: result.user.displayName,
          email: result.user.email,
          mobile,
          role,
        },
        { withCredentials: true }
      );
      dispatch(setUserData(data));
      setError("");
      // navigate("/");
    } catch (error) {
      setError(error?.response.data.message)
    }
  };

  return (
    <>
      <div
        className="w-full flex justify-center px-4 py-10"
        style={{ backgroundColor: bgColor }}>
        <div
          className="bg-white rounded-xl shadow-lg w-full max-w-md p-6 m-15 border"
          style={{ borderColor: textColor }}>
          <h1
            className={`text-3xl text-center font-bold mb-2 `}
            style={{ color: primaryColor }}>
            Foodie
          </h1>
          <p className="text-gray-600 mb-8">
            Create your account to find exotic taste of your choice
          </p>

          {/* fullName */}
          <div className="mb-4">
            <label htmlFor="fullName" className="block text-gray-700 mb-2">
              Full Name
            </label>
            <input
              type="text"
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-${primaryColor}`}
              placeholder="Enter your full name"
              onChange={(e) => {
                setFullName(e.target.value);
              }}
              value={fullName}
            required/>
          </div>

          {/* email */}
          <div className="mb-4">
            <label htmlFor="email" className="block text-gray-700 mb-2">
              Email
            </label>
            <input
              type="email"
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-${primaryColor}`}
              placeholder="Enter your email"
              onChange={(e) => {
                setEmail(e.target.value);
              }}
              value={email}
            required/>
          </div>

          {/* mobile */}
          <div className="mb-4">
            <label htmlFor="mobile" className="block text-gray-700 mb-2">
              Mobile Number
            </label>
            <input
              type="text"
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-${primaryColor}`}
              placeholder="Enter your mobile number"
              onChange={(e) => {
                setMobile(e.target.value);
              }}
              value={mobile}
           required />
          </div>

          {/* password */}
          <div className="mb-4">
            <label htmlFor="password" className="block text-gray-700 mb-2">
              Password
            </label>
            <div className="relative">
              <input
                type={`${showPassword ? "text" : "password"}`}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-${primaryColor}`}
                placeholder="Enter your password"
                onChange={(e) => {
                  setPassword(e.target.value);
                }}
                value={password}
              required/>
              <button
                className="absolute right-3 top-2.5 text-gray-500 cursor-pointer"
                onClick={() => setShowPassword((prev) => !prev)}>
                {!showPassword ? <FaRegEye /> : <FaEyeSlash />}
              </button>
            </div>
          </div>

          {/* role */}
          <div className="mb-4">
            <label htmlFor="role" className="block text-gray-700 mb-2">
              Role
            </label>
            <div className="relative flex flex-row gap-4">
              {["user", "owner", "deliveryBoy"].map((item) => (
                <div key={item} className="flex flex-row  mb-2 cursor-pointer">
                  <input
                    type="radio"
                    id={item}
                    name="role"
                    value={item}
                    className="mr-2 cursor-pointer"
                    onChange={(e) => setRole(e.target.value)}
                    checked={role === item}
                  required/>
                  <label htmlFor={item} className="text-gray-700">
                    {item}
                  </label>
                </div>
              ))}
            </div>
          </div>

          <button
            className="w-full py-2 rounded-lg text-white transition-colors duration-300"
            style={{
              backgroundColor: primaryColor,
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.backgroundColor = hoverColor)
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.backgroundColor = primaryColor)
            }
            onClick={handleSignup} disabled={loading}>
              {loading? <ClipLoader color="#fff" size={20} /> : "Sign Up"}
            
          </button>
            {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
          <p className="text-gray-600 mt-4 text-center">
            Already have an account?{" "}
            <a
              href="/signin"
              className={`text-${primaryColor} hover:text-${hoverColor} font-semibold cursor-pointer`}>
              Sign In
            </a>
          </p>

          <button
            type="button"
            className="w-full mt-4 flex items-center justify-center gap-3 border border-gray-200 rounded-lg py-2 px-4 bg-white hover:bg-gray-50 active:bg-gray-100 transition duration-200">
            <FcGoogle size={22} onClick={handleGoogleAuth} />
            <span
              className="text-gray-700 font-medium"
              style={{ color: textColor }}>
              Sign up with Google
            </span>
          </button>
        </div>
      </div>
    </>
  );
};

export default SignUp;
