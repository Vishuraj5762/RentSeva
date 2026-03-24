import React from "react";
import { useSelector } from "react-redux";
import UserDashboard from "../components/UserDashboard";
import OwnerDashboard from "../components/OwnerDashboard";
import WorkerDashboard from "../components/WorkerDashboard";
import DeliveryBoyDashboard from "../components/DeliveryBoyDashboard";

const Home = () => {
  const { userData } = useSelector((state) => state.user);

  return (
    <div className="w-full min-h-screen pt-[90px] flex flex-col items-center bg-[#fff9f6]">
      {userData?.role === "user" && <UserDashboard />}
      {userData?.role === "owner" && <OwnerDashboard />}
      {userData?.role === "deliveryBoy" && <DeliveryBoyDashboard />}
      {userData?.role === "worker" && <WorkerDashboard />}
    </div>
  );
};

export default Home;
