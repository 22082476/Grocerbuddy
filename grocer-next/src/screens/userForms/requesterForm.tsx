// import React, { useState } from "react";
// import { useGrocerBuddyContext } from "../../contexts/GrocerBuddyContext/GrocerBuddyContext";
// import { RequesterFormData } from "../../contexts/GrocerBuddyContext/GrocerBuddyInterfaces";
// import HeaderHomeButton from "../../components/headerHomeButton/HeaderHomeButton";
// import "./formStyling.styles.css";

// const RequesterForm: React.FC = () => {
//     const { allTowns, requesterFormData, updateRequesterFormData, submitRequesterForm } = useGrocerBuddyContext();
//     const [formSubmitted, setFormSubmitted] = useState(false);

//     const submitForm = async (e: React.FormEvent) => {
//         e.preventDefault();
//         try {
//             const success = await submitRequesterForm();
//             if (success) {
//                 setFormSubmitted(true);
//             }
//         } catch (error) {
//             console.error("Error submitting form:", error);
//         }
//     };

//     const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
//         const { name, value } = e.target;
//         const currentData = requesterFormData as RequesterFormData;

//         updateRequesterFormData({
//             ...currentData,
//             [name]: value
//         });
//     };

//     const handleTownChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
//         const townId = parseInt(e.target.value);
//         const newTown = allTowns.find(town => town.id === townId);
//         const currentData = requesterFormData as RequesterFormData;
        
//         if (newTown) {
//             updateRequesterFormData({
//                 ...currentData,
//                 selectedTown: newTown
//             });
//         }
//     };

//     return (
//         <div className="main-div">
//             <HeaderHomeButton />
//             <div className="main-form-div">
//                 <label style={{marginBottom:"2vh"}}>In need of groceries?</label>
//                 <label style={{marginBottom: "5vh", width: "80%", textAlign: "center"}}>Enter your contact information and the groceries you want, we'll get you in contact with a Buddy from your area!</label>
//                 {!formSubmitted && 
//                     <form className="form-styling" onSubmit={submitForm}>
//                         <label className="standard-form-label">
//                             Name
//                             <input
//                                 className="rounded-input-field"
//                                 type="text"
//                                 value={requesterFormData?.name || ""}
//                                 onChange={handleChange}
//                                 name="name"
//                                 placeholder="Bart de Vries"
//                                 required
//                             />
//                         </label>
//                         <br />
//                         <label className="standard-form-label">
//                             Email
//                             <input
//                                 className="rounded-input-field"
//                                 type="email"
//                                 value={requesterFormData?.email || ""}
//                                 onChange={handleChange}
//                                 name="email"
//                                 placeholder="bartdevries@outlook.com"
//                                 required
//                             />
//                         </label>
//                         <br />
//                         <label className="standard-form-label">
//                             Town
//                             <select
//                                 className="rounded-select-field"
//                                 value={requesterFormData?.selectedTown.id || ""}
//                                 onChange={handleTownChange}
//                                 name="selectedTown"
//                                 required
//                             >
//                                 {allTowns.map((town) => (
//                                     <option key={town.id} value={town.id}>
//                                         {town.name}
//                                     </option>
//                                 ))}
//                             </select>
//                         </label>
//                         <br />
//                         <label className="standard-form-label">
//                             Shopping Requests
//                             <textarea
//                                 className="rounded-text-area"
//                                 value={requesterFormData?.shoppingRequests || ""}
//                                 onChange={handleChange}
//                                 name="shoppingRequests"
//                                 placeholder="tomatoes 1kg, milk 2L, bread whole wheat..."
//                                 required
//                             />
//                         </label>
//                         <br />
//                         <button className="form-submit-button" type="submit">Submit</button>
//                     </form>
//                 }
//                 {formSubmitted && <p>Form submitted successfully!</p>}
//             </div>
//         </div>
//     );
// }

// export default RequesterForm;