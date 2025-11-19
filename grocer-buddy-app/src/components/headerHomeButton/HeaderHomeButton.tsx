import React from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import "./HeaderHomeButton.styles.css";

const HeaderHomeButton: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="header-home-button">
      <button type="button" onClick={() => navigate("/")}>
        <ArrowLeft size={18} />
        <span>Back home</span>
      </button>
    </div>
  );
};

export default HeaderHomeButton;
