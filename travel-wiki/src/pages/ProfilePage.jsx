import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../supabaseClient";

export default function ProfilePage() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    async function loadProfile() {
      try {
        const { data: authData, error: authError } =
          await supabase.auth.getUser();

        if (authError || !authData.user) {
          navigate("/login", { replace: true });
          return;
        }

        const currentUser = authData.user;
        setUser(currentUser);

        // Retrieve the user's profile
        const { data: profileData, error: profileError } = await supabase
          .from("PROFILE")
          .select("*")
          .eq("User_ID", currentUser.id)
          .maybeSingle();

        if (profileError) {
          setError(profileError.message);
          return;
        }

        if (!profileData) {
          setError("No matching profile was found.");
          return;
        }

        setProfile(profileData);

        // Retrieve the user's posts, places, and photos
        const { data: postData, error: postError } = await supabase
          .from("POST")
          .select(
            `
              *,
              PLACE (Place_Name),
              PHOTO (Photo_ID, File_Ref)
            `,
          )
          .eq("User_ID", currentUser.id)
          .order("Created_At", { ascending: false });

        if (postError) {
          setError(postError.message);
          return;
        }

        setPosts(postData || []);
      } catch (error) {
        console.error("Unexpected error:", error);
        setError(error.message);
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, [navigate]);

  if (loading) {
    return <main className="profile-page">Loading profile...</main>;
  }

  if (error) {
    return <main className="profile-page">Error: {error}</main>;
  }

  return (
    <main className="profile-page">
      <section className="profile-header">
        <Link to="/home">← Back to Home</Link>

        <div className="profile-avatar">
          {profile?.Username?.charAt(0).toUpperCase()}
        </div>

        <h1>{profile?.Username || "User"}</h1>

        <p>{user?.email}</p>

        <p>{posts.length} Posts</p>
      </section>

      <section className="profile-posts">
        <h2>Posts</h2>

        {posts.length === 0 ? (
          <p className="empty-posts">You haven't created any posts yet.</p>
        ) : (
          posts.map((post) => (
            <article className="post-card" key={post.Post_ID}>
              <div className="post-header">
                <div className="post-user-info">
                  <span className="post-username">{profile?.Username}</span>

                  <span className="post-handle">
                    {post.Created_At
                      ? new Date(post.Created_At).toLocaleDateString()
                      : ""}
                  </span>
                </div>
              </div>

              {/* Place name */}
              <div className="post-place">
                <span>{post.PLACE?.Place_Name || "Unknown Place"}</span>
              </div>

              {/* Rating */}
              <div className="post-rating">
                {"⭐".repeat(Number(post.Rating) || 0)}
                <span>{post.Rating}/5</span>
              </div>

              {/* Description */}
              <div className="post-content">
                <p>{post.Description}</p>
              </div>

              {/* Post images */}
              <div className="post-images">
                {post.PHOTO?.map((photo) => {
                  const { data } = supabase.storage
                    .from("Post_Images")
                    .getPublicUrl(photo.File_Ref);

                  return (
                    <img
                      key={photo.Photo_ID}
                      src={data.publicUrl}
                      alt={`Photo for ${post.PLACE?.Place_Name || "post"}`}
                      className="post-image"
                    />
                  );
                })}
              </div>
            </article>
          ))
        )}
      </section>
    </main>
  );
}
