// import React, { FormEvent, useEffect, useState } from "react";
// import { buildApiUrl } from "../../config/api";
// import HeaderHomeButton from "../../components/headerHomeButton/HeaderHomeButton";
// import "./BuddyTripStatus.styles.css";

// type BuddyTripParty = {
//   name: string;
//   email: string;
//   notes?: string | null;
//   extra?: string | null;
// };

// type BuddyTripResponse = {
//   id: number;
//   progress: string;
//   town?: string;
//   message?: string;
//   requester?: BuddyTripParty;
//   supplier?: BuddyTripParty;
// };

// const BUDDY_TRIP_ENDPOINT = "/api/BuddyTrip";

// const BuddyTripStatus: React.FC = () => {
//   const { id: routeId } = useParams<{ id?: string }>();

//   const [tripId, setTripId] = useState(routeId ?? "");
//   const [trip, setTrip] = useState<BuddyTripResponse | null>(null);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState<string | null>(null);

//   useEffect(() => {
//     if (routeId) {
//       loadTrip(routeId);
//     }
//   }, [routeId]);

//   const loadTrip = async (rawId: string) => {
//     const cleaned = rawId.trim();
//     if (!cleaned) {
//       setError("Enter a trip id");
//       setTrip(null);
//       return;
//     }

//     const numericId = Number(cleaned);
//     if (Number.isNaN(numericId)) {
//       setError("Trip id should be a number");
//       setTrip(null);
//       return;
//     }

//     try {
//       setLoading(true);
//       setError(null);

//       const response = await fetch(buildApiUrl(`${BUDDY_TRIP_ENDPOINT}/${numericId}`));
//       if (response.status === 404) {
//         setError("No buddy trip with that id");
//         setTrip(null);
//         return;
//       }

//       if (!response.ok) {
//         setError("Unable to load buddy trip");
//         setTrip(null);
//         return;
//       }

//       const data: BuddyTripResponse = await response.json();
//       setTrip(data);
//     } catch (err) {
//       console.error("Failed to get buddy trip", err);
//       setError("Something went wrong, please try again");
//       setTrip(null);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
//     event.preventDefault();
//     loadTrip(tripId);
//   };

//   const renderParty = (title: string, party?: BuddyTripParty) => {
//     if (!party) return null;

//     const extra =
//       party.extra && !Number.isNaN(new Date(party.extra).getTime())
//         ? new Date(party.extra).toLocaleString()
//         : party.extra ?? "";

//     return (
//       <div className="buddy-status__card">
//         <h3>{title.charAt(0).toUpperCase() + title.slice(1)}</h3>
//         <p><span className="buddy-status__label">Name:</span> {party.name}</p>
//         <p><span className="buddy-status__label">Email:</span> {party.email}</p>
//         {party.notes && <p><span className="buddy-status__label">Notes:</span> {party.notes}</p>}
//         {extra && <p><span className="buddy-status__label">Extra:</span> {extra}</p>}
//       </div>
//     );
//   };

//   return (
//     <div className="main-div">
//       <HeaderHomeButton />
//       <label style={{marginBottom:"2vh", width: "80%", textAlign: "center"}}>Do you want to check the status of your buddy/grocery trip?</label>
//       <label style={{marginBottom:"5vh", width: "80%", textAlign: "center"}}>
//         Enter the trip id from the email you received to check the status of your buddy trip!
//       </label>

//       <form className="buddy-status__controls" onSubmit={handleSubmit}>
//         <input
//           type="text"
//           placeholder="trip id"
//           value={tripId}
//           onChange={(event) => setTripId(event.target.value)}
//         />
//         <button type="submit" disabled={loading || tripId.trim().length === 0}>
//           {loading ? "Checking..." : "Check status"}
//         </button>
//       </form>

//       {error && <p className="buddy-status__error">{error}</p>}

//       {trip && !error && (
//         <div className="buddy-status__result">
//           <p><span className="buddy-status__label">Trip:</span> {trip.id}</p>
//           {trip.town && <p><span className="buddy-status__label">Town:</span> {trip.town}</p>}
//           <p><span className="buddy-status__label">Progress:</span> {trip.progress.toLowerCase()}</p>
//           {trip.message && <p>{trip.message}</p>}

//           {renderParty("receiver", trip.requester)}
//           {renderParty("buddy", trip.supplier)}
//         </div>
//       )}
//     </div>
//   );
// };

// export default BuddyTripStatus;
