import LoginForm from "../components/LoginForm";

export default function LoginPage() {
  return (
    <div className="centerWrap">
      <div className="authCard">
        <h1 className="authTitle">Welcome back</h1>
        <p className="authSubtitle">Sign in to continue shopping board games</p>
        <LoginForm />
      </div>
    </div>
  );
}
