import React from 'react'
import { useState } from 'react'
import { IoArrowBackOutline } from "react-icons/io5";
import { useNavigate } from 'react-router-dom'
import axios from 'axios';
import { serverUrl } from '../App';


const ForgotPassword = () => {
  const primaryColor = "#E63946"; // Indigo-600
  const hoverColor = "#D62828"; // Indigo-700


  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleStep1 = async ()=>{
    try {
      console.log(email);
      const response = await axios.post(`${serverUrl}/api/auth/sendotp`, {email}, {withCredentials: true});
      console.log(response);
      setError("");
      setStep(2);
    } catch (error) {
      setError(error?.response.data.message)
    }
  }

  const verifyOtp = async ()=>{
    try {
      const response = await axios.post(`${serverUrl}/api/auth/verifyotp`, {email, otp}, {withCredentials: true});
      console.log(response);
      setError("");
      setStep(3);
    } catch (error) {
      setError(error?.response.data.message)
    }
  }

  const resetPassword = async ()=>{
    if(newPassword !== confirmPassword){
      alert("Passwords do not match");
      return;
    }
    try {
      const result = await axios.post(`${serverUrl}/api/auth/resetpassword`, {email,newPassword}, {withCredentials: true});
      console.log(result);
      setError("");
      navigate("/signin");
    } catch (error) {
      setError(error?.response.data.message)
    }
  }


  return (
    <div className='flex w-full items-center justify-center min-h-screen p-4 bg-[#E5E5E5]'>
      <div className='bg-white rounded-2xl shadow-lg w-full max-w-md p-8'>
      <div className='flex items-center gap-4 mb-6'>
        <IoArrowBackOutline size={30} className='text-[#E63946]' onClick={()=>{navigate("/signin")}}/>
        <h1 className='text-2xl font-bold text-center'>Forgot Password</h1>
      </div>
      {/* step 1 */}
      {step === 1 && <div>
        {/* email */}
          <div className="mb-4">
            <label htmlFor="email" className="block text-gray-700 mb-2">
              Email
            </label>
            <input
              type="email"
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-${primaryColor} mb-2`}
              placeholder="Enter your email" onChange={(e)=>{setEmail(e.target.value)}} value={email}
            />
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
            } onClick={handleStep1}>
            Send OTP
          </button>
          {error && <p className="text-red-500 text-sm mt-2">{error}</p>  }
          </div>
        </div>}

      {/* step 2 */}
      {step === 2 && <div>
        {/* otp */}
          <div className="mb-4">
            <label htmlFor="email" className="block text-gray-700 mb-2">
              Enter OTP
            </label>
            <input
              type="email"
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-${primaryColor} mb-2`}
              placeholder="Enter your OTP" onChange={(e)=>{setOtp(e.target.value)}} value={otp}
            />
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
            } onClick={verifyOtp}>
            Verify OTP
          </button>
          {error && <p className="text-red-500 text-sm mt-2">{error}</p>    }
          </div>
        </div>}

      {/* step 3 */}
      {step === 3 && <div>
        {/* otp */}
          <div className="mb-4">
            <label htmlFor="New Password" className="block text-gray-700 mb-2">
              Enter New Password
            </label>
            <input
              type="password"
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-${primaryColor} mb-2`}
              placeholder="Enter your new password" onChange={(e)=>{setNewPassword(e.target.value)}} value={newPassword}
            />

            <label htmlFor="Confirm New Password" className="block text-gray-700 mb-2">
              Confirm New Password
            </label>
            <input
              type="password"
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-${primaryColor} mb-2`}
              placeholder="Confirm your new password" onChange={(e)=>{setConfirmPassword(e.target.value)}} value={confirmPassword}
            />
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
            } onClick={resetPassword}>
            Reset Password
          </button>
          {error && <p className="text-red-500 text-sm mt-2">{error}</p>    }
          </div>
        </div>}


      </div>
    </div>
  )
}

export default ForgotPassword