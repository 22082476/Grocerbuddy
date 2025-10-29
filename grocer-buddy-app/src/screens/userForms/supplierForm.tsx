import React, { useState, useEffect } from "react";
import { useGrocerBuddyContext } from "../../contexts/GrocerBuddyContext/GrocerBuddyContext";
import { SupplierFormData } from "../../contexts/GrocerBuddyContext/GrocerBuddyInterfaces";
import "./formStyling.styles.css";

const SupplierForm: React.FC = () => {
    const { allTowns, supplierFormData, updateSupplierFormData, submitSupplierForm } = useGrocerBuddyContext();

    const [formSubmitted, setFormSubmitted] = useState(false);
    const [isEmailValid, setIsEmailValid] = useState(false);

    const submitForm = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const success = await submitSupplierForm();
            if (success) {
                setFormSubmitted(true);
            }
        } catch (error) {
            console.error("Error submitting form:", error);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        const currentData = supplierFormData as SupplierFormData;
        updateSupplierFormData({
            ...currentData,
            [name]: value
        });
    };

    const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        const currentData = supplierFormData as SupplierFormData;

        // Make sure only dates that haven't passed can be selected
        const selectedDate = new Date(value);
        const today = new Date();
        today.setHours(0, 0, 0, 0); // Set to midnight for accurate comparison
        if (selectedDate >= today) {
            updateSupplierFormData({
                ...currentData,
                [name]: selectedDate
            });
        } else {
            alert("Please select a valid date that is today or in the future.");
        }
    };

    const handleTownChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const townId = parseInt(e.target.value);
        const newTown = allTowns.find(town => town.id === townId);
        const currentData = supplierFormData as SupplierFormData;
        
        if (newTown) {
            updateSupplierFormData({
                ...currentData,
                selectedTown: newTown
            });
        }
    };

    useEffect(() => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (supplierFormData?.email) {
            setIsEmailValid(emailRegex.test(supplierFormData.email));
        } else {
            setIsEmailValid(false);
        }
    }, [supplierFormData]);

    return (
        <div className="main-form-div">
            <h1 style={{marginTop:"-1vh"}}>Supplier Form</h1>
            {!formSubmitted && 
                <form onSubmit={submitForm}>
                    <label className="standard-form-label">
                        Name:
                        <input
                            type="text"
                            value={supplierFormData?.name || ""}
                            onChange={handleChange}
                            name="name"
                            required
                        />
                    </label>
                    <br />
                    <label className="standard-form-label">
                        Email:
                        <input
                            type="email"
                            value={supplierFormData?.email || ""}
                            onChange={handleChange}
                            name="email"
                            required
                            style={{ borderColor: isEmailValid ? 'initial' : 'red' }}
                        />
                    </label>
                    <br />
                    <label className="standard-form-label">
                        Town:
                        <select
                            value={supplierFormData?.selectedTown.id || ""}
                            onChange={handleTownChange}
                            name="selectedTown"
                            required
                        >
                            {allTowns.map((town) => (
                                <option key={town.id} value={town.id}>
                                    {town.name}
                                </option>
                            ))}
                        </select>
                    </label>
                    <br />
                    <label className="standard-form-label">
                        Supermarket:
                        <input
                            type="text"
                            value={supplierFormData?.supermarket || ""}
                            onChange={handleChange}
                            name="supermarket"
                            required
                        />
                    </label>
                    <br />
                    <label className="standard-form-label">
                        Shopping Date:
                        <input
                            type="date"
                            value={supplierFormData?.shoppingDate ? supplierFormData.shoppingDate.toISOString().split('T')[0] : ""}
                            onChange={handleDateChange}
                            name="shoppingDate"
                            required
                        />
                    </label>
                    <br />
                    <button type="submit">Submit</button>
                </form>
            }
            {formSubmitted && <p>Form submitted successfully!</p>}
        </div>
    );
}

export default SupplierForm;