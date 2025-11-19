'use client';

import { useState } from "react";
import { useGrocerBuddyContext } from "../../../src/contexts/GrocerBuddyContext/GrocerBuddyContext";
import { RequesterFormData } from "../../../src/contexts/GrocerBuddyContext/GrocerBuddyInterfaces";
import HeaderHomeButton from "../../../src/components/headerHomeButton/HeaderHomeButton";
import styles from '../form.module.css';


const RequesterForm: React.FC = () => {
    const { allTowns, requesterFormData, updateRequesterFormData, submitRequesterForm } = useGrocerBuddyContext();
    const [formSubmitted, setFormSubmitted] = useState(false);

    const submitForm = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const success = await submitRequesterForm();
            if (success) {
                setFormSubmitted(true);
            }
        } catch (error) {
            console.error("Error submitting form:", error);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        const currentData = requesterFormData as RequesterFormData;

        updateRequesterFormData({
            ...currentData,
            [name]: value
        });
    };

    const handleTownChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const townId = parseInt(e.target.value);
        const newTown = allTowns.find(town => town.id === townId);
        const currentData = requesterFormData as RequesterFormData;
        
        if (newTown) {
            updateRequesterFormData({
                ...currentData,
                selectedTown: newTown
            });
        }
    };

    return (
        <div className={styles.main_div}>
            <HeaderHomeButton />
            <div className={styles.main_form_div}>
                <label style={{marginBottom:"2vh"}}>In need of groceries?</label>
                <label style={{marginBottom: "5vh", width: "80%", textAlign: "center"}}>Enter your contact information and the groceries you want, we'll get you in contact with a Buddy from your area!</label>
                {!formSubmitted && 
                    <form className={styles.form_styling} onSubmit={submitForm}>
                        <label className={styles.standard_form_label}>
                            Name
                            <input
                                className={styles.rounded_input_field}
                                type="text"
                                value={requesterFormData?.name || ""}
                                onChange={handleChange}
                                name="name"
                                placeholder="Bart de Vries"
                                autoComplete="name"
                                required
                            />
                        </label>
                        <br />
                        <label className={styles.standard_form_label}>
                            Email
                            <input
                                className={styles.rounded_input_field}
                                type="email"
                                value={requesterFormData?.email || ""}
                                onChange={handleChange}
                                name="email"
                                placeholder="bartdevries@outlook.com"
                                required
                            />
                        </label>
                        <br />
                        <label className={styles.standard_form_label}>
                            Town
                            <select
                                className={styles.rounded_select_field}
                                value={requesterFormData?.selectedTown.id || ""}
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
                        <label className={styles.standard_form_label}>
                            Shopping Requests
                            <textarea
                                className={styles.rounded_text_area}
                                value={requesterFormData?.shoppingRequests || ""}
                                onChange={handleChange}
                                name="shoppingRequests"
                                placeholder="tomatoes 1kg, milk 2L, bread whole wheat..."
                                required
                            />
                        </label>
                        <br />
                        <button className={styles.form_submit_button} type="submit">Submit</button>
                    </form>
                }
                {formSubmitted && <p>Form submitted successfully!</p>}
            </div>
        </div>
    );
}

export default RequesterForm;