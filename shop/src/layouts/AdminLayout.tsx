import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { getRoleFromToken } from "../utils/auth";

export default function AdminLayout() {
  const navigate = useNavigate();
  const role = getRoleFromToken(localStorage.getItem("token"));

  if (role !== "Admin") {
    // zaštita ako je neko direktno pogodio /admin
    navigate("/login", { replace: true });
    return null;
  }

  return (
    <div className="stack-16">
      <div className="tabs row gap-8">
        <NavLink to="/admin/products" className="tab">Products</NavLink>
        <NavLink to="/admin/users" className="tab">Customers</NavLink>
        <NavLink to="/admin/orders" className="tab">Orders</NavLink>
        <NavLink to="/admin/transactions" className="tab">Transactions</NavLink>
        <NavLink to="/admin/profile" className="tab">Profile</NavLink>
       
      </div>

      <div className="card">
        <Outlet />
      </div>
    </div>
  );
}
