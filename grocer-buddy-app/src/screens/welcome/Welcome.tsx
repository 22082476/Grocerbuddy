import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import RequesterForm from '../userForms/requesterForm';
import SupplierForm from '../userForms/supplierForm';
import './Welcome.styles.css';

type UserType = "requester" | "supplier";

const WelcomePage: React.FC = () => {
  const [userType, setUserType] = useState<UserType>("requester");
  const navigate = useNavigate();

  return (
    <div className='main-div'>
        <h1>Welcome to Grocer Buddy!</h1>
        <p>Your personal grocery shopping assistant, how do you want to use our services?</p>
        <button className='status-button' onClick={() => navigate('/buddy')}>
          Check buddy trip status
        </button>
        <select value={userType} onChange={(e) => setUserType(e.target.value as UserType)}>
            <option value="requester">Requester</option>
            <option value="supplier">Supplier</option>
        </select>
        <div className='form-div' style={{marginTop:"2vh"}}>
            {userType === "requester" ? <RequesterForm /> : <SupplierForm />}
        </div>
    </div>
  );
}

export default WelcomePage;
