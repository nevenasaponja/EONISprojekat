// // src/components/CheckoutDialog.tsx
// import { useEffect } from "react";
// import { loadStripe } from "@stripe/stripe-js";
// import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";

// const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY!);

// function Inner({ clientSecret, onClose }: { clientSecret: string; onClose: () => void }) {
//   const stripe = useStripe();
//   const elements = useElements();

//   async function pay(e: React.FormEvent) {
//     e.preventDefault();
//     if (!stripe || !elements) return;

//     const { error } = await stripe.confirmPayment({
//       elements,
//       confirmParams: {
//         return_url: window.location.origin + "/customer?paid=1" // opcionalno
//       },
//       redirect: "if_required"
//     });

//     if (error) {
//       alert(error.message);
//     } else {
//       // uspeh bez redirect-a (npr. kartice koje ne traže 3DS)
//       onClose();
//       alert("Plaćanje u toku… proveri rezultat nakon webhook-a (status = Paid).");
//     }
//   }

//   return (
//     <form onSubmit={pay} className="stack-16">
//       <PaymentElement />
//       <div className="row right gap-8">
//         <button type="button" className="btn" onClick={onClose}>Otkaži</button>
//         <button className="btn primary" disabled={!stripe}>Plati</button>
//       </div>
//     </form>
//   );
// }

// export default function CheckoutDialog({
//   clientSecret,
//   onClose
// }: {
//   clientSecret: string;
//   onClose: () => void;
// }) {
//   return (
//     <div className="modal" role="dialog" aria-modal="true">
//       <div className="modal-panel">
//         <div className="modal-head row space-between center-v">
//           <div className="fw-600">Plaćanje</div>
//           <button className="btn" onClick={onClose}>✕</button>
//         </div>
//         <div className="modal-body">
//           <Elements options={{ clientSecret }} stripe={stripePromise}>
//             <Inner clientSecret={clientSecret} onClose={onClose} />
//           </Elements>
//         </div>
//       </div>
//     </div>
//   );
// }
