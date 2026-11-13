import { useEffect, useState } from "react";
import { House, Plus, Search, User } from "lucide-react";
import "./Style.css";
import PostCard from "./components/PostCard";
import Places from "./pages/Places";
import Profile from "./pages/Profile";

function getCurrentPage() {
  const hash = window.location.hash;

  if (hash === "#places") return "places";
  if (hash === "#profile") return "profile";
  return "feed";
}

function App() {
  const [currentPage, setCurrentPage] = useState(getCurrentPage);

  useEffect(() => {
    function updatePage() {
      setCurrentPage(getCurrentPage());
    }

    window.addEventListener("hashchange", updatePage);
    return () => window.removeEventListener("hashchange", updatePage);
  }, []);

  return (
    <>
      <header className="app-header">
        <div className="app-header-content">
          <h1 className="app-header-title">Travel Wiki</h1>
        </div>
      </header>

      <main className="page-container">
        {currentPage === "feed" && (
          <section className="post-section-container">
            <h2>Feed</h2>
            <PostCard />
          </section>
        )}

        {currentPage === "places" && <Places />}
        {currentPage === "profile" && <Profile />}
      </main>

      <nav className="app-bottom-bar" aria-label="Main navigation">
        <a
          className="bottom-bar-item"
          href="#feed"
          aria-current={currentPage === "feed" ? "page" : undefined}
        >
          <House size={21} aria-hidden="true" />
          <span>Feed</span>
        </a>

        <a
          className="bottom-bar-item"
          href="#places"
          aria-current={currentPage === "places" ? "page" : undefined}
        >
          <Search size={21} aria-hidden="true" />
          <span>Search</span>
        </a>

        <button
          className="bottom-bar-item bottom-bar-post"
          type="button"
          disabled
        >
          <Plus size={21} aria-hidden="true" />
          <span>Post</span>
        </button>

        <a
          className="bottom-bar-item"
          href="#profile"
          aria-current={currentPage === "profile" ? "page" : undefined}
        >
          <User size={21} aria-hidden="true" />
          <span>Profile</span>
        </a>
      </nav>
    </>
  );
}

export default App;
