'use client'; // required because we use a client hook

import React from 'react';
import { useRouter } from 'next/navigation';
import './HeaderHomeButton.styles.css';

const HeaderHomeButton: React.FC = () => {
    const router = useRouter();

    return (
        <div className='header-home-button-div'>
            <button
                className="home-button"
                type="button"
                onClick={() => router.push("/")}
            >
                ← Home
            </button>
            <h1 style={{ marginTop: "none" }}>
                GrocerBuddy
            </h1>
        </div>
    );
}

export default HeaderHomeButton;
