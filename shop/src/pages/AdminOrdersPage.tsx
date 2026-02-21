import { useQuery, useMutation } from "@tanstack/react-query";
import {
  getAllOrders,
  updateOrderStatus,
  type OrderOutDto,
  type OrderItemOutDto,
} from "../services/orderService";
import { makeAbsolute } from "../lib/api";

export default function AdminOrdersPage() {
  // ⬇️ TIPIRAJ useQuery da data bude OrderOutDto[]
  const {
    data,
    isLoading,
    error,
    refetch,
  } = useQuery<OrderOutDto[]>({
    queryKey: ["orders-admin"],
    queryFn: getAllOrders,
  });

  const mutation = useMutation({
    mutationFn: (args: { id: number; value: string }) =>
      updateOrderStatus(args.id, args.value),
    onSuccess: () => refetch(),
  });

  if (isLoading) return <div>Loading…</div>;
  if (error) return <div>Error loading orders.</div>;
  if (!data || data.length === 0) return <div>No orders.</div>;

  return (
    <div className="stack-16">
      <h2 className="fw-600">Orders</h2>

      {data.map((o: OrderOutDto) => (
        <div key={o.id} className="card">
          <div className="card-header row space-between center-v">
            <div>
              <strong>#{o.id}</strong> — {o.status} —{" "}
              {new Date(o.datumKreiranja).toLocaleString()}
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

            <div className="row gap-8">
              <button
                className="btn"
                onClick={() => mutation.mutate({ id: o.id, value: "Shipped" })}
              >
                Mark as sent
              </button>
              <button
                className="btn danger"
                onClick={() => mutation.mutate({ id: o.id, value: "Canceled" })}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
