import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "../../lib/api";

type Product = {
  id: number;
  naziv: string;
  opis: string;
  cena: number;
  kolicinaNaStanju: number;
  slikaUrl?: string; // u bazi čuvamo relativni path, npr. "/uploads/abc.jpeg"
};

const PRODUCTS_ROUTE = "/api/Products";
const UPLOAD_ROUTE = "/api/Files";

// === Helper: relativni -> apsolutni URL =====================================
const API_BASE =
  (import.meta as any).env?.VITE_API_BASE_URL || window.location.origin;

function makeAbsolute(url?: string | null) {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  return url.startsWith("/") ? `${API_BASE}${url}` : `${API_BASE}/${url}`;
}
// ============================================================================

export default function ProductsPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Product | null>(null);
  const [open, setOpen] = useState(false);

  const { data, isLoading, error } = useQuery({
    queryKey: ["products"],
    queryFn: async () => (await api.get<Product[]>(PRODUCTS_ROUTE)).data,
  });

  const filtered = useMemo(() => {
    if (!data) return [];
    const s = search.trim().toLowerCase();
    if (!s) return data;
    return data.filter(
      (p) =>
        p.naziv.toLowerCase().includes(s) ||
        (p.opis ?? "").toLowerCase().includes(s)
    );
  }, [data, search]);

  const save = useMutation({
    mutationFn: async (
      p: Omit<Product, "id"> & Partial<Pick<Product, "id">>
    ) => {
      if (p.id) {
        const { id, ...body } = p;
        await api.put(`${PRODUCTS_ROUTE}/${id}`, body);
      } else {
        await api.post(PRODUCTS_ROUTE, p);
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["products"] }),
  });

  const removeM = useMutation({
    mutationFn: async (id: number) => api.delete(`${PRODUCTS_ROUTE}/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["products"] }),
  });

  function onEdit(p?: Product) {
    setEditing(
      p ?? {
        id: 0,
        naziv: "",
        opis: "",
        cena: 0,
        kolicinaNaStanju: 0,
        slikaUrl: "",
      }
    );
    setOpen(true);
  }

  return (
    <div className="stack-16">
      <div className="card">
        <div className="card-header row gap-8 center-v space-between">
          <h1 className="fw-600">Products</h1>
          <div className="row gap-8">
            <input
              className="input"
              placeholder="Search…"
              aria-label="Product search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button
              className="btn primary"
              onClick={() => onEdit()}
              aria-label="Add new product"
            >
              + New product
            </button>
          </div>
        </div>

        <div className="card-body">
          {isLoading && <div>Loading…</div>}
          {error && (
            <div className="error">
              Loading error: {(error as any)?.message || "Nepoznata greška"}
            </div>
          )}

          <div className="scroll-x">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Price</th>
                  <th>Amount</th>
                  <th>Photo</th>
                  <th className="text-right">Akcije</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div className="fw-500">{p.naziv}</div>
                      <div className="muted">{p.opis}</div>
                    </td>
                    <td>
                      {typeof p.cena === "number" ? p.cena.toFixed(2) : p.cena} €
                    </td>
                    <td>{p.kolicinaNaStanju}</td>
                    <td>
                      {p.slikaUrl ? (
                        <a href={makeAbsolute(p.slikaUrl)} target="_blank" rel="noreferrer">
                          <img
                            src={makeAbsolute(p.slikaUrl)}
                            alt={`Slika ${p.naziv}`}
                            className="thumb"
                          />
                        </a>
                      ) : (
                        <span className="muted">—</span>
                      )}
                    </td>
                    <td className="text-right">
                      <div className="row gap-8 right">
                        <button
                          className="btn"
                          onClick={() => onEdit(p)}
                          aria-label={`Izmeni ${p.naziv}`}
                        >
                          Edit
                        </button>
                        <button
                          className="btn danger"
                          onClick={() => {
                            if (confirm(`Delete "${p.naziv}"?`)) removeM.mutate(p.id);
                          }}
                          aria-label={`Delete ${p.naziv}`}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!isLoading && filtered.length === 0 && (
                  <tr>
                    <td colSpan={5} className="muted text-center">
                      No results.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {open && editing && (
        <ProductDialog
          initial={editing}
          onClose={() => {
            setOpen(false);
            setEditing(null);
          }}
          onSave={(payload) => save.mutate(payload)}
          saving={save.isPending}
        />
      )}
    </div>
  );
}

function ProductDialog({
  initial,
  onClose,
  onSave,
  saving,
}: {
  initial: Product;
  onClose: () => void;
  onSave: (p: Omit<Product, "id"> & Partial<Pick<Product, "id">>) => void;
  saving: boolean;
}) {
  const [form, setForm] = useState(initial);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => setForm(initial), [initial]);

  const upd = <K extends keyof Product>(k: K, v: Product[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  async function handleFile(file: File) {
    if (!file.type.startsWith("image/")) {
      alert("Please select an image (JPG/PNG/WebP…).");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert("The maximum file size is 5 MB.");
      return;
    }

    const fd = new FormData();
    fd.append("file", file);

    try {
      setUploading(true);
      const res = await api.post<{ url?: string; path?: string }>(UPLOAD_ROUTE, fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      // Preferiramo RELATIVNI path da čuvamo u bazi
      const relativePath = res.data?.path ?? res.data?.url ?? "";
      if (!relativePath) throw new Error("The server did not return the image path.");

      upd("slikaUrl", relativePath as any);
    } catch (e: any) {
      console.error(e);
      alert(e?.response?.data?.message || e?.message || "Error when uploading an image.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label="Prozor za proizvod">
      <div className="modal-panel">
        <div className="modal-head">
          <div className="fw-600">
            {form.id ? "Edit product" : "New product"}
          </div>
          <button className="btn" onClick={onClose} aria-label="Zatvori">
            ✕
          </button>
        </div>

        <div className="modal-body">
          <div className="modal-grid">
            <div className="full">
              <label className="label" htmlFor="naziv">Name</label>
              <input
                id="naziv"
                className="input"
                value={form.naziv}
                onChange={(e) => upd("naziv", e.target.value)}
              />
            </div>

            <div className="full">
              <label className="label" htmlFor="opis">Description</label>
              <textarea
                id="opis"
                className="input"
                rows={3}
                value={form.opis ?? ""}
                onChange={(e) => upd("opis", e.target.value as any)}
              />
            </div>

            <div>
              <label className="label" htmlFor="cena">Price (€)</label>
              <input
                id="cena"
                className="input"
                type="number"
                step="0.01"
                value={form.cena}
                onChange={(e) => upd("cena", Number(e.target.value))}
              />
            </div>

            <div>
              <label className="label" htmlFor="kolicina">Amount</label>
              <input
                id="kolicina"
                className="input"
                type="number"
                value={form.kolicinaNaStanju}
                onChange={(e) => upd("kolicinaNaStanju", Number(e.target.value))}
              />
            </div>

            {/* Slika (URL + upload + preview) */}
            <div className="full">
              <label className="label" htmlFor="slika">Image</label>

              <div className="row gap-8 file-row">
                <input
                  id="slika"
                  className="input file-url"
                  placeholder="Photo URL (optional)"
                  value={form.slikaUrl ?? ""}
                  onChange={(e) => upd("slikaUrl", e.target.value)}
                />

                <label htmlFor="file-upload" className="btn" aria-label="Otpremi sliku">
                  {uploading ? "Sending…" : "Upload image…"}
                </label>
                <input
                  id="file-upload"
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="visually-hidden"
                  aria-label="Select an image to upload."
                  title="Select an image to upload."
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleFile(f);
                    e.currentTarget.value = ""; // reset
                  }}
                  disabled={uploading}
                />
              </div>

              {form.slikaUrl ? (
                <div className="img-preview-wrap">
                  <a href={makeAbsolute(form.slikaUrl)} target="_blank" rel="noreferrer">
                    <img
                      src={makeAbsolute(form.slikaUrl)}
                      alt="Preview"
                      className="img-preview"
                    />
                  </a>
                </div>
              ) : null}
            </div>
          </div>
        </div>

        <div className="modal-foot">
          <button className="btn" onClick={onClose}>Cancel</button>
          <button
            className="btn primary"
            disabled={saving}
            onClick={() => {
              const { id, ...rest } = form;
              onSave(id ? { id, ...rest } : rest);
              onClose();
            }}
          >
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}
