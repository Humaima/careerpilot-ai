import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { FirebaseError } from "firebase/app";
import { signIn, signInWithGoogle, signUp } from "../auth";
import { useAuth } from "../AuthContext";
import "./AuthPage.css";

function getFriendlyError(error: unknown) {
  if (!(error instanceof FirebaseError)) {
    return "Something went wrong. Please try again.";
  }

  switch (error.code) {
    case "auth/email-already-in-use":
      return "An account with this email already exists. Try signing in.";
    case "auth/invalid-email":
      return "Enter a valid email address.";
    case "auth/weak-password":
      return "Choose a stronger password. Use at least 6 characters.";
    case "auth/invalid-credential":
    case "auth/invalid-login-credentials":
      return "Email or password is incorrect.";
    case "auth/popup-closed-by-user":
      return "The Google sign-in window was closed before finishing.";
    case "auth/unauthorized-domain":
      return "This domain is not authorized in Firebase Authentication settings.";
    default:
      return error.message;
  }
}

export default function AuthPage({ mode }: { mode: "signin" | "signup" }) {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const isSignUp = mode === "signup";

  if (loading) {
    return <main className="auth-loading">Checking your session…</main>;
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setBusy(true);

    try {
      if (isSignUp) {
        await signUp(name.trim(), email.trim(), password);
      } else {
        await signIn(email.trim(), password);
      }

      navigate("/dashboard", { replace: true });
    } catch (error) {
      setErrorMessage(getFriendlyError(error));
    } finally {
      setBusy(false);
    }
  }

  async function handleGoogleSignIn() {
    setErrorMessage("");
    setBusy(true);

    try {
      await signInWithGoogle();
      navigate("/dashboard", { replace: true });
    } catch (error) {
      setErrorMessage(getFriendlyError(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="auth-title">
        <Link className="auth-brand" to="/">
          <span className="auth-brand-mark">CP</span>
          <span>CareerPilot AI</span>
        </Link>

        <div className="auth-heading">
          <p className="auth-eyebrow">YOUR NEXT CHAPTER STARTS HERE</p>
          <h1 id="auth-title">
            {isSignUp ? "Create your account" : "Welcome back"}
          </h1>
          <p className="auth-subtitle">
            {isSignUp
              ? "Build a career plan that moves you forward."
              : "Sign in to continue your career journey."}
          </p>
        </div>

        <button
          className="google-button"
          type="button"
          onClick={handleGoogleSignIn}
          disabled={busy}
        >
          <span className="google-g" aria-hidden="true">G</span>
          Continue with Google
        </button>

        <div className="auth-divider">
          <span>or continue with email</span>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {isSignUp && (
            <label className="auth-field">
              <span>Full name</span>
              <input
                autoComplete="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Your name"
                required
              />
            </label>
          )}

          <label className="auth-field">
            <span>Email address</span>
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              required
            />
          </label>

          <label className="auth-field">
            <span>Password</span>
            <input
              type="password"
              autoComplete={isSignUp ? "new-password" : "current-password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={isSignUp ? "At least 6 characters" : "Your password"}
              minLength={6}
              required
            />
          </label>

          {errorMessage && (
            <p className="auth-error" role="alert">
              {errorMessage}
            </p>
          )}

          <button className="auth-submit" type="submit" disabled={busy}>
            {busy
              ? "Please wait…"
              : isSignUp
                ? "Create account"
                : "Sign in"}
          </button>
        </form>

        <p className="auth-switch">
          {isSignUp ? "Already have an account?" : "New to CareerPilot AI?"}{" "}
          <Link to={isSignUp ? "/signin" : "/signup"}>
            {isSignUp ? "Sign in" : "Create an account"}
          </Link>
        </p>

        <p className="auth-note">
          Your career journey is personal. Your account helps keep your progress
          in one place.
        </p>
      </section>

      <aside className="auth-aside">
        <div className="auth-aside-content">
          <span className="auth-aside-label">CAREER CLARITY, BUILT AROUND YOU</span>
          <h2>Turn your next step into a plan.</h2>
          <p>
            Explore your strengths, spot skills to build, and move toward work
            that fits your ambitions.
          </p>
          <div className="auth-feature">
            <span>01</span>
            <div>
              <strong>Know your direction</strong>
              <p>Bring your goals and experience into focus.</p>
            </div>
          </div>
          <div className="auth-feature">
            <span>02</span>
            <div>
              <strong>Keep making progress</strong>
              <p>Make your next career move feel achievable.</p>
            </div>
          </div>
        </div>
      </aside>
    </main>
  );
}