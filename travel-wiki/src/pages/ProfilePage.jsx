import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { supabase } from "../supabaseClient";
import PostCard from "../components/PostCard";

export default function ProfilePage() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { userId } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    async function loadProfile() {
      try {
        setLoading(true);
        setError("");

        const { data: authData, error: authError } =
          await supabase.auth.getUser();

        if (authError) throw authError;

        const currentUser = authData?.user || null;
        setUser(currentUser);

        // Use the URL's user ID, or the logged-in user's ID.
        const profileId = userId || currentUser?.id;

        if (!profileId) {
          navigate("/login", { replace: true });
          return;
        }

        // Retrieve the profile and posts through the database function.
        const { data, error: profileError } = await supabase.rpc(
          "view_profile",
          { p_user_id: profileId },
        );

        if (profileError) throw profileError;

        if (!data) {
          setError("This profile could not be found.");
          return;
        }

        setProfile(data.profile);
        setPosts(data.posts || []);
      } catch (error) {
        console.error("Error loading profile:", error);
        setError(error.message);
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, [userId, navigate]);

  if (loading) {
    return <main className="profile-page">Loading profile...</main>;
  }

  if (error) {
    return <main className="profile-page">Error: {error}</main>;
  }

  const isOwnProfile = user?.id === profile?.User_ID;

  return (
    <main className="profile-page">
      <section className="profile-header">
        <Link to="/home">← Back to Home</Link>

        <div className="profile-avatar">
          {profile?.Username?.charAt(0).toUpperCase()}
        </div>

        <h1>{profile?.Username || "User"}</h1>

        {isOwnProfile && <p>{user?.email}</p>}

        <p>{posts.length} Posts</p>
      </section>

      <section className="profile-posts">
        <h2>Posts</h2>

        {posts.length === 0 ? (
          <p className="empty-posts">This user hasn't created any posts yet.</p>
        ) : (
          posts.map((post) => (
            <PostCard
              key={post.Post_ID}
              post={post}
              onDelete={(deletedPostId) => {
                setPosts((previousPosts) =>
                  previousPosts.filter(
                    (item) => item.Post_ID !== deletedPostId,
                  ),
                );
              }}
            />
          ))
        )}
      </section>
    </main>
  );
}
