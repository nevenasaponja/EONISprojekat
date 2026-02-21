// src/pages/AdminTransactionsPage.tsx
import { useQuery } from "@tanstack/react-query";
import { getAllOrders, type OrderOutDto, type OrderItemOutDto } from "../services/orderService";
import { makeAbsolute } from "../lib/api";

export default function AdminTransactionsPage() {
  const { data, isLoading, error } = useQuery<OrderOutDto[]>({
    queryKey: ["orders-admin"],     // koristimo isti fetch; bez backend promjena
    queryFn: getAllOrders,
  });

  if (isLoading) return <div>Loading…</div>;
  if (error) return <div>Error loading transactions.</div>;

  const tx = (data ?? []).filter(o => o.status === "Paid" || o.status === "Shipped");
  if (tx.length === 0) return <div>No transactions.</div>;

  return (
    <div className="stack-16">
      <h2 className="fw-600">Transactions (paid orders)</h2>

      {tx.map((o) => (
        <div key={o.id} className="card">
          <div className="card-header row space-between center-v">
            <div>
              <strong>#{o.id}</strong> — {new Date(o.datumKreiranja).toLocaleString()}
            </div>
            <div className="fw-600">{o.ukupnaCena.toFixed(2)} €</div>
          </div>

          <div className="card-body">
            <div className="scroll-x">
              <table className="table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Amount</th>
                    <th>Price/piece</th>
                    <th>Photo</th>
                  </tr>
                </thead>
                <tbody>
                  {o.stavke.map((s: OrderItemOutDto) => (
                    <tr key={`${o.id}-${s.productId}`}>
                      <td>{s.naziv}</td>
                      <td>{s.kolicina}</td>
                      <td>{s.cenaPoKomadu.toFixed(2)} €</td>
                      <td>
                        {s.slikaUrl ? (
                          <img
                            src={makeAbsolute(s.slikaUrl)}
                            alt={`Slika ${s.naziv}`}
                            className="img-thumb"
                          />
                        ) : (
                          <span className="muted">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
