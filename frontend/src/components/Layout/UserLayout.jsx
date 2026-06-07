import React from "react";
import Header from "../Common/Header";
import Footer from "../Common/Footer";
import Chatbox from "../Common/Chatbox";
import { Outlet } from "react-router-dom";

const UserLayout = () => {
  return (
    <>
      {/* Header */}
      <Header />
      {/* Main content */}
      <main>
        <Outlet />
      </main>
      {/* Nút chat hỗ trợ khách hàng */}
      <Chatbox />
      {/* Footer */}
      <Footer />
    </>
  );
};

export default UserLayout;
