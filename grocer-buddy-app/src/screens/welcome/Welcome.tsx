import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import LanguageSwitcher from '../../components/languageSwitcher/LanguageSwitcher';
import img from '../../assets/images/grocerbuddy-bag.png';
import './Welcome.styles.css';

const WelcomePage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <div className='main-div'>
        <h1>{t("welcomeMessage")}</h1>
        <p style={{width:"80%", textAlign:"center"}}>{t("welcomeDescription")}</p>
        <div className='usage-selection-div'>
            <button className='status-button' onClick={() => navigate('/requester')}>Request groceries</button>
            <button className='status-button' onClick={() => navigate('/supplier')}>Register a buddy trip</button>
            <button className='status-button' onClick={() => navigate('/buddy')}>Check buddy trip status</button>
            <button className='status-button' onClick={() => navigate('/register')}>Create an account</button>
        </div>
        <img className='welcome-img' src={img} alt="GrocerBuddy Bag"></img>
        <LanguageSwitcher />
    </div>
  );
}

export default WelcomePage;
