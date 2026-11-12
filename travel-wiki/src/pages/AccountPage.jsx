import { useState } from "react";
import { Link } from "react-router-dom";

export default function AccountPage({ createAccount = false }) {
  const [message, setMessage] = useState("");
  const title = createAccount ? "Create account" : "Log in";

  function handleSubmit(event) {
    event.preventDefault();
    setMessage("This form is a preview.");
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

          <button type="submit" className="btn btn-primary">{title}</button>
        </form>

        <p role="status">{message}</p>

        <p>
          {createAccount ? "Already have an account? " : "New to TravelWiki? "}
          <Link to={createAccount ? "/login" : "/create-account"}>
            {createAccount ? "Log in" : "Create account"}
          </Link>
        </p>
      </section>
    </main>
  );
}