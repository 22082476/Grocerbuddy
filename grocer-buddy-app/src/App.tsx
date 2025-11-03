import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import WelcomePage from "./screens/welcome/Welcome";
import BuddyTripStatus from "./screens/buddyStatus/BuddyTripStatus";
import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<WelcomePage />} />
        <Route path="/buddy" element={<BuddyTripStatus />} />
        <Route path="/buddy/:id" element={<BuddyTripStatus />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
