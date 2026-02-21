// src/App.tsx
import { Routes, Route, Link, Navigate, useLocation } from "react-router-dom";
import RegisterPage from "./pages/RegisterPage";
import LoginPage from "./pages/LoginPage";
import CustomerPage from "./pages/CustomerPage";
import RequireRole from "./routes/RequireRole";
import RedirectIfAuthed from "./routes/RedirectIfAuthed";
import AdminLayout from "./layouts/AdminLayout";
import ProductsPage from "./pages/admin/ProductsPage";
import CustomerProfilePage from "./pages/CustomerProfilePage";
import AdminProfilePage from "./pages/admin/AdminProfilPage";
import UsersPage from "./pages/admin/UsersPage";
import CheckoutPage from "./pages/CheckoutPage";
import AdminOrdersPage from "./pages/AdminOrdersPage";
import TransactionsPage from "./pages/AdminTransactionsPage";
import CheckoutSuccess from "./pages/CheckoutSuccess";
import "./styles/app.css";



import "./styles/app.css";
import { getRoleFromToken } from "./utils/auth";

function useRole() {
  const t = localStorage.getItem("token");
  return getRoleFromToken(t);
}

export default function App() {
  const loc = useLocation();
  const isLogin = loc.pathname === "/login";
  const isRegister = loc.pathname === "/register";

  const role = useRole();
  const isAuthed = !!role;

  return (
    <div className="shell">
      <div className="bgPattern" aria-hidden="true" />

      <header className="topbar">
        <div className="brand">
        <span className="logo">🎲</span>
        <span className="brandText">BoardGames Shop</span>
        </div>

        <nav className="nav">
          {!isAuthed ? (
            <>
              <Link className={`navLink ${isLogin ? "isActive" : ""}`} to="/login">
                Login
              </Link>
              <Link
  className={`navLink navRegister ${isRegister ? "isActive" : ""}`}
  to="/register"
>
  Register
</Link>


            </>
          ) : role === "Admin" ? (
            <>
              <Link className="navLink" to="/admin">Admin</Link>
              <button
                className="navLink"
                onClick={() => {
                  localStorage.removeItem("token");
                  window.location.href = "/login";
                }}
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link className="navLink" to="/customer/profile">Profile</Link>
              <button
                className="navLink"
                onClick={() => {
                  localStorage.removeItem("token");
                  window.location.href = "/login";
                }}
              >
                Sign out
              </button>
            </>
          )}
        </nav>
      </header>

      <main className="centerWrap">
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* AUTH */}
          <Route
            path="/login"
            element={
              <RedirectIfAuthed>
                <LoginPage />
              </RedirectIfAuthed>
            }
          />
          <Route
            path="/register"
            element={
              <RedirectIfAuthed>
                <RegisterPage />
              </RedirectIfAuthed>
            }
          />

          {/* CUSTOMER */}
          <Route
            path="/customer"
            element={
              <RequireRole role="Customer">
                <CustomerPage />
              </RequireRole>
            }
          />
          <Route
            path="/customer/profile"
            element={
              <RequireRole role="Customer">
                <CustomerProfilePage />
              </RequireRole>
            }
          />
          <Route
            path="/checkout"
            element={
              <RequireRole role="Customer">
                <CheckoutPage />
              </RequireRole>
            }
          />
         
          <Route path="/checkout-success" element={<RequireRole role="Customer"><CheckoutSuccess /></RequireRole>} />

          {/* ADMIN (nested) */}
          <Route
            path="/admin"
            element={
              <RequireRole role="Admin">
                <AdminLayout />
              </RequireRole>
            }
          >
            <Route index element={<Navigate to="products" replace />} />
            <Route path="products" element={<ProductsPage />} />
            <Route path="users" element={<UsersPage />} />
            <Route path="orders" element={<AdminOrdersPage />} />
            <Route path="transactions" element={<TransactionsPage />} />
            <Route path="profile" element={<AdminProfilePage />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

     <footer className="footer">
  <small>© {new Date().getFullYear()} BoardGame Shop • Play more, worry less</small>
</footer>

    </div>
  );
}
