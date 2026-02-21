// src/pages/CheckoutPage.tsx
import { useEffect, useRef, useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import type { StripeElementsOptions } from "@stripe/stripe-js";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { checkoutOrder } from "../services/orderService";

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY!);

export default function CheckoutPage() {
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [amount, setAmount] = useState<number | null>(null);
  const calledRef = useRef(false); //  guard

  useEffect(() => {
    if (calledRef.current) return;      // spriječi drugi run u StrictMode-u
    calledRef.current = true;

    checkoutOrder()
      .then((res) => {
        setClientSecret(res.clientSecret);
        setAmount(res.amountInCents / 100);
      })
      .catch((err) =>
        alert(err?.response?.data?.message || "Error initializing payment.")
      );
  }, []);

  if (!clientSecret) return <div>Loading checkout…</div>;

  const options: StripeElementsOptions = {
    clientSecret,
    appearance: { theme: "stripe" },
  };

  return (
    <Elements stripe={stripePromise} options={options}>
      <CheckoutForm amount={amount} />
    </Elements>
  );
}

function CheckoutForm({ amount }: { amount: number | null }) {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!stripe || !elements) return;

    setLoading(true);
    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: window.location.origin + "/checkout-success" },
    });
    setLoading(false);

    setMsg(error ? error.message || "An error occurred." : "Payment in progress...");
  }

  return (
    <div className="card">
      <div className="card-header">
        <h2>Payment</h2>
        {amount && <p>Amount: {amount.toFixed(2)} €</p>}
      </div>
      <form onSubmit={handleSubmit} className="card-body stack-16">
        <PaymentElement />
        <button className="btn primary" disabled={!stripe || loading}>
          {loading ? "Processing…" : "Pay"}
        </button>
      </form>
    </div>
  );
}
