import { Navigate } from "react-router-dom";
import React from "react";
import { cleanToken, getRoleFromToken } from "../utils/auth";

type Props = { children: React.ReactNode };

export default function RedirectIfAuthed({ children }: Props) {
  const stored = localStorage.getItem("token");
  const role = getRoleFromToken(cleanToken(stored));

  if (role === "Admin") return <Navigate to="/admin" replace />;
  if (role === "Customer") return <Navigate to="/customer" replace />;
  return <>{children}</>;
}
