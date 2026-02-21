import React from 'react'
import RegisterForm from '../components/RegisterForm'

export default function RegisterPage() {
  return (
    <section className="centerWrap">
      <div className="authCard">
        <h1 className="authTitle">Registration</h1>
        <p className="authSubtitle">Create your account and discover amazing board games </p>
        <RegisterForm />
      </div>
    </section>
  )
}
