import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import axios from "axios";
import { serverUrl } from "../App";
import {
  IoMdArrowBack,
  IoMdWallet,
  IoMdCheckmarkCircle,
  IoMdLogOut,
} from "react-icons/io";
import {
  FaMotorcycle,
  FaMapMarkerAlt,
  FaUser,
  FaShopify,
} from "react-icons/fa";
import { socket } from "../utils/socket";
import { setUserData } from "../redux/userSlice";

const DeliveryBoyDashboard = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { userData, currentCity } = useSelector((state) => state.user);

  const [profile, setProfile] = useState(null);
  const [availableOrders, setAvailableOrders] = useState([]);
  const [myOrders, setMyOrders] = useState([]);
  const [wallet, setWallet] = useState({
    walletBalance: 0,
    totalEarnings: 0,
    completedDeliveries: 0,
  });
  const [activeTab, setActiveTab] = useState("available");
  const [loading, setLoading] = useState(true);
  const [showWallet, setShowWallet] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState("");

  const handleLogout = async () => {
    try {
      await axios.get(`${serverUrl}/api/auth/signout`, {
        withCredentials: true,
      });
      dispatch(setUserData(null));
      navigate("/signin");
    } catch (error) {
      console.log("Logout error:", error);
    }
  };

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axios.get(
          `${serverUrl}/api/delivery-boy/my-profile`,
          {
            withCredentials: true,
          },
        );
        setProfile(res.data);
      } catch (error) {
        if (error.response?.status === 404) {
          navigate("/create-delivery-profile");
        }
        console.log(error);
      }
    };

    const fetchWallet = async () => {
      try {
        const res = await axios.get(`${serverUrl}/api/delivery-boy/wallet`, {
          withCredentials: true,
        });
        setWallet(res.data);
      } catch (error) {
        console.log(error);
      }
    };

    const fetchAvailableOrders = async () => {
      try {
        const res = await axios.get(
          `${serverUrl}/api/delivery-boy/available-orders`,
          {
            withCredentials: true,
          },
        );
        setAvailableOrders(res.data);
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };

    const fetchMyOrders = async () => {
      try {
        const res = await axios.get(`${serverUrl}/api/delivery-boy/my-orders`, {
          withCredentials: true,
        });
        setMyOrders(res.data);
      } catch (error) {
        console.log(error);
      }
    };

    if (userData) {
      fetchProfile();
      fetchWallet();
      fetchAvailableOrders();
      fetchMyOrders();
    }
  }, [userData, navigate]);

  useEffect(() => {
    if (!currentCity) return;

    socket.emit("join-city-room", currentCity);

    if (profile?._id) {
      socket.emit("join-delivery-boy", profile._id);
    }

    socket.on("new-order", (order) => {
      setAvailableOrders((prev) => [order, ...prev]);
    });

    socket.on("order-taken", ({ orderId }) => {
      setAvailableOrders((prev) =>
        prev.filter((order) => order._id !== orderId),
      );
    });

    socket.on("order-accepted", (order) => {
      setMyOrders((prev) => [order, ...prev]);
      setAvailableOrders((prev) => prev.filter((o) => o._id !== order._id));
    });

    return () => {
      socket.off("new-order");
      socket.off("order-taken");
      socket.off("order-accepted");
    };
  }, [currentCity, profile]);

  const acceptOrder = async (orderId) => {
    if (!confirm("Accept this delivery? You'll earn ₹40 on delivery.")) return;

    try {
      const res = await axios.post(
        `${serverUrl}/api/delivery-boy/accept-order/${orderId}`,
        {},
        {
          withCredentials: true,
        },
      );
    } catch (error) {
      alert(error.response?.data?.message || "Failed to accept order");
    }
  };

  const markDelivered = async (orderId) => {
    if (!confirm("Has the order been delivered successfully?")) return;

    try {
      const res = await axios.put(
        `${serverUrl}/api/delivery-boy/deliver-order/${orderId}`,
        {},
        {
          withCredentials: true,
        },
      );
      setWallet((prev) => ({ ...prev, walletBalance: res.data.walletBalance }));
      setMyOrders((prev) =>
        prev.map((o) =>
          o._id === orderId
            ? { ...o, orderStatus: "delivered", deliveredAt: new Date() }
            : o,
        ),
      );
    } catch (error) {
      alert(error.response?.data?.message || "Failed to mark as delivered");
    }
  };

  const handleWithdraw = async () => {
    if (!withdrawAmount || withdrawAmount <= 0) {
      alert("Please enter valid amount");
      return;
    }
    if (withdrawAmount > wallet.walletBalance) {
      alert("Insufficient balance");
      return;
    }

    try {
      const res = await axios.post(
        `${serverUrl}/api/delivery-boy/withdraw`,
        {
          amount: Number(withdrawAmount),
        },
        { withCredentials: true },
      );
      setWallet((prev) => ({ ...prev, walletBalance: res.data.walletBalance }));
      setWithdrawAmount("");
      setShowWallet(false);
    } catch (error) {
      alert(error.response?.data?.message || "Withdrawal failed");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-[#ff4d2d] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 pb-10">
      {/* Header */}
      <div className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate("/")} className="p-1">
              <IoMdArrowBack size={24} className="text-[#ff4d2d]" />
            </button>
            <div>
              <h1 className="text-xl font-bold text-gray-800">
                Delivery Dashboard
              </h1>
              <p className="text-xs text-gray-500">
                {profile?.fullName} • {profile?.city}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowWallet(true)}
              className="flex items-center gap-2 bg-[#ff4d2d]/10 px-3 py-1.5 rounded-full"
            >
              <IoMdWallet className="text-[#ff4d2d]" />
              <span className="font-semibold text-[#ff4d2d]">
                ₹{wallet.walletBalance}
              </span>
            </button>
            <div className="flex items-center gap-2 bg-green-100 px-3 py-1.5 rounded-full">
              <FaMotorcycle className="text-green-600" />
              <span className="text-sm font-medium">
                {wallet.completedDeliveries} deliveries
              </span>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 bg-red-500 text-white px-3 py-1.5 rounded-full hover:bg-red-600 transition"
            >
              <IoMdLogOut size={18} />
              <span className="text-sm font-medium">Logout</span>
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b max-w-6xl mx-auto">
          <button
            onClick={() => setActiveTab("available")}
            className={`flex-1 py-2 text-center font-medium transition ${
              activeTab === "available"
                ? "text-[#ff4d2d] border-b-2 border-[#ff4d2d]"
                : "text-gray-500"
            }`}
          >
            Available Orders ({availableOrders.length})
          </button>
          <button
            onClick={() => setActiveTab("my")}
            className={`flex-1 py-2 text-center font-medium transition ${
              activeTab === "my"
                ? "text-[#ff4d2d] border-b-2 border-[#ff4d2d]"
                : "text-gray-500"
            }`}
          >
            My Orders (
            {myOrders.filter((o) => o.orderStatus !== "delivered").length})
          </button>
          <button
            onClick={() => setActiveTab("history")}
            className={`flex-1 py-2 text-center font-medium transition ${
              activeTab === "history"
                ? "text-[#ff4d2d] border-b-2 border-[#ff4d2d]"
                : "text-gray-500"
            }`}
          >
            History (
            {myOrders.filter((o) => o.orderStatus === "delivered").length})
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto p-4">
        {activeTab === "available" && (
          <div className="space-y-4">
            {availableOrders.length === 0 ? (
              <div className="text-center py-10 bg-white rounded-xl">
                <FaMotorcycle className="text-6xl text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">
                  No available orders in your city
                </p>
                <p className="text-sm text-gray-400">
                  Wait for new orders to appear
                </p>
              </div>
            ) : (
              availableOrders.map((order) => (
                <div
                  key={order._id}
                  className="bg-white rounded-xl shadow-lg overflow-hidden"
                >
                  <div className="p-4 border-b bg-orange-50">
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-gray-500">
                        Order #{order._id.slice(-8)}
                      </span>
                      <span className="text-sm font-bold text-[#ff4d2d]">
                        Earn ₹{order.deliveryCharge}
                      </span>
                    </div>
                  </div>

                  <div className="p-4 space-y-3">
                    {/* Customer Details */}
                    <div className="bg-blue-50 p-3 rounded-lg">
                      <h3 className="font-semibold text-blue-800 mb-2 flex items-center gap-2">
                        <FaUser /> Customer
                      </h3>
                      <p className="text-sm">
                        <strong>Name:</strong> {order.user?.fullName}
                      </p>
                      <p className="text-sm">
                        <strong>Phone:</strong> {order.user?.mobile}
                      </p>
                      <p className="text-sm">
                        <strong>Address:</strong> {order.deliveryAddress}
                      </p>
                    </div>

                    {/* Owner Details */}
                    <div className="bg-green-50 p-3 rounded-lg">
                      <h3 className="font-semibold text-green-800 mb-2 flex items-center gap-2">
                        <FaShopify /> Shop / Owner
                      </h3>
                      <p className="text-sm">
                        <strong>Shop:</strong> {order.shop?.name || "N/A"}
                      </p>
                      <p className="text-sm">
                        <strong>Owner:</strong> {order.owner?.fullName}
                      </p>
                      <p className="text-sm">
                        <strong>Phone:</strong> {order.owner?.mobile}
                      </p>
                      <p className="text-sm">
                        <strong>Address:</strong> {order.shop?.address || "N/A"}
                      </p>
                    </div>

                    {/* Items Summary */}
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <p className="text-sm font-medium">
                        Items: {order.items?.length} products
                      </p>
                      <p className="text-sm text-gray-600">
                        Total: ₹{order.totalAmount?.toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <div className="p-4 border-t">
                    <button
                      onClick={() => acceptOrder(order._id)}
                      className="w-full bg-[#ff4d2d] text-white py-2 rounded-lg font-semibold hover:bg-[#e64528] transition"
                    >
                      Accept Delivery
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === "my" && (
          <div className="space-y-4">
            {myOrders.filter((o) => o.orderStatus !== "delivered").length ===
            0 ? (
              <div className="text-center py-10 bg-white rounded-xl">
                <p className="text-gray-500">No active orders</p>
              </div>
            ) : (
              myOrders
                .filter((o) => o.orderStatus !== "delivered")
                .map((order) => (
                  <div
                    key={order._id}
                    className="bg-white rounded-xl shadow-lg overflow-hidden"
                  >
                    <div className="p-4 border-b bg-green-50">
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-gray-500">
                          Order #{order._id.slice(-8)}
                        </span>
                        <span
                          className={`px-2 py-1 rounded-full text-xs ${
                            order.orderStatus === "accepted"
                              ? "bg-yellow-500 text-white"
                              : "bg-blue-500 text-white"
                          }`}
                        >
                          {order.orderStatus === "accepted"
                            ? "Pending Delivery"
                            : order.orderStatus}
                        </span>
                      </div>
                    </div>

                    <div className="p-4 space-y-3">
                      <div className="bg-blue-50 p-3 rounded-lg">
                        <h3 className="font-semibold text-blue-800 mb-2">
                          Customer
                        </h3>
                        <p>
                          <strong>Name:</strong> {order.user?.fullName}
                        </p>
                        <p>
                          <strong>Phone:</strong> {order.user?.mobile}
                        </p>
                        <p>
                          <strong>Address:</strong> {order.deliveryAddress}
                        </p>
                      </div>

                      <div className="bg-green-50 p-3 rounded-lg">
                        <h3 className="font-semibold text-green-800 mb-2">
                          Shop / Owner
                        </h3>
                        <p>
                          <strong>Shop:</strong> {order.shop?.name}
                        </p>
                        <p>
                          <strong>Owner:</strong> {order.owner?.fullName}
                        </p>
                        <p>
                          <strong>Phone:</strong> {order.owner?.mobile}
                        </p>
                      </div>
                    </div>

                    <div className="p-4 border-t">
                      <button
                        onClick={() => markDelivered(order._id)}
                        className="w-full bg-green-500 text-white py-2 rounded-lg font-semibold hover:bg-green-600 transition flex items-center justify-center gap-2"
                      >
                        <IoMdCheckmarkCircle size={20} />
                        Mark as Delivered (Earn ₹{order.deliveryCharge})
                      </button>
                    </div>
                  </div>
                ))
            )}
          </div>
        )}

        {/* History */}
        {activeTab === "history" && (
          <div className="space-y-4">
            {myOrders.filter((o) => o.orderStatus === "delivered").length ===
            0 ? (
              <div className="text-center py-10 bg-white rounded-xl">
                <p className="text-gray-500">No delivery history</p>
              </div>
            ) : (
              myOrders
                .filter((o) => o.orderStatus === "delivered")
                .map((order) => (
                  <div
                    key={order._id}
                    className="bg-white rounded-xl shadow-lg overflow-hidden"
                  >
                    <div className="p-4 border-b bg-gray-50">
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-gray-500">
                          Order #{order._id.slice(-8)}
                        </span>
                        <span className="text-sm text-green-600 font-medium">
                          Delivered ✓
                        </span>
                      </div>
                    </div>
                    <div className="p-4">
                      <p className="text-sm">
                        <strong>Delivered on:</strong>{" "}
                        {new Date(order.deliveredAt).toLocaleString()}
                      </p>
                      <p className="text-sm">
                        <strong>Earned:</strong> ₹{order.deliveryCharge}
                      </p>
                      <p className="text-sm text-gray-500">
                        Customer: {order.user?.fullName}
                      </p>
                    </div>
                  </div>
                ))
            )}
          </div>
        )}
      </div>

      {/* Wallet  */}
      {showWallet && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <h2 className="text-2xl font-bold mb-4">My Wallet</h2>
            <div className="bg-[#ff4d2d]/10 p-4 rounded-lg mb-4">
              <p className="text-sm text-gray-600">Available Balance</p>
              <p className="text-3xl font-bold text-[#ff4d2d]">
                ₹{wallet.walletBalance}
              </p>
            </div>
            <div className="space-y-2 mb-4">
              <p>
                <strong>Total Earnings:</strong> ₹{wallet.totalEarnings}
              </p>
              <p>
                <strong>Completed Deliveries:</strong>{" "}
                {wallet.completedDeliveries}
              </p>
              <p>
                <strong>Per Delivery:</strong> ₹40
              </p>
            </div>
            <div className="flex gap-2">
              <input
                type="number"
                placeholder="Withdraw Amount"
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(e.target.value)}
                className="flex-1 border rounded-lg p-2"
              />
              <button
                onClick={handleWithdraw}
                className="bg-green-500 text-white px-4 rounded-lg hover:bg-green-600"
              >
                Withdraw
              </button>
            </div>
            <button
              onClick={() => setShowWallet(false)}
              className="w-full mt-4 border border-gray-300 py-2 rounded-lg"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DeliveryBoyDashboard;
