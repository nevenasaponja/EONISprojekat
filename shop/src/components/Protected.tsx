import React from "react";
import { Navigate } from "react-router-dom";
import { getRoleFromToken } from "../utils/auth";

export default function Protected({
  children,
}: {
  children: React.ReactNode;
}) {
  const role = getRoleFromToken(localStorage.getItem("token"));
  if (!role) return <Navigate to="/login" replace />;
  return <>{children}</>;
}
