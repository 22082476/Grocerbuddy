import React from 'react';
import { useNavigate } from 'react-router-dom';
import './HeaderHomeButton.styles.css';

const HeaderHomeButton: React.FC = () => {
    const navigate = useNavigate();

    return (
        <div className='header-home-button-div'>
            <button className="home-button" type="button" onClick={() => navigate("/")}>
                ← Home
            </button>
            <h1 style={{marginTop:"none"}}>
                GrocerBuddy
            </h1>
        </div>
    );
}

export default HeaderHomeButton;