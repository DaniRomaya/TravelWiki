import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Heart, MessageCircle } from "lucide-react";
import { supabase } from "../supabaseClient";

// Same limit as the database check on COMMENT."Body"
const MAX_COMMENT_LENGTH = 150;

// Styles for the comment area are kept here so style.css stays untouched
const styles = {
  section: {
    borderTop: "1px solid #e5e5e5",
    marginTop: "8px",
    paddingTop: "12px",
    textAlign: "left",
  },
  comment: { marginBottom: "10px" },
  date: { color: "#777", fontSize: "0.85em" },
  body: { margin: "4px 0 0" },
  muted: { color: "#777", margin: "0 0 10px" },
  form: { display: "flex", gap: "8px", marginTop: "8px" },
  input: {
    flex: 1,
    padding: "8px 10px",
    border: "1px solid #ccc",
    borderRadius: "8px",
    font: "inherit",
  },
};

function PostCard({ post }) {
  const [userId, setUserId] = useState(null); // null means guest

  // Likes: each like is one row in POST_LIKE (Post_ID + User_ID)
  const [likeCount, setLikeCount] = useState(0);
  const [likedByMe, setLikedByMe] = useState(false);
  const [likeBusy, setLikeBusy] = useState(false);

  // Comments: each comment is one row in COMMENT
  const [comments, setComments] = useState([]);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [commentBusy, setCommentBusy] = useState(false);

  // Find out who is logged in
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUserId(data.session?.user?.id ?? null);
    });
  }, []);

  // Load this post's likes when the card appears or the user changes
  useEffect(() => {
    loadLikes();
  }, [post.Post_ID, userId]);

  // Load this post's comments when the card appears
  useEffect(() => {
    loadComments();
  }, [post.Post_ID]);

  async function loadLikes() {
    const { data, error } = await supabase
      .from("POST_LIKE")
      .select("User_ID")
      .eq("Post_ID", post.Post_ID);

    if (error) {
      console.error("Error loading likes:", error.message);
      return;
    }

    setLikeCount(data.length);
    setLikedByMe(userId !== null && data.some((row) => row.User_ID === userId));
  }

  async function handleLikeClick() {
    if (!userId) {
      alert("Please log in to like posts.");
      return;
    }

    if (likeBusy) {
      return; // ignore extra clicks while saving
    }

    setLikeBusy(true);

    let result;

    if (likedByMe) {
      // Unlike: delete my row for this post
      result = await supabase
        .from("POST_LIKE")
        .delete()
        .eq("Post_ID", post.Post_ID)
        .eq("User_ID", userId);
    } else {
      // Like: add my row. The primary key (Post_ID, User_ID) blocks duplicates.
      result = await supabase
        .from("POST_LIKE")
        .insert([{ Post_ID: post.Post_ID, User_ID: userId }]);
    }

    let error = result.error;

    // 23505 = duplicate key: I already liked it, so nothing is wrong
    if (!likedByMe && error?.code === "23505") {
      error = null;
    }

    if (error) {
      console.error("Like error:", error.message);
      alert("Could not update your like: " + error.message);
    }

    // Reload from the database so the count is always correct
    await loadLikes();
    setLikeBusy(false);
  }

  async function loadComments() {
    // Get the comments with each writer's username (join to PROFILE)
    const { data, error } = await supabase
      .from("COMMENT")
      .select(
        `
        Comment_ID,
        Body,
        Created_At,
        User_ID,
        PROFILE!COMMENT_User_ID_fkey (Username)
      `,
      )
      .eq("Post_ID", post.Post_ID)
      .order("Created_At", { ascending: true }); // oldest first

    if (error) {
      console.error("Error loading comments:", error.message);
      return;
    }

    setComments(data || []);
  }

  async function handleCommentSubmit(event) {
    event.preventDefault();

    if (!userId) {
      alert("Please log in to comment.");
      return;
    }

    const body = commentText.trim();

    if (!body) {
      alert("Please write a comment first.");
      return;
    }

    if (body.length > MAX_COMMENT_LENGTH) {
      alert(`Comments can be at most ${MAX_COMMENT_LENGTH} characters.`);
      return;
    }

    setCommentBusy(true);

    // Add one row to COMMENT. The database fills Comment_ID and Created_At.
    const { error } = await supabase
      .from("COMMENT")
      .insert([{ Post_ID: post.Post_ID, User_ID: userId, Body: body }]);

    if (error) {
      console.error("Comment error:", error.message);
      alert("Could not add your comment: " + error.message);
    } else {
      setCommentText("");
      await loadComments();
    }

    setCommentBusy(false);
  }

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
        <button
          className="post-action"
          aria-label={likedByMe ? "Unlike post" : "Like post"}
          aria-pressed={likedByMe}
          onClick={handleLikeClick}
          disabled={likeBusy}
        >
          <Heart size={21} fill={likedByMe ? "currentColor" : "none"} />
          <span>
            {likeCount} {likeCount === 1 ? "Like" : "Likes"}
          </span>
        </button>

        <button
          className="post-action"
          aria-label="Show comments"
          aria-expanded={showComments}
          onClick={() => setShowComments(!showComments)}
        >
          <MessageCircle size={21} />
          <span>
            {comments.length} {comments.length === 1 ? "Comment" : "Comments"}
          </span>
        </button>
      </div>

      {showComments && (
        <div className="post-comments" style={styles.section}>
          {comments.length === 0 ? (
            <p style={styles.muted}>No comments yet.</p>
          ) : (
            comments.map((comment) => (
              <div key={comment.Comment_ID} style={styles.comment}>
                <strong>{comment.PROFILE?.Username || "Unknown User"}</strong>{" "}
                <span style={styles.date}>
                  {new Date(comment.Created_At).toLocaleDateString()}
                </span>
                <p style={styles.body}>{comment.Body}</p>
              </div>
            ))
          )}

          {userId ? (
            <form onSubmit={handleCommentSubmit} style={styles.form}>
              <input
                type="text"
                value={commentText}
                onChange={(event) => setCommentText(event.target.value)}
                maxLength={MAX_COMMENT_LENGTH}
                placeholder="Write a comment..."
                aria-label="Write a comment"
                style={styles.input}
              />
              <button
                type="submit"
                className="btn btn-primary"
                disabled={commentBusy}
              >
                {commentBusy ? "Posting..." : "Post"}
              </button>
            </form>
          ) : (
            <p style={styles.muted}>
              <Link to="/login">Log in</Link> to write a comment.
            </p>
          )}
        </div>
      )}
    </article>
  );
}

export default PostCard;