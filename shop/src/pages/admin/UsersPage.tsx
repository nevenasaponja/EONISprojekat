import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "../../lib/api";

type UserDto = {
  id: number;
  ime: string;
  prezime: string;
  email: string;
  uloga: string;
};

const USERS_ROUTE = "/api/Users";

export default function UsersPage() {
  const [search, setSearch] = useState("");

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-users"],
    queryFn: async () => (await api.get<UserDto[]>(USERS_ROUTE)).data,
  });

  const filtered = useMemo(() => {
    const list = data ?? [];
    const s = search.trim().toLowerCase();
    if (!s) return list;
    return list.filter(
      (u) =>
        u.ime.toLowerCase().includes(s) ||
        u.prezime.toLowerCase().includes(s) ||
        u.email.toLowerCase().includes(s) ||
        (u.uloga ?? "").toLowerCase().includes(s)
    );
  }, [data, search]);

  return (
    <div className="stack-16">
      <div className="card">
        <div className="card-header row space-between center-v">
          <h2 className="fw-600">Customers</h2>
          <div className="row gap-8">
            <input
              className="input"
              placeholder="Search (first name, last name, email, role)…"
              aria-label="User search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="card-body">
          {isLoading && <div>Loading…</div>}
          {error && (
            <div className="error">
              Greška pri učitavanju: {(error as any)?.message || "Unknown"}
            </div>
          )}

          <div className="scroll-x">
            <table className="table">
              <thead>
                <tr>
                  <th>First name</th>
                  <th>Last name</th>
                  <th>Email</th>
                  <th>Role</th>
                </tr>
              </thead>
              <tbody>
                {(filtered ?? []).map((u) => (
                  <tr key={u.id}>
                    <td>{u.ime}</td>
                    <td>{u.prezime}</td>
                    <td>{u.email}</td>
                    <td>
                      <span className={`badge ${u.uloga === "Admin" ? "badge-ok" : ""}`}>
                        {u.uloga}
                      </span>
                    </td>
                  </tr>
                ))}
                {!isLoading && (filtered?.length ?? 0) === 0 && (
                  <tr>
                    <td colSpan={4} className="muted text-center">
                     There are no users.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

        </div>
      </div>
    </div>
  );
}
