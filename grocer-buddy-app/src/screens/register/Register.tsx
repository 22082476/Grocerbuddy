import React, { useState } from "react";
import HeaderHomeButton from "../../components/headerHomeButton/HeaderHomeButton";
import { createUser } from "../../services/userApi";
import "./Register.styles.css";

type UserRole = "Receiver" | "Supplier";

type RegisterForm = {
  firstName: string;
  lastName: string;
  email: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  province: string;
  postalCode: string;
  role: UserRole;
};

const initialForm: RegisterForm = {
  firstName: "",
  lastName: "",
  email: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  province: "",
  postalCode: "",
  role: "Receiver",
};

const Register: React.FC = () => {
  const [form, setForm] = useState<RegisterForm>(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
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
        AddressLine1: form.addressLine1.trim(),
        AddressLine2: form.addressLine2.trim() || null,
        City: form.city.trim(),
        Province: form.province.trim(),
        PostalCode: form.postalCode.trim(),
        Role: form.role,
      });
      setSuccess("Registered successfully.");
      setForm(initialForm);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="register-page">
      <HeaderHomeButton />
      <h1>Register</h1>
      <p>Create your GrocerBuddy profile to become a supplier or receiver.</p>
      <form className="register-form" onSubmit={handleSubmit}>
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
        <div className="register-form__field">
          <label>Role</label>
          <select
            name="role"
            value={form.role}
            onChange={handleChange}
            className="register-form__select"
          >
            <option value="Receiver">Receiver</option>
            <option value="Supplier">Supplier</option>
          </select>
        </div>
        <button type="submit" className="register-form__submit" disabled={submitting}>
          {submitting ? "Submitting..." : "Register"}
        </button>
      </form>
      <div className="register-status">
        {success && <span>{success}</span>}
        {error && <span className="register-error">{error}</span>}
      </div>
    </div>
  );
};

export default Register;
