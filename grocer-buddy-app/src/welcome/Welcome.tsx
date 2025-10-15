import React, { useState } from 'react';
import './Welcome.styles.css';


const WelcomePage: React.FC = () => {
  const [name, setName] = useState<string>('');
  
  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setName(event.target.value);
  }

  return (
    <div className='main-div'>
        <h1>Welcome to Grocer Buddy!</h1>
        <p>Your personal grocery shopping assistant.</p>
        <input 
            type="text" 
            placeholder="Enter your name"
            value={name}
            onChange={handleInputChange}
        />
        {name && <h2>Hello, {name}!</h2>}
        {!name && <p>Please enter your name to continue.</p>}
        <button className='welcome-button'>
            Knop
        </button>
    </div>

  );



}
export default WelcomePage;