import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../supabaseClient.js";

export default function AccountPage({ createAccount = false }) {
  const navigate = useNavigate();
  const [message, setMessage] = useState("");
  const [signingIn, setSigningIn] = useState(false);
  const title = createAccount ? "Create account" : "Log in";

  async function handleSubmit(event) {
    event.preventDefault();

    if (createAccount) {
      setMessage("This form is a preview.");
      return;
    }

    const form = new FormData(event.currentTarget);
    setMessage("");
    setSigningIn(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: form.get("email").trim(),
        password: form.get("password"),
      });

      if (error) {
        setMessage(error.message);
        return;
      }

      navigate("/", { replace: true });
    } catch {
      setMessage("Could not log in. Try again.");
    } finally {
      setSigningIn(false);
    }
  }

  return (
    <main className="account-page">
      <section className="account-card">
        <Link to="/">TravelWiki</Link>
        <h1>{title}</h1>

        <form className="account-form" onSubmit={handleSubmit}>
          {createAccount && (
            <>
              <label>
                Username
                <input name="username" autoComplete="username" required />
              </label>

              <label>
                Date of birth
                <input name="birth_date" type="date" autoComplete="bday" required />
              </label>
            </>
          )}

          <label>
            Email
            <input name="email" type="email" autoComplete="email" required />
          </label>

          <label>
            Password
            <input
              name="password"
              type="password"
              autoComplete={createAccount ? "new-password" : "current-password"}
              required
            />
          </label>

          <button type="submit" className="btn btn-primary" disabled={signingIn}>
            {signingIn ? "Logging in..." : title}
          </button>
        </form>

        <p role="status">{message}</p>

        <p>
          {createAccount ? "Already have an account? " : "New to TravelWiki? "}
          <Link to={createAccount ? "/login" : "/create-account"}>
            {createAccount ? "Log in" : "Create account"}
          </Link>
        </p>

        {!createAccount && (
          <p>
            <Link to="/">Continue as guest</Link>
          </p>
        )}
      </section>
    </main>
  );
}