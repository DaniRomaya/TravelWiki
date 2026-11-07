import React from "react";

function PostCard() {
  return (
    <div className="post-card">
      {/* Post Header */}
      <div className="post-header">
        <img src="/images/profile.jpg" alt="Profile" className="post-avatar" />

        <div className="post-user-info">
          <span className="post-username">John Smith</span>
          <span className="post-handle">@johnsmith · 3h</span>
        </div>
      </div>

      {/* Post Content */}
      <div className="post-content">
        <p>
          Just visited the beautiful beaches of Hawaii! The sunset was
          absolutely incredible. 🌅
        </p>

        <img
          src="/images/hawaii-beach.jpg"
          alt="Sunset over a beach in Hawaii"
          className="post-image"
          required
        />
      </div>

      {/* Post Actions */}
      <div className="post-actions">
        <button className="post-action" aria-label="Comment">
          💬 <span>12 Comments</span>
        </button>
      </div>
    </div>
  );
}

export default PostCard;
