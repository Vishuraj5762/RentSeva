import axios from "axios";
import React, { useState } from "react";
import { FaRegEye } from "react-icons/fa";
import { FaRegEyeSlash } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import { useNavigate } from "react-router-dom";
import { serverUrl } from "../App";
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { auth } from "../../firebase";
import { ClipLoader } from "react-spinners";
import { useDispatch } from "react-redux";
import { setUserData } from "../redux/userSlice";

const SignUp = () => {
  const primaryColor = "#ff4d2d";
  const hoverColor = "#e64323";
  const bgColor = "#fff9f9";
  const borderColor = "#ddd";
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState("user");

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mobile, setMobile] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();

  const handleSignUp = async () => {
    setLoading(true);
    try {
      const result = await axios.post(
        `${serverUrl}/api/auth/signup`,
        {
          fullName: fullName.trim(),
          email: email.trim().toLowerCase(),
          password,
          mobile: mobile.toString(),
          role,
        },
        { withCredentials: true },
      );

      dispatch(setUserData(result.data));
      setError("");
      setLoading(false);

      if (role === "deliveryBoy") {
        navigate("/create-delivery-profile");
      } else if (role === "worker") {
        navigate("/worker-dashboard");
      } else if (role === "owner") {
        navigate("/create-edit-shop");
      } else {
        navigate("/");
      }
    } catch (error) {
      setError(error?.response?.data?.message || "SignUp failed");
      setLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    if (!mobile) {
      return setError("Mobile number is required");
    }
    const provider =
      new GoogleAuthProvider(); /* jo bhi google accounts login hoga wo show hoga */
    const result = await signInWithPopup(auth, provider);

    try {
      const { data } = await axios.post(
        `${serverUrl}/api/auth/google-auth`,
        {
          fullName: result.user.displayName,
          email: result.user.email,
          role,
          mobile,
        },
        { withCredentials: true },
      );
      dispatch(setUserData(data));
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div
      className="min-h-screen w-full flex items-center justify-center p-4"
      style={{ backgroundColor: bgColor }}
    >
      <div
        className={`bg-white rounded-xl shadow-lg w-full max-w-md p-6 border-[1px]`}
        style={{ border: `1px solid ${borderColor}` }}
      >
        <h1
          className={`text-3xl font-bold mb-2`}
          style={{ color: primaryColor }}
        >
          RentSeva
        </h1>
        <p className="text-gray-700 mb-4">
          Create Your Account to Rent or Buy Products with Minimun Cost :
        </p>

        {/* fullName */}

        <div className="mb-3">
          <label
            htmlFor="fullName"
            className="block text-gray-700 font-medium mb-1"
          >
            Full Name
          </label>
          <input
            required
            onChange={(e) => setFullName(e.target.value)}
            value={fullName}
            type="text"
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:border-orange-500"
            placeholder="Enter Your Full Name"
          />
        </div>

        {/* email */}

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
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:border-orange-500"
            placeholder="Enter Your Email"
          />
        </div>

        {/* mobile */}

        <div className="mb-3">
          <label
            htmlFor="mobile"
            className="block text-gray-700 font-medium mb-1"
          >
            Mobile
          </label>
          <input
            required
            onChange={(e) => setMobile(e.target.value)}
            value={mobile}
            type="number"
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:border-orange-500"
            placeholder="Enter Your Mobile Number"
          />
        </div>

        {/* password */}

        <div className="mb-3">
          <label
            htmlFor="password"
            className="block text-gray-700 font-medium mb-1"
          >
            Password
          </label>
          <div className="relative">
            <input
              required
              onChange={(e) => setPassword(e.target.value)}
              value={password}
              type={`${showPassword ? "text" : "password"}`}
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:border-orange-500"
              placeholder="Enter Your Password"
            />
            <button
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3 top-[14px] text-gray-700"
            >
              {showPassword ? <FaRegEye /> : <FaRegEyeSlash />}
            </button>
          </div>
        </div>

        {/* role */}

        <div className="mb-4">
          <label
            htmlFor="role"
            className="block text-gray-700 font-medium mb-1"
          >
            Role
          </label>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {["user", "owner", "deliveryBoy", "worker"].map((r) => (
              <button
                key={r}
                className="cursor-pointer border rounded-lg px-1 py-2 text-center font-medium transition-colors w-full"
                onClick={() => setRole(r)}
                style={
                  role == r
                    ? { backgroundColor: primaryColor, color: "white" }
                    : {
                        border: `1px solid ${primaryColor}`,
                        color: primaryColor,
                      }
                }
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <button
          className={`w-full mt-4 flex items-center justify-center gap-2 border rounded-lg px-4 py-2 transition duration-200 bg-[#ff4d2d] text-white hover:bg-[#e64211] cursor-pointer`}
          onClick={handleSignUp}
          disabled={
            loading
          } /* jab loading true disabled true jab false desable false */
        >
          {loading ? <ClipLoader color="white" size={20} /> : "SignUp"}
        </button>

        {error && <p className="text-red-500 text-center my-2">*{error}</p>}

        <button
          onClick={handleGoogleAuth}
          className="w-full mt-4 flex cursor-pointer items-center justify-center gap-2 border rounded-lg px-4 py-2 transition duration-200 border-gray-400 hover:bg-gray-300"
        >
          <FcGoogle size={20} />
          <span>SignUpwith google</span>
        </button>
        <p
          className="text-center mt-2 cursor-pointer"
          onClick={() => navigate("/signin")}
        >
          Already have an account ?{" "}
          <span className="text-[#ff4d2d]">SignIn</span>
        </p>
      </div>
    </div>
  );
};

export default SignUp;
