import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import HeaderHomeButton from "../../components/headerHomeButton/HeaderHomeButton";
import { createUser } from "../../services/userApi";
import "./Register.styles.css";

type UserRole = "Receiver" | "Supplier";

type RegisterForm = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  province: string;
  postalCode: string;
};

const buildInitialForm = (): RegisterForm => ({
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  province: "",
  postalCode: "",
});

const Register: React.FC = () => {
  const { role: roleParam } = useParams<{ role?: string }>();
  const selectedRole = useMemo<UserRole>(() => {
    if (roleParam?.toLowerCase() === "supplier") return "Supplier";
    return "Receiver";
  }, [roleParam]);

  const [form, setForm] = useState<RegisterForm>(() => buildInitialForm());
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const isReceiver = selectedRole === "Receiver";

  useEffect(() => {
    setForm(buildInitialForm());
    setSuccess(null);
    setError(null);
    setAcceptedTerms(false);
  }, [selectedRole]);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setSuccess(null);
    setError(null);

    try {
      await createUser({
        FirstName: form.firstName.trim(),
        LastName: form.lastName.trim(),
        Email: form.email.trim(),
        Password: form.password,
        Role: selectedRole,
        AddressLine1: isReceiver ? form.addressLine1.trim() : null,
        AddressLine2: isReceiver ? (form.addressLine2.trim() || null) : null,
        City: isReceiver ? form.city.trim() : null,
        Province: isReceiver ? form.province.trim() : null,
        PostalCode: isReceiver ? form.postalCode.trim() : null,
      });
      setSuccess("Registered successfully.");
      setForm(buildInitialForm());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleTermsChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setAcceptedTerms(event.target.checked);
  };

  return (
    <motion.div
      className="register-page"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <HeaderHomeButton />
      <h1>Register</h1>
      <p>Create your GrocerBuddy profile to become a supplier or receiver.</p>
      <form className="register-form" onSubmit={handleSubmit}>
        <div className="register-form__role register-form__full">
          <span>Registering as {selectedRole.toLowerCase()}.</span>
          <Link to="/register">Pick a different role</Link>
        </div>
        <div className="register-form__field">
          <label>First name</label>
          <input
            name="firstName"
            value={form.firstName}
            onChange={handleChange}
            className="register-form__input"
            required
          />
        </div>
        <div className="register-form__field">
          <label>Last name</label>
          <input
            name="lastName"
            value={form.lastName}
            onChange={handleChange}
            className="register-form__input"
            required
          />
        </div>
        <div className="register-form__field register-form__full">
          <label>Email</label>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            className="register-form__input"
            required
          />
        </div>
        <div className="register-form__field register-form__full">
          <label>Password</label>
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            className="register-form__input"
            required
          />
        </div>
        {isReceiver && (
          <>
            <div className="register-form__field register-form__full">
              <label>Address line 1</label>
              <input
                name="addressLine1"
                value={form.addressLine1}
                onChange={handleChange}
                className="register-form__input"
                required
              />
            </div>
            <div className="register-form__field register-form__full">
              <label>Address line 2</label>
              <input
                name="addressLine2"
                value={form.addressLine2}
                onChange={handleChange}
                className="register-form__input"
                placeholder="Optional"
              />
            </div>
            <div className="register-form__field">
              <label>City</label>
              <input
                name="city"
                value={form.city}
                onChange={handleChange}
                className="register-form__input"
                required
              />
            </div>
            <div className="register-form__field">
              <label>Province</label>
              <input
                name="province"
                value={form.province}
                onChange={handleChange}
                className="register-form__input"
                required
              />
            </div>
            <div className="register-form__field">
              <label>Postal code</label>
              <input
                name="postalCode"
                value={form.postalCode}
                onChange={handleChange}
                className="register-form__input"
                required
              />
            </div>
          </>
        )}
        <div className="register-form__checkbox register-form__full">
          <label>
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={handleTermsChange}
              required
            />
            <span>
              I agree to the{" "}
              <a href="/legal/terms-of-use.html" target="_blank" rel="noreferrer">
                Terms of Use
              </a>{" "}
              and{" "}
              <a href="/legal/privacy-policy.html" target="_blank" rel="noreferrer">
                Privacy Policy
              </a>
              .
            </span>
          </label>
        </div>
        <button type="submit" className="register-form__submit" disabled={submitting || !acceptedTerms}>
          {submitting ? "Submitting..." : "Register"}
        </button>
      </form>
      <div className="register-status">
        {success && <span>{success}</span>}
        {error && <span className="register-error">{error}</span>}
      </div>
    </motion.div>
  );
};

export default Register;
