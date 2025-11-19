// 'use client';

// import React from 'react';
// import { useTranslation } from 'react-i18next';
// import { useRouter } from 'next/navigation';
// import LanguageSwitcher from '@/src/components/languageSwitcher/LanguageSwitcher';
// import img from '@/src/assets/images/grocerbuddy-bag.png';
// import './Welcome.styles.css';

// const WelcomePage: React.FC = () => {
//   const { t } = useTranslation();
//   const router = useRouter();

//   return (
//     <div className='main-div'>
//       <h1>{t("welcomeMessage")}</h1>
//       <p style={{ width: "80%", textAlign: "center" }}>{t("welcomeDescription")}</p>
//       <div className='usage-selection-div'>
//         <button className='status-button' onClick={() => router.push('/requester')}>
//           Request groceries
//         </button>
//         <button className='status-button' onClick={() => router.push('/supplier')}>
//           Register a buddy trip
//         </button>
//         <button className='status-button' onClick={() => router.push('/buddy')}>
//           Check buddy trip status
//         </button>
//       </div>
//       <img className='welcome-img' src={img} alt="GrocerBuddy Bag" />
//       <LanguageSwitcher />
//     </div>
//   );
// };

// export default WelcomePage;
