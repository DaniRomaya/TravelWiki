import { useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../supabaseClient";
import { useNavigate } from "react-router-dom";

export default function AccountPage({ createAccount = false }) {
  const [message, setMessage] = useState("");
  const title = createAccount ? "Create account" : "Log in";

  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");

    const formData = new FormData(event.currentTarget);

    const email = formData.get("email")?.trim();
    const password = formData.get("password");

    if (createAccount) {
      const username = formData.get("username");
      const birthDate = formData.get("birth_date");

      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            username,
            birth_date: birthDate,
          },
        },
      });

      if (error) {
        setMessage(error.message);
        return;
      }

      setMessage(
        "Account created. Check your email if confirmation is required.",
      );
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setMessage(error.message);
        return;
      }

      navigate("/home");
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
                <input
                  name="birth_date"
                  type="date"
                  autoComplete="bday"
                  required
                />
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

          <button type="submit" className="btn btn-primary">
            {title}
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
          <p className="guest-login">
            <Link to="/home">Continue as guest</Link>
          </p>
        )}
      </section>
    </main>
  );
}
