import React, { useState, useEffect } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import SignUp from "./pages/SignUp";
import SignIn from "./pages/SignIn";
import ForgotPassword from "./pages/ForgotPassword";
import useGetCurrentUser from "./hooks/useGetCurrentUser";
import { useSelector } from "react-redux";
import Home from "./pages/Home";
import useGetCity from "./hooks/useGetCity";
import useGetMyShop from "./hooks/useGetMyShop";
import CreateEditShop from "./pages/CreateEditShop";
import AddItem from "./pages/AddItem";
import EditItem from "./pages/EditItem";
import useGetShopByCity from "./hooks/userGetShopByCity";
import useGetItemByCity from "./hooks/useGetItemByCity";
import CartPage from "./pages/CartPage";
import WorkDashboard from "./components/WorkDashboard";
import WorkerDashboard from "./components/WorkerDashboard";
import MyOrders from "./pages/MyOrders";
import DeliveryBoyDashboard from "./pages/DeliveryBoyDashboard";
import CreateDeliveryProfile from "./pages/CreateDeliveryProfile";
import OwnerDashboard from "./components/OwnerDashboard";

export const serverUrl = import.meta.env.VITE_API_URL;

const App = () => {
  const [isLoading, setIsLoading] = useState(true);
  const { userData } = useSelector((state) => state.user);
  const { myShopData } = useSelector((state) => state.owner);
  const { loading: shopLoading } = useGetMyShop();

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, [userData]);

  useGetCurrentUser();
  useGetCity();
  useGetShopByCity();
  useGetItemByCity();

  const isShopDataReady = userData?.role !== "owner" || !shopLoading;

  if (isLoading || !isShopDataReady) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-[#ff4d2d] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }
  const HomeRedirect = () => {
    if (!userData) return <Navigate to="/signin" />;

    switch (userData.role) {
      case "deliveryBoy":
        return <Navigate to="/delivery-dashboard" />;
      case "worker":
        return <Navigate to="/worker-dashboard" />;
      case "owner":
        return <Navigate to="/owner-dashboard" />;
      default:
        return <Home />;
    }
  };

  return (
    <Routes>
      <Route
        path="/signup"
        element={!userData ? <SignUp /> : <Navigate to={"/"} />}
      />
      <Route
        path="/signin"
        element={!userData ? <SignIn /> : <Navigate to={"/"} />}
      />
      <Route
        path="/forgot-password"
        element={!userData ? <ForgotPassword /> : <Navigate to={"/"} />}
      />
      <Route path="/" element={<HomeRedirect />} />
      <Route
        path="/create-edit-shop"
        element={
          userData?.role === "owner" ? (
            <CreateEditShop />
          ) : (
            <Navigate to={"/"} />
          )
        }
      />
      <Route
        path="/add-item"
        element={
          userData?.role === "owner" && myShopData ? (
            <AddItem />
          ) : (
            <Navigate to={"/"} />
          )
        }
      />
      <Route
        path="/edit-item/:itemId"
        element={
          userData?.role === "owner" && myShopData ? (
            <EditItem />
          ) : (
            <Navigate to={"/"} />
          )
        }
      />
      <Route
        path="/cart"
        element={
          userData?.role === "user" ? <CartPage /> : <Navigate to={"/"} />
        }
      />

      <Route
        path="/work"
        element={
          userData?.role === "user" ? <WorkDashboard /> : <Navigate to="/" />
        }
      />
      <Route
        path="/worker-dashboard"
        element={
          userData?.role === "worker" ? (
            <WorkerDashboard />
          ) : (
            <Navigate to="/" />
          )
        }
      />
      <Route
        path="/owner-dashboard"
        element={
          userData?.role === "owner" ? <OwnerDashboard /> : <Navigate to="/" />
        }
      />

      <Route
        path="/my-orders"
        element={
          userData?.role === "user" ? <MyOrders /> : <Navigate to={"/"} />
        }
      />
      <Route
        path="/delivery-dashboard"
        element={
          userData?.role === "deliveryBoy" ? (
            <DeliveryBoyDashboard />
          ) : (
            <Navigate to={"/"} />
          )
        }
      />
      <Route
        path="/create-delivery-profile"
        element={
          userData?.role === "deliveryBoy" ? (
            <CreateDeliveryProfile />
          ) : (
            <Navigate to={"/"} />
          )
        }
      />
    </Routes>
  );
};

export default App;
