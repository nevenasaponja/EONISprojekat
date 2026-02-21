import React from 'react'
import { useAuth } from '../context/AuthContext'

export default function AdminPage() {
  const { user, logout } = useAuth()
  return (
    <div>
      <h1>Admin panel</h1>
      <p>Welcome, {user?.email || (user as any)?.username || 'Admin'}.</p>
      <button onClick={logout}>Sign out</button>
    </div>
  )
}
