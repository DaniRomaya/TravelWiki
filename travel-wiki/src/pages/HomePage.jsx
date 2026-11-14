import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { House, MapPin, Plane, Plus, UserRound } from "lucide-react";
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
    <div className="page-container home-layout">
      <nav className="nav-menu" aria-label="Main navigation">
        <Link className="home-brand" to="/home">
          <Plane size={22} aria-hidden="true" />
          <span>TravelWiki</span>
        </Link>

        <NavLink className="nav-link" to="/home" end>
          <House size={20} aria-hidden="true" />
          <span>Home</span>
        </NavLink>

        <NavLink className="nav-link" to="/places">
          <MapPin size={20} aria-hidden="true" />
          <span>Places</span>
        </NavLink>

        <NavLink className="nav-link" to="/profile">
          <UserRound size={20} aria-hidden="true" />
          <span>Profile</span>
        </NavLink>

        <button
          type="button"
          className="btn btn-block btn-primary"
          id="post-button"
        >
          <Plus size={18} aria-hidden="true" />
          <span>New post</span>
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
      </nav>

      <main className="post-section-container">
        <header className="section-title">
          <h2>Feed</h2>
        </header>
        <div className="post-container home-empty-feed">
          <p>No posts yet.</p>
        </div>
      </main>

      <aside className="place-section-container">
        <header className="section-title">
          <h2>Explore places</h2>
        </header>
        <div className="place-card-container home-places-preview">
          
        </div>
      </aside>
    </div>
  );
}

export default HomePage;