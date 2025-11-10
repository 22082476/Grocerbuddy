import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import WelcomePage from "./screens/welcome/Welcome";
import BuddyTripStatus from "./screens/buddyStatus/BuddyTripStatus";
import RequesterForm from "./screens/userForms/requesterForm";
import SupplierForm from "./screens/userForms/supplierForm";
import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<WelcomePage />} />
        <Route path="/requester" element={<RequesterForm />} />
        <Route path="/supplier" element={<SupplierForm />} />
        <Route path="/buddy" element={<BuddyTripStatus />} />
        <Route path="/buddy/:id" element={<BuddyTripStatus />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
