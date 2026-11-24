import React from "react";
import { Heart, MessageCircle } from "lucide-react";
import { supabase } from "../supabaseClient";

function PostCard({ post }) {
  return (
    <article className="post-card" key={post.Post_ID}>
      <div className="post-header">
        <div className="post-user-info">
          <span className="post-username">
            {post.PROFILE?.Username || "Unknown User"}
          </span>

          <span className="post-handle">
            {post.Created_At
              ? new Date(post.Created_At).toLocaleDateString()
              : ""}
          </span>
        </div>
      </div>

      <div className="post-place">
        <span>{post.PLACE?.Place_Name || "Unknown Place"}</span>
      </div>

      <div className="post-rating">
        {"⭐".repeat(post.Rating)}
        <span>{post.Rating}/5</span>
      </div>

      <div className="post-content">
        <p>{post.Description}</p>
      </div>

      <div className="post-images">
        {post.PHOTO?.map((photo) => {
          const { data } = supabase.storage
            .from("Post_Images")
            .getPublicUrl(photo.File_Ref);

          return (
            <img
              key={photo.Photo_ID}
              src={data.publicUrl}
              alt="Post"
              className="post-image"
            />
          );
        })}
      </div>

      <div className="post-actions">
        <button className="post-action" aria-label="Like post">
          <Heart size={21} />
          <span>Likes</span>
        </button>

        <button className="post-action" aria-label="View comments">
          <MessageCircle size={21} />
          <span>Comments</span>
        </button>
      </div>
    </article>
  );
}

export default PostCard;
