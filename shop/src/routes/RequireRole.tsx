import { Navigate, useLocation } from "react-router-dom";
import React from "react";
import { cleanToken, getRoleFromToken } from "../utils/auth";

export default function RequireRole({
  role,
  children,
}: {
  role: "Admin" | "Customer";
  children: React.ReactNode;
}) {
  const loc = useLocation();
  const token = cleanToken(localStorage.getItem("token"));
  const userRole = getRoleFromToken(token);

  if (!token || !userRole) {
    return <Navigate to="/login" replace state={{ from: loc.pathname }} />;
  }
  if (userRole !== role) {
    return (
      <Navigate
        to={userRole === "Admin" ? "/admin" : "/customer"}
        replace
      />
    );
  }
  return <>{children}</>;
}
