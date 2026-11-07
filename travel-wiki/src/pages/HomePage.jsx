import React from "react";
import { Link } from "react-router-dom";

function HomePage() {
  return (
    <div className="page-container">
      <div className="nav-menu">
        <h2 className="section-title">✈️TravelWiki</h2>
        <Link className="nav-link active" to="/">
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
