import React, { useState } from "react";
import { IoMdArrowBack } from "react-icons/io";
import {
  FaWallet,
  FaCreditCard,
  FaPaypal,
  FaShoppingBag,
} from "react-icons/fa";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { serverUrl } from "../App";
import CartItemCard from "../components/CartItemCard";

const CartPage = () => {
  const navigate = useNavigate();
  const { cartItems } = useSelector((state) => state.user);
  const [selectedPayment, setSelectedPayment] = useState("wallet");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [showCheckout, setShowCheckout] = useState(false);
  const [processing, setProcessing] = useState(false);

  const calculateTotal = () => {
    return cartItems.reduce((total, item) => {
      let price = item.sellPrice;
      if (item.rentType === "rentPerDay") price = item.rentPricePerDay;
      else if (item.rentType === "rentPerWeek") price = item.rentPricePerWeek;
      else if (item.rentType === "rentPerMonth") price = item.rentPricePerMonth;
      return total + price * item.quantity;
    }, 0);
  };

  const totalAmount = calculateTotal();
  const deliveryCharge = totalAmount > 500 ? 0 : 40;
  const tax = totalAmount * 0.05;
  const grandTotal = totalAmount + deliveryCharge + tax;

  const paymentMethods = [
    { id: "wallet", name: "Wallet", icon: <FaWallet />, available: true },
    {
      id: "card",
      name: "Credit/Debit Card",
      icon: <FaCreditCard />,
      available: true,
    },
    { id: "paypal", name: "PayPal", icon: <FaPaypal />, available: true },
    {
      id: "cod",
      name: "Cash on Delivery",
      icon: <FaShoppingBag />,
      available: true,
    },
  ];

  const handlePlaceOrder = async () => {
    if (!deliveryAddress) {
      alert("Please enter delivery address");
      return;
    }
    if (!deliveryDate) {
      alert("Please select delivery date");
      return;
    }

    setProcessing(true);

    const orderItems = cartItems.map((item) => ({
      id: item.id,
      name: item.name,
      image: item.image,
      quantity: item.quantity,
      price:
        item.rentType === "buy"
          ? item.sellPrice
          : item.rentType === "rentPerDay"
            ? item.rentPricePerDay
            : item.rentType === "rentPerWeek"
              ? item.rentPricePerWeek
              : item.rentPricePerMonth,
      rentType: item.rentType,
    }));

    const orderData = {
      items: orderItems,
      subtotal: totalAmount,
      deliveryCharge: deliveryCharge,
      tax: tax,
      totalAmount: grandTotal,
      deliveryAddress: deliveryAddress,
      deliveryDate: deliveryDate,
      paymentMethod: selectedPayment,
    };

    try {
      const response = await axios.post(
        `${serverUrl}/api/order/create`,
        orderData,
        {
          withCredentials: true,
        },
      );

      alert(
        `Order placed successfully!\nOrder ID: ${response.data._id}\nTotal: ₹${grandTotal.toLocaleString()}`,
      );

      navigate("/my-orders");
    } catch (error) {
      alert(
        error.response?.data?.message ||
          "Failed to place order. Please try again.",
      );
    } finally {
      setProcessing(false);
      setShowCheckout(false);
    }
  };

  const getMinDate = () => {
    const date = new Date();
    date.setDate(date.getDate() + 1);
    return date.toISOString().split("T")[0];
  };

  const getMaxDate = () => {
    const date = new Date();
    date.setDate(date.getDate() + 30);
    return date.toISOString().split("T")[0];
  };

  return (
    <div className="min-h-screen bg-[#f1ebe8]">
      <div className="max-w-7xl mx-auto p-4 md:p-6">
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => navigate("/")}
            className="p-2 hover:bg-white rounded-full transition"
          >
            <IoMdArrowBack size={28} className="text-[#ff4d2d]" />
          </button>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
            Your Cart
          </h1>
          <span className="text-gray-500">
            ({cartItems?.length || 0} items)
          </span>
        </div>

        {cartItems?.length === 0 ? (
          // Empty Cart
          <div className="flex flex-col items-center justify-center py-16">
            <div className="bg-white p-8 rounded-full shadow-lg mb-6">
              <FaShoppingBag size={64} className="text-gray-400" />
            </div>
            <p className="text-gray-500 text-lg mb-4">Your cart is empty</p>
            <button
              onClick={() => navigate("/")}
              className="bg-[#ff4d2d] text-white px-6 py-3 rounded-lg hover:bg-[#e64528] transition"
            >
              Continue Shopping
            </button>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Cart Items */}
            <div className="flex-1 space-y-4">
              {cartItems?.map((item, index) => (
                <CartItemCard data={item} key={index} />
              ))}
            </div>

            {/* Checkout Section */}
            <div className="lg:w-96">
              <div className="bg-white rounded-xl shadow-lg p-6 sticky top-20">
                <h2 className="text-xl font-bold text-gray-800 mb-4">
                  Order Summary
                </h2>

                {/* Items Total */}
                <div className="space-y-2 border-b pb-4">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>
                    <span>₹ {totalAmount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Delivery Charge</span>
                    <span>
                      {deliveryCharge === 0 ? "Free" : `₹ ${deliveryCharge}`}
                    </span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Tax (GST)</span>
                    <span>₹ {tax.toLocaleString()}</span>
                  </div>
                </div>

                {/* Grand Total */}
                <div className="flex justify-between items-center py-4 border-b">
                  <span className="text-lg font-bold text-gray-800">
                    Grand Total
                  </span>
                  <span className="text-2xl font-bold text-[#ff4d2d]">
                    ₹ {grandTotal.toLocaleString()}
                  </span>
                </div>

                {/* Delivery Address */}
                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Delivery Address
                  </label>
                  <textarea
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="Enter your full address"
                    rows="3"
                    className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-[#ff4d2d]"
                  />
                </div>

                {/* Delivery Date */}
                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Preferred Delivery Date
                  </label>
                  <input
                    type="date"
                    value={deliveryDate}
                    onChange={(e) => setDeliveryDate(e.target.value)}
                    min={getMinDate()}
                    max={getMaxDate()}
                    className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-[#ff4d2d]"
                  />
                </div>

                {/* Payment Methods */}
                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Payment Method
                  </label>
                  <div className="max-h-48 overflow-y-auto space-y-2 pr-2">
                    {paymentMethods.map((method) => (
                      <label
                        key={method.id}
                        className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition ${
                          selectedPayment === method.id
                            ? "border-[#ff4d2d] bg-[#ff4d2d]/5"
                            : "hover:border-gray-300"
                        }`}
                      >
                        <input
                          type="radio"
                          name="payment"
                          value={method.id}
                          checked={selectedPayment === method.id}
                          onChange={(e) => setSelectedPayment(e.target.value)}
                          className="text-[#ff4d2d]"
                        />
                        <span className="text-gray-600">{method.icon}</span>
                        <span className="text-gray-700">{method.name}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Coupon Section */}
                <div className="mt-4">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Apply Coupon Code"
                      className="flex-1 border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-[#ff4d2d]"
                    />
                    <button className="bg-gray-100 text-gray-600 px-4 rounded-lg hover:bg-gray-200 transition">
                      Apply
                    </button>
                  </div>
                </div>
                <button
                  onClick={() => setShowCheckout(true)}
                  className="w-full mt-6 bg-[#ff4d2d] text-white py-3 rounded-lg font-semibold hover:bg-[#e64528] transition transform hover:scale-[1.02]"
                >
                  Proceed to Pay • Rs: {grandTotal.toLocaleString()}
                </button>

                <p className="text-xs text-gray-400 text-center mt-4">
                  Secure payment gateway. Your information is safe.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Checkout Confirmation  */}
      {showCheckout && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <h3 className="text-xl font-bold mb-4">Confirm Order</h3>
            <div className="space-y-2 mb-4">
              <p>
                <span className="font-semibold">Total:</span> ₹{" "}
                {grandTotal.toLocaleString()}
              </p>
              <p>
                <span className="font-semibold">Payment:</span>{" "}
                {paymentMethods.find((p) => p.id === selectedPayment)?.name}
              </p>
              <p>
                <span className="font-semibold">Delivery:</span> {deliveryDate}
              </p>
              <p>
                <span className="font-semibold">Address:</span>{" "}
                {deliveryAddress}
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowCheckout(false)}
                disabled={processing}
                className="flex-1 border border-gray-300 py-2 rounded-lg hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handlePlaceOrder}
                disabled={processing}
                className="flex-1 bg-[#ff4d2d] text-white py-2 rounded-lg hover:bg-[#e64528] disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {processing ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Processing...</span>
                  </>
                ) : (
                  "Confirm & Pay"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartPage;
