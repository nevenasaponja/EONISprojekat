// src/pages/CustomerPage.tsx
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import api, { makeAbsolute } from "../lib/api";
import {
  addToCart,
  getCart,
  removeFromCart,
  updateQty,
  type CartDto,
} from "../services/cartService";

type Product = {
  id: number;
  naziv: string;
  opis?: string;
  cena: number;
  kolicinaNaStanju: number;
  slikaUrl?: string | null;
};

const PRODUCTS_ROUTE = "/api/Products";

export default function CustomerPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();

  const [search, setSearch] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);

  // proizvodi
  const {
    data: products,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["products-public"],
    queryFn: async () => (await api.get<Product[]>(PRODUCTS_ROUTE)).data,
  });

  // korpa sa servera
  const { data: cart } = useQuery<CartDto>({
    queryKey: ["cart"],
    queryFn: getCart,
  });

  // mutacije
  const addM = useMutation({
    mutationFn: ({ productId, qty }: { productId: number; qty: number }) =>
      addToCart(productId, qty),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["cart"] }),
  });

  const updM = useMutation({
    mutationFn: ({ productId, qty }: { productId: number; qty: number }) =>
      updateQty(productId, qty),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["cart"] }),
  });

  const remM = useMutation({
    mutationFn: (productId: number) => removeFromCart(productId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["cart"] }),
  });

  // filtrirani proizvodi
  const filtered = useMemo(() => {
    const list = products ?? [];
    const s = search.trim().toLowerCase();
    if (!s) return list;
    return list.filter(
      (p) =>
        p.naziv.toLowerCase().includes(s) ||
        (p.opis ?? "").toLowerCase().includes(s)
    );
  }, [products, search]);

  const itemsCount = (cart?.stavke ?? []).reduce((n, i) => n + i.kolicina, 0);
  const total = cart?.ukupno ?? 0;

  return (
    <div className="stack-16">
      {/* Top tools */}
      <div className="card">
        <div className="card-header row space-between center-v">
          <div className="row gap-8">
            <input
              className="input"
              placeholder="Product search…"
              aria-label="Pretraga proizvoda"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button className="btn primary" onClick={() => setDrawerOpen(true)}>
              Cart ({itemsCount}) — {total.toFixed(2)} €
          </button>
        </div>
      </div>

      {/* Listing – 3 u redu */}
      <div className="catalog grid-3 gap-16">
        {isLoading && <div className="card">Loading…</div>}
        {error && (
          <div className="card error">
            Loading error: {(error as any)?.message || "Nepoznata"}
          </div>
        )}
        {!isLoading && filtered.length === 0 && (
          <div className="card muted">There are no products for this query...</div>
        )}

        {filtered.map((p) => (
          <ProductCard
            key={p.id}
            p={p}
            onAdd={(qty) => addM.mutate({ productId: p.id, qty })}
          />
        ))}
      </div>

      {/* Drawer: korpa sa servera */}
      {drawerOpen && (
        <div className="drawer" role="dialog" aria-modal="true">
          <div className="drawer-panel">
            <div className="drawer-head row space-between center-v">
              <div className="fw-600">My cart</div>
              <button className="btn" onClick={() => setDrawerOpen(false)}>
                ✕
              </button>
            </div>

            <div className="drawer-body">
              {!cart || cart.stavke.length === 0 ? (
                <div className="muted">The basket is empty.</div>
              ) : (
                <div className="stack-16">
                  {cart.stavke.map((i) => (
                    <div key={i.proizvodId} className="cart-line">
                      <div className="row gap-8">
                        {i.slikaUrl ? (
                          <img
                            src={makeAbsolute(i.slikaUrl)}
                            alt={i.naziv}
                            className="thumb"
                          />
                        ) : (
                          <div className="thumb thumb-placeholder">—</div>
                        )}
                        <div>
                          <div className="fw-600">{i.naziv}</div>
                          <div className="muted">
                            {i.cenaPoKomadu.toFixed(2)} €
                          </div>
                        </div>
                      </div>

                      <div className="row gap-8 right">
                        <input
                          className="input qty-input"
                          type="number"
                          min={1}
                          max={i.maxNaStanju || undefined}
                          value={i.kolicina}
                          onChange={(e) =>
                            updM.mutate({
                              productId: i.proizvodId,
                              qty: Math.max(1, Number(e.target.value || 1)),
                            })
                          }
                          aria-label="Quantity"
                        />
                        <button
                          className="btn danger"
                          onClick={() => remM.mutate(i.proizvodId)}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="drawer-foot row space-between center-v">
              <div className="fw-600">Total: {total.toFixed(2)} €</div>
              <button
                className="btn primary"
                disabled={!cart || cart.stavke.length === 0}
                onClick={() => navigate("/checkout")}
              >
                Order
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ProductCard({
  p,
  onAdd,
}: {
  p: Product;
  onAdd: (qty: number) => void;
}) {
  const [qty, setQty] = useState(1);
  const max = Math.max(0, p.kolicinaNaStanju || 0);
  const canBuy = max > 0;

  return (
    <article className="card product-card">
      <a
        href={p.slikaUrl ? makeAbsolute(p.slikaUrl) : undefined}
        target="_blank"
        rel="noreferrer"
        className="product-media"
      >
        {p.slikaUrl ? (
          <img className="product-img" src={makeAbsolute(p.slikaUrl)} alt={p.naziv} />
        ) : (
          <div className="product-img placeholder">Bez slike</div>
        )}
      </a>

      <div className="product-body">
        <h3 className="product-title">{p.naziv}</h3>
        {p.opis && <p className="muted product-desc">{p.opis}</p>}
      </div>

      <div className="product-foot row gap-8 center-v space-between">
        <div className="price-wrap">
          <strong>{(Number(p.cena) || 0).toFixed(2)} €</strong>
          <span className={`badge ${canBuy ? "" : "badge-out"}`}>
            {canBuy ? `In stock: ${max}` : "Out of stock"}
          </span>
        </div>

        <div className="row gap-8">
          <input
            className="input qty-input"
            type="number"
            min={1}
            max={max}
            value={qty}
            onChange={(e) =>
              setQty(Math.max(1, Math.min(Number(e.target.value || 1), max)))
            }
            aria-label="Količina"
            disabled={!canBuy}
          />
          <button
            className="btn primary"
            disabled={!canBuy}
            onClick={() => onAdd(qty)}
            aria-label={`Dodaj ${p.naziv} u korpu`}
          >
            Add to cart
          </button>
        </div>
      </div>
    </article>
  );
}
