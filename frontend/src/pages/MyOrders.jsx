import React, { useEffect, useState } from "react";
import { IoMdArrowBack } from "react-icons/io";
import {
  FaRupeeSign,
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaCreditCard,
  FaTruck,
  FaCheckCircle,
  FaTimesCircle,
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { serverUrl } from "../App";
import { useSelector } from "react-redux";

const MyOrders = () => {
  const navigate = useNavigate();
  const { userData } = useSelector((state) => state.user);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await axios.get(`${serverUrl}/api/order/my`, {
        withCredentials: true,
      });
      setOrders(res.data);
    } catch (error) {
      console.log("Error fetching orders:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "processing":
        return "bg-yellow-500";
      case "confirmed":
        return "bg-blue-500";
      case "shipped":
        return "bg-purple-500";
      case "delivered":
        return "bg-green-500";
      case "cancelled":
        return "bg-red-500";
      default:
        return "bg-gray-500";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "delivered":
        return <FaCheckCircle className="text-green-500" />;
      case "cancelled":
        return <FaTimesCircle className="text-red-500" />;
      default:
        return <FaTruck className="text-blue-500" />;
    }
  };

  const getPaymentMethodIcon = (method) => {
    switch (method) {
      case "wallet":
        return "💳 Wallet";
      case "card":
        return "💳 Card";
      case "paypal":
        return "💰 PayPal";
      case "cod":
        return "💵 Cash on Delivery";
      default:
        return method;
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const formatDateTime = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleCancelOrder = async (orderId) => {
    if (window.confirm("Are you sure you want to cancel this order?")) {
      try {
        await axios.put(
          `${serverUrl}/api/order/${orderId}/cancel`,
          {},
          {
            withCredentials: true,
          },
        );
        fetchOrders();
      } catch (error) {
        console.log("Error cancelling order:", error);
        alert("Failed to cancel order");
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f1ebe8] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-[#ff4d2d] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f1ebe8] pb-10">
      <div className="max-w-6xl mx-auto p-4 md:p-6">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => navigate("/")}
            className="p-2 hover:bg-white rounded-full transition"
          >
            <IoMdArrowBack size={28} className="text-[#ff4d2d]" />
          </button>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
            My Orders
          </h1>
          <span className="text-gray-500">({orders.length} orders)</span>
        </div>

        {orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 bg-white rounded-xl shadow">
            <div className="bg-gray-100 p-8 rounded-full mb-6">
              <FaTruck size={64} className="text-gray-400" />
            </div>
            <p className="text-gray-500 text-lg mb-4">No orders yet</p>
            <button
              onClick={() => navigate("/")}
              className="bg-[#ff4d2d] text-white px-6 py-3 rounded-lg hover:bg-[#e64528] transition"
            >
              Start Shopping
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order._id}
                className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition"
              >
                {/* Order Header */}
                <div className="bg-gray-50 p-4 border-b flex flex-wrap justify-between items-center gap-3">
                  <div>
                    <p className="text-sm text-gray-500">
                      Order #{order._id.slice(-8)}
                    </p>
                    <p className="text-xs text-gray-400">
                      Placed on {formatDateTime(order.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`px-3 py-1 rounded-full text-xs text-white ${getStatusColor(order.orderStatus)}`}
                    >
                      {order.orderStatus.toUpperCase()}
                    </span>
                    {order.orderStatus !== "delivered" &&
                      order.orderStatus !== "cancelled" && (
                        <button
                          onClick={() => handleCancelOrder(order._id)}
                          className="text-xs text-red-500 hover:text-red-700 transition"
                        >
                          Cancel Order
                        </button>
                      )}
                  </div>
                </div>

                {/* Order Items */}
                <div className="p-4 space-y-3">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex gap-3 items-center">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-16 h-16 object-cover rounded-lg"
                      />
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-800">
                          {item.name}
                        </h3>
                        <p className="text-sm text-gray-500">
                          {item.quantity} X Rs:{item.price.toLocaleString()}
                          {item.rentType !== "buy" && (
                            <span className="ml-2 text-xs text-blue-500">
                              (
                              {item.rentType === "rentPerDay"
                                ? "Daily Rent"
                                : item.rentType === "rentPerWeek"
                                  ? "Weekly Rent"
                                  : "Monthly Rent"}
                              )
                            </span>
                          )}
                        </p>
                      </div>
                      <p className="font-semibold text-gray-800">
                        Rs{(item.price * item.quantity).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Order Footer */}
                <div className="bg-gray-50 p-4 border-t flex flex-wrap justify-between items-center gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <FaMapMarkerAlt className="text-gray-400" />
                      <span>{order.deliveryAddress}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <FaCalendarAlt className="text-gray-400" />
                      <span>Delivery by {formatDate(order.deliveryDate)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <FaCreditCard className="text-gray-400" />
                      <span>{getPaymentMethodIcon(order.paymentMethod)}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-500">Total Amount</p>
                    <p className="text-xl font-bold text-[#ff4d2d]">
                      Rs: {order.totalAmount.toLocaleString()}
                    </p>
                    <button
                      onClick={() => {
                        setSelectedOrder(order);
                        setShowModal(true);
                      }}
                      className="text-xs text-blue-500 hover:text-blue-700 mt-1"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Order Details Modal */}
      {showModal && selectedOrder && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          onClick={() => setShowModal(false)}
        >
          <div
            className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white border-b p-4 flex justify-between items-center">
              <h2 className="text-xl font-bold">Order Details</h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                X
              </button>
            </div>

            <div className="p-6 space-y-4">
              {/* Order Information */}
              <div className="grid grid-cols-2 gap-4 pb-4 border-b">
                <div>
                  <p className="text-xs text-gray-500">Order ID</p>
                  <p className="font-medium">#{selectedOrder._id}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Order Date</p>
                  <p className="font-medium">
                    {formatDateTime(selectedOrder.createdAt)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Order Status</p>
                  <p
                    className={`font-medium ${getStatusColor(selectedOrder.orderStatus)} text-white inline-block px-2 py-0.5 rounded-full text-xs`}
                  >
                    {selectedOrder.orderStatus}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Payment Status</p>
                  <p className="font-medium text-green-600">
                    {selectedOrder.paymentStatus}
                  </p>
                </div>
              </div>

              {/* Delivery Information */}
              <div className="pb-4 border-b">
                <h3 className="font-semibold mb-2">Delivery Information</h3>
                <div className="flex items-start gap-2 text-gray-600">
                  <FaMapMarkerAlt className="mt-0.5" />
                  <span>{selectedOrder.deliveryAddress}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600 mt-1">
                  <FaCalendarAlt />
                  <span>
                    Expected Delivery: {formatDate(selectedOrder.deliveryDate)}
                  </span>
                </div>
              </div>

              <div className="pb-4 border-b">
                <h3 className="font-semibold mb-2">Items</h3>
                <div className="space-y-3">
                  {selectedOrder.items.map((item, idx) => (
                    <div key={idx} className="flex gap-3">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-16 h-16 object-cover rounded"
                      />
                      <div className="flex-1">
                        <p className="font-medium">{item.name}</p>
                        <p className="text-sm text-gray-500">
                          Quantity: {item.quantity}
                        </p>
                        <p className="text-sm text-gray-500">
                          {item.rentType !== "buy"
                            ? `Rent (${item.rentType})`
                            : "Purchase"}
                        </p>
                      </div>
                      <p className="font-semibold">
                        ₹{(item.price * item.quantity).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Price Summary */}
              <div>
                <h3 className="font-semibold mb-2">Price Summary</h3>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>₹{selectedOrder.subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Delivery Charge</span>
                    <span>
                      {selectedOrder.deliveryCharge === 0
                        ? "Free"
                        : `₹${selectedOrder.deliveryCharge}`}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Tax (GST)</span>
                    <span>₹{selectedOrder.tax.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t font-bold">
                    <span>Total</span>
                    <span className="text-[#ff4d2d]">
                      ₹{selectedOrder.totalAmount.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyOrders;
