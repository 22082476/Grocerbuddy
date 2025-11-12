import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import RequesterForm from '../userForms/requesterForm';
import SupplierForm from '../userForms/supplierForm';
import './Welcome.styles.css';
import img from '../../assets/images/grocerbuddy-bag.png';

type UserType = "requester" | "supplier";

const WelcomePage: React.FC = () => {
  const [userType, setUserType] = useState<UserType>("requester");
  const navigate = useNavigate();

  return (
    <div className='main-div'>
        <h1>Welcome to GrocerBuddy!</h1>
        <p style={{width:"80%", textAlign:"center"}}>Your personal grocery shopping assistant, how do you want to use our services?</p>
        <div className='usage-selection-div'>
            <button className='status-button' onClick={() => navigate('/requester')}>Request groceries</button>
            <button className='status-button' onClick={() => navigate('/supplier')}>Register a buddy trip</button>
            <button className='status-button' onClick={() => navigate('/buddy')}>Check buddy trip status</button>
        </div>
        <img className='welcome-img' src={img} alt="GrocerBuddy Bag"></img>
    </div>
  );
}

export default WelcomePage;
