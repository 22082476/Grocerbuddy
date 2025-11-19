// import React, { useState } from "react";
// import { useGrocerBuddyContext } from "../../contexts/GrocerBuddyContext/GrocerBuddyContext";
// import { SupplierFormData } from "../../contexts/GrocerBuddyContext/GrocerBuddyInterfaces";
// import HeaderHomeButton from "../../components/headerHomeButton/HeaderHomeButton";
// import "./formStyling.styles.css";

// const SupplierForm: React.FC = () => {
//     const { allTowns, supplierFormData, updateSupplierFormData, submitSupplierForm } = useGrocerBuddyContext();
//     const [formSubmitted, setFormSubmitted] = useState(false);

//     const submitForm = async (e: React.FormEvent) => {
//         e.preventDefault();
//         try {
//             const success = await submitSupplierForm();
//             if (success) {
//                 setFormSubmitted(true);
//             }
//         } catch (error) {
//             console.error("Error submitting form:", error);
//         }
//     };

//     const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//         const { name, value } = e.target;
//         const currentData = supplierFormData as SupplierFormData;
//         updateSupplierFormData({
//             ...currentData,
//             [name]: value
//         });
//     };

//     const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//         const { name, value } = e.target;
//         const currentData = supplierFormData as SupplierFormData;

//         const selectedDate = new Date(value);
//         const today = new Date();
//         today.setHours(0, 0, 0, 0);
        
//         if (selectedDate >= today) {
//             updateSupplierFormData({
//                 ...currentData,
//                 [name]: selectedDate
//             });
//         } else {
//             alert("Please select a valid date that is today or in the future.");
//         }
//     };

//     const handleTownChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
//         const townId = parseInt(e.target.value);
//         const newTown = allTowns.find(town => town.id === townId);
//         const currentData = supplierFormData as SupplierFormData;
        
//         if (newTown) {
//             updateSupplierFormData({
//                 ...currentData,
//                 selectedTown: newTown
//             });
//         }
//     };

//     return (
//         <div className="main-div">
//             {/* <HomeButton /> */}
//             <HeaderHomeButton />
//             <div className="main-form-div">
//                 {/* <h1>GrocerBuddy</h1> */}
//                 <label style={{marginBottom:"2vh"}}>Going to the supermarket?</label>
//                 <label style={{marginBottom: "5vh", width: "80%", textAlign: "center"}}>Register your trip to receive supermarket requests from people in your town!</label>
//                 {!formSubmitted && 
//                     <form className="form-styling" onSubmit={submitForm}>
//                         <label className="standard-form-label">
//                             Name
//                             <input
//                                 className="rounded-input-field"
//                                 type="text"
//                                 value={supplierFormData?.name || ""}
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
//                                 value={supplierFormData?.email || ""}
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
//                                 value={supplierFormData?.selectedTown.id || ""}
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
//                             Supermarket
//                             <input
//                                 className="rounded-input-field"
//                                 type="text"
//                                 value={supplierFormData?.supermarket || ""}
//                                 onChange={handleChange}
//                                 name="supermarket"
//                                 placeholder="Albert Heijn"
//                                 required
//                             />
//                         </label>
//                         <br />
//                         <label className="standard-form-label">
//                             Shopping Date
//                             <input
//                                 className="rounded-input-field"
//                                 type="date"
//                                 value={supplierFormData?.shoppingDate ? supplierFormData.shoppingDate.toISOString().split('T')[0] : ""}
//                                 onChange={handleDateChange}
//                                 name="shoppingDate"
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

// export default SupplierForm;