import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { serverUrl } from "../App";
import { useSelector } from "react-redux";

const CreateDeliveryProfile = () => {
  const navigate = useNavigate();
  const { userData, currentCity } = useSelector((state) => state.user);

  const [form, setForm] = useState({
    fullName: userData?.fullName || "",
    phone: userData?.mobile || "",
    city: currentCity || "",
    vehicleType: "bike",
    vehicleNumber: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await axios.post(`${serverUrl}/api/delivery-boy/create-profile`, form, {
        withCredentials: true,
      });
      alert("Profile created successfully!");
      navigate("/delivery-dashboard");
    } catch (error) {
      setError(error.response?.data?.message || "Failed to create profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-lg max-w-md w-full p-6">
        <h1 className="text-2xl font-bold text-[#ff4d2d] mb-2">
          Delivery Partner
        </h1>
        <p className="text-gray-600 mb-6">
          Complete your profile to start delivering
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Full Name</label>
            <input
              type="text"
              required
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className="w-full border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-[#ff4d2d]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Phone Number
            </label>
            <input
              type="tel"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-[#ff4d2d]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">City</label>
            <input
              type="text"
              required
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="w-full border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-[#ff4d2d]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Vehicle Type
            </label>
            <select
              value={form.vehicleType}
              onChange={(e) =>
                setForm({ ...form, vehicleType: e.target.value })
              }
              className="w-full border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-[#ff4d2d]"
            >
              <option value="bike">Bike</option>
              <option value="scooter">Scooter</option>
              <option value="cycle">Cycle</option>
              <option value="car">Car</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Vehicle Number (Optional)
            </label>
            <input
              type="text"
              value={form.vehicleNumber}
              onChange={(e) =>
                setForm({ ...form, vehicleNumber: e.target.value })
              }
              className="w-full border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-[#ff4d2d]"
            />
          </div>

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#ff4d2d] text-white py-2 rounded-lg font-semibold hover:bg-[#e64528] transition disabled:opacity-50"
          >
            {loading ? "Creating..." : "Start Delivering"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateDeliveryProfile;
