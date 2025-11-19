import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShoppingBag, HeartHandshake } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import HeaderHomeButton from "../../components/headerHomeButton/HeaderHomeButton";
import "./Register.styles.css";

const RegisterLanding: React.FC = () => {
  const navigate = useNavigate();
  const [pendingRole, setPendingRole] = useState<"receiver" | "supplier" | null>(null);
  const [transitioning, setTransitioning] = useState(false);

  const startTransition = (role: "receiver" | "supplier") => {
    if (transitioning) return;
    setPendingRole(role);
    setTransitioning(true);
  };

  useEffect(() => {
    if (!transitioning || !pendingRole) return;
    const timeout = setTimeout(() => navigate(`/register/${pendingRole}`), 450);
    return () => clearTimeout(timeout);
  }, [pendingRole, transitioning, navigate]);

  return (
    <div className="register-choice">
      <HeaderHomeButton />
      <span className="register-choice__brand">Grocerbuddy</span>
      <h1 className="register-choice__headline">How do you want to help today?</h1>
      <p className="register-choice__intro">Select your role below to get started.</p>
      <div className="register-choice__options">
        <motion.article
          className="register-choice__card"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
          whileHover={{ y: -2 }}
        >
          <div className="register-choice__icon" aria-hidden="true">
            <ShoppingBag size={44} strokeWidth={1.8} />
          </div>
          <h2>Get Groceries</h2>
          <span className="register-choice__label">Receiver</span>
          <ul>
            <li>Use GrocerBuddy to request the groceries you need.</li>
            <li>Pair with nearby suppliers who can deliver to you.</li>
          </ul>
          <motion.button whileTap={{ scale: 0.96 }} onClick={() => startTransition("receiver")}>
            Continue as receiver
          </motion.button>
        </motion.article>
        <motion.article
          className="register-choice__card"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
          whileHover={{ y: -2 }}
        >
          <div className="register-choice__icon" aria-hidden="true">
            <HeartHandshake size={44} strokeWidth={1.8} />
          </div>
          <h2>Become a Supplier</h2>
          <span className="register-choice__label">Supplier</span>
          <ul>
            <li>Help neighbors by sharing your planned supermarket trips.</li>
            <li>Receive organized requests and deliver where it matters.</li>
          </ul>
          <motion.button whileTap={{ scale: 0.96 }} onClick={() => startTransition("supplier")}>
            Continue as supplier
          </motion.button>
        </motion.article>
      </div>
      <p className="register-choice__login">
        Already have an account? <Link to="/">Log in</Link>
      </p>
      <Link to="/" className="register-choice__back">
        Back to homepage
      </Link>
      <AnimatePresence>
        {transitioning && (
          <motion.div
            className="register-choice__transition"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default RegisterLanding;
