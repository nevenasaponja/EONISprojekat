import { useEffect, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { getMe, updateMe, type UserDto, type UserUpdateDto } from "../services/userService";

export default function CustomerProfilePage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["me"],
    queryFn: getMe,
  });

  const [form, setForm] = useState<UserUpdateDto>({
    ime: "",
    prezime: "",
    email: "",
    newPassword: "",
    confirmNewPassword: "",
  });
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (data) {
      setForm({
        ime: data.ime,
        prezime: data.prezime,
        email: data.email,
        newPassword: "",
        confirmNewPassword: "",
      });
    }
  }, [data]);

  const save = useMutation({
    mutationFn: () => updateMe(form),
    onSuccess: (fresh: UserDto) => {
      setMsg("Profile has been updated.");
      setForm((f) => ({ ...f, newPassword: "", confirmNewPassword: "" }));
    },
    onError: (e: any) => {
      setMsg(e?.response?.data?.message || "Error updating profile.");
    },
  });

  function upd<K extends keyof UserUpdateDto>(k: K, v: UserUpdateDto[K]) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  return (
    <div className="stack-16">
      <div className="card profile-card"> {/* ⬅️ širi, centriran card */}
        <div className="card-header">
          <h2 className="fw-600">My profile</h2>
        </div>
        <div className="card-body">
          {isLoading && <div>Loading…</div>}
          {error && <div className="error">Loading error</div>}

          {data && (
            <form
              className="grid grid-2 gap-16 profile-form" // ⬅️ malo prostranije
              onSubmit={(e) => {
                e.preventDefault();
                save.mutate();
              }}
            >
              <div>
                <label className="label" htmlFor="ime">First name</label>
                <input
                  id="ime"
                  className="input"
                  value={form.ime}
                  onChange={(e) => upd("ime", e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="label" htmlFor="prezime">Last name</label>
                <input
                  id="prezime"
                  className="input"
                  value={form.prezime}
                  onChange={(e) => upd("prezime", e.target.value)}
                  required
                />
              </div>

              <div className="full">
                <label className="label" htmlFor="email">Email</label>
                <input
                  id="email"
                  type="email"
                  className="input"
                  value={form.email}
                  onChange={(e) => upd("email", e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="label" htmlFor="pwd1">New password (optional)</label>
                <input
                  id="pwd1"
                  type="password"
                  className="input"
                  value={form.newPassword || ""}
                  onChange={(e) => upd("newPassword", e.target.value)}
                  placeholder="Leave blank if you are not changing."
                />
              </div>

              <div>
                <label className="label" htmlFor="pwd2">Confirm new password</label>
                <input
                  id="pwd2"
                  type="password"
                  className="input"
                  value={form.confirmNewPassword || ""}
                  onChange={(e) => upd("confirmNewPassword", e.target.value)}
                  placeholder="Leave blank if you are not changing."
                />
              </div>

              <div className="full right row gap-8">
                <Link to="/customer" className="btn">
                  ⟵ Cancel
                </Link>
                <button className="btn primary" disabled={save.isPending}>
                  Save
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {msg && <div className="toast">{msg}</div>}
    </div>
  );
}
