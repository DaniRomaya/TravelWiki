import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../supabaseClient";

function HomePage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Check whether a user is currently logged in
    async function checkSession() {
      const { data } = await supabase.auth.getSession();
      setIsAuthenticated(!!data.session);
    }

    checkSession();

    // Listen for login and logout events
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAuthenticated(!!session);
    });

    return () => subscription.unsubscribe();
  }, []);

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Logout error:", error.message);
      return;
    }

    navigate("/login", { replace: true });
  }

  return (
    <div className="page-container">
      <div className="nav-menu">
        <h2 className="section-title">✈️TravelWiki</h2>

        <Link className="nav-link" to="/home">
          🏠Home
        </Link>

        <Link className="nav-link" to="/profile">
          Profile
        </Link>

        <button
          type="button"
          className="btn btn-block btn-primary"
          id="post-button"
        >
          Post
        </button>

        {isAuthenticated && (
          <button
            type="button"
            className="btn btn-block btn-logout"
            onClick={handleLogout}
          >
            Logout
          </button>
        )}
      </div>

      <div className="post-section-container">
        <header className="section-title">
          <h2>Posts</h2>
        </header>
        <div className="post-container">No Posts</div>
      </div>

      <div className="place-section-container">
        <header className="section-title">
          <h2>Places</h2>
        </header>
        <div className="place-card-container">No Places Listed</div>
      </div>
    </div>
  );
}

export default HomePage;
