import axios from "axios";
import React, { useState } from "react";
import { IoIosArrowRoundBack } from "react-icons/io";
import { useNavigate } from "react-router-dom";
import { serverUrl } from "../App";
import { ClipLoader } from "react-spinners";

const ForgotPassword = () => {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOpt] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSendOtp = async () => {
    setLoading(true);
    try {
      const result = await axios.post(
        `${serverUrl}/api/auth/send-otp`,
        { email },
        { withCredentials: true },
      );
      console.log(result);
      setStep(2);
      setError("");
      setLoading(false);
    } catch (error) {
      setError(error.response.data.message);
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    setLoading(true);
    try {
      const result = await axios.post(
        `${serverUrl}/api/auth/verify-otp`,
        { email, otp },
        { withCredentials: true },
      );
      console.log(result);
      setStep(3);
      setError("");
      setLoading(false);
    } catch (error) {
      setError(error?.response?.data?.message);
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    setLoading(true);
    if (newPassword != confirmPassword) {
      return null;
    }
    try {
      const result = await axios.post(
        `${serverUrl}/api/auth/reset-password`,
        { email, newPassword },
        { withCredentials: true },
      );
      console.log(result);
      navigate("/signin");
      setError("");
      setLoading(false);
    } catch (error) {
      setError(error?.response?.data?.message);
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center w-full justify-center min-h-screen p-4 bg-[#ebdbdb]">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-md p-6">
        <div className="flex items-center gap-4 mb-3">
          <IoIosArrowRoundBack
            size={30}
            className="text-[#ff4d2d] cursor-pointer"
            onClick={() => navigate("/signin")}
          />
          <h1 className="text-xl font-bold text-center text-[#ff4d2d]">
            Forgot Password
          </h1>
        </div>

        {step == 1 && (
          <div>
            <div className="mb-3">
              <label
                htmlFor="email"
                className="block text-gray-700 font-medium mb-1"
              >
                Email
              </label>
              <input
                required
                onChange={(e) => setEmail(e.target.value)}
                value={email}
                type="email"
                className="w-full border-[1px] border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:border-orange-500"
                placeholder="Enter Your Email"
              />
            </div>
            <button
              onClick={handleSendOtp}
              disabled={loading}
              className={`w-full mt-4 flex items-center justify-center gap-2 border rounded-lg px-4 py-2 transition duration-200 bg-[#ff4d2d] text-white hover:bg-[#e64211] cursor-pointer`}
            >
              {loading ? <ClipLoader color="white" size={20} /> : "Send Otp"}
            </button>
            <p className="text-red-500 text-center my-2">{error}</p>
          </div>
        )}

        {step == 2 && (
          <div>
            <div className="mb-3">
              <label
                htmlFor="email"
                className="block text-gray-700 font-medium mb-1"
              >
                Enter OTP :
              </label>
              <input
                required
                onChange={(e) => setOpt(e.target.value)}
                value={otp}
                type="email"
                className="w-full border-[1px] border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:border-orange-500"
                placeholder="Enter OTP"
              />
            </div>
            <button
              onClick={handleVerifyOtp}
              disabled={loading}
              className={`w-full mt-4 flex items-center justify-center gap-2 border rounded-lg px-4 py-2 transition duration-200 bg-[#ff4d2d] text-white hover:bg-[#e64211] cursor-pointer`}
            >
              {loading ? <ClipLoader color="white" size={20} /> : "Verify Otp"}
            </button>
            <p className="text-red-500 text-center my-2">{error}</p>
          </div>
        )}

        {step == 3 && (
          <div>
            <div className="mb-3">
              <label
                htmlFor="newPassword"
                className="block text-gray-700 font-medium mb-1"
              >
                New Password
              </label>
              <input
                required
                onChange={(e) => setNewPassword(e.target.value)}
                value={newPassword}
                type="email"
                className="w-full border-[1px] border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:border-orange-500"
                placeholder="New Password"
              />

              <label
                htmlFor="newPassword"
                className="block text-gray-700 font-medium mb-1"
              >
                Confirm Password
              </label>
              <input
                required
                onChange={(e) => setConfirmPassword(e.target.value)}
                value={confirmPassword}
                type="email"
                className="w-full border-[1px] border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:border-orange-500"
                placeholder="Confirm Password"
              />
            </div>
            <button
              onClick={handleResetPassword}
              disabled={loading}
              className={`w-full mt-4 flex items-center justify-center gap-2 border rounded-lg px-4 py-2 transition duration-200 bg-[#ff4d2d] text-white hover:bg-[#e64211] cursor-pointer`}
            >
              {loading ? (
                <ClipLoader color="white" size={20} />
              ) : (
                "Reset Password"
              )}
            </button>
            {error && <p className="text-red-500 text-center my-2">*{error}</p>}
          </div>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
