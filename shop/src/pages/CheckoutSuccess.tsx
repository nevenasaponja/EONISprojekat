// src/pages/CheckoutSuccess.tsx
import { Link } from "react-router-dom";

export default function CheckoutSuccess() {
  return (
    <section className="centerWrap">
      <div className="card success-card">
        <div className="success-icon">✓</div>
        <h2 className="success-title">Successful payment!</h2>
        <p className="success-sub">Thank you for your purchase. The confirmation has been sent and the order has been registered.</p>

        <div className="row right">
          <Link to="/customer" className="btn">
            Back to home page
          </Link>
        </div>
      </div>
    </section>
  );
}
