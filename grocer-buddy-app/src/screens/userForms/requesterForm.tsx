import React, { useEffect, useState } from "react";
import { useGrocerBuddyContext } from "../../contexts/GrocerBuddyContext/GrocerBuddyContext";
import { RequesterFormData } from "../../contexts/GrocerBuddyContext/GrocerBuddyInterfaces";
import "./formStyling.styles.css";

const RequesterForm: React.FC = () => {
    const { allTowns, requesterFormData, updateRequesterFormData, submitRequesterForm } = useGrocerBuddyContext();
    const [formSubmitted, setFormSubmitted] = useState(false);
    const [isEmailValid, setIsEmailValid] = useState(false);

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

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        const currentData = requesterFormData as RequesterFormData;
        updateRequesterFormData({
            ...currentData,
            [name]: value
        });
    };

    const handleChangeTextArea = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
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

    useEffect(() => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (requesterFormData?.email) {
            setIsEmailValid(emailRegex.test(requesterFormData.email));
        } else {
            setIsEmailValid(false);
        }
    }, [requesterFormData]);

    return (
        <div className="main-form-div">
            <h1>Requester Form</h1>
            {!formSubmitted && 
                <form onSubmit={submitForm}>
                    <label className="standard-form-label">
                        Name:
                        <input
                            type="text"
                            value={requesterFormData?.name || ""}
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
                            value={requesterFormData?.email || ""}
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
                    <label className="standard-form-label">
                        Shopping Requests:
                        <textarea
                            value={requesterFormData?.shoppingRequests || ""}
                            onChange={handleChangeTextArea}
                            name="shoppingRequests"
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

export default RequesterForm;