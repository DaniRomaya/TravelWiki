import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { House, MapPin, Plane, Plus, UserRound } from "lucide-react";
import { supabase } from "../supabaseClient";
import PostCard from "../components/PostCard";

function HomePage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);
  const [selectedImages, setSelectedImages] = useState([]);
  const [posts, setPosts] = useState([]);
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [places, setPlaces] = useState([]);
  const [placesLoading, setPlacesLoading] = useState(true);
  const [placesError, setPlacesError] = useState("");
  const [topPlaces, setTopPlaces] = useState([]);
  const [topPlacesLoading, setTopPlacesLoading] = useState(true);
  const [topPlacesError, setTopPlacesError] = useState("");
  const [placeId, setPlaceId] = useState("");
  const [rating, setRating] = useState("");

  useEffect(() => {
    loadPosts();
    loadPlaces();
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      loadTopPlaces();
    }
  }, [isAuthenticated]);

  async function loadPosts() {
    const { data, error } = await supabase
      .from("POST")
      .select(
        `
      *,
      PROFILE!POST_User_ID_fkey (Username),
      PLACE (Place_Name),
      PHOTO (Photo_ID, File_Ref)
    `,
      )
      .order("Created_At", { ascending: false });

    if (error) {
      console.error("Error loading posts:", error.message);
      return;
    }

    setPosts(data || []);
  }

  async function loadPlaces() {
    setPlacesLoading(true);
    setPlacesError("");

    try {
      const { data, error } = await supabase
        .from("PLACE")
        .select("Place_ID, Place_Name, City, Country")
        .eq("status", "approved")
        .order("Place_Name", { ascending: true });

      if (error) {
        throw error;
      }

      setPlaces(data ?? []);
    } catch (error) {
      console.error("Error loading places:", error.message);
      setPlaces([]);
      setPlacesError("Could not load places.");
    } finally {
      setPlacesLoading(false);
    }
  }

  async function loadTopPlaces() {
    setTopPlacesLoading(true);
    setTopPlacesError("");

    try {
      const { data, error } = await supabase.rpc("find_top_rated_places", {
        city: "",
        country: "",
        number_of_places: 5,
      });

      if (error) throw error;

      setTopPlaces(data ?? []);
    } catch (error) {
      console.error("Could not load top places:", error.message);
      setTopPlaces([]);
      setTopPlacesError("Could not load top-rated places.");
    } finally {
      setTopPlacesLoading(false);
    }
  }

  function handleImageChange(event) {
    const files = Array.from(event.target.files);

    if (files.length === 0) {
      return;
    }

    // Make sure all selected files are images
    const invalidFiles = files.filter(
      (file) => !file.type.startsWith("image/"),
    );

    if (invalidFiles.length > 0) {
      alert("Please select image files only.");
      event.target.value = "";
      return;
    }

    // Add newly selected images to the existing selection
    setSelectedImages((previousImages) => {
      const combinedImages = [...previousImages, ...files];

      // Remove duplicate selections
      const uniqueImages = combinedImages.filter(
        (file, index, array) =>
          array.findIndex(
            (other) =>
              other.name === file.name &&
              other.size === file.size &&
              other.lastModified === file.lastModified,
          ) === index,
      );

      if (uniqueImages.length > 4) {
        alert("You can only upload a maximum of 4 pictures.");
        return previousImages;
      }

      return uniqueImages;
    });

    // Allow the user to select the same file again if needed
    event.target.value = "";
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!rating) {
      alert("Please rate this place from 1 to 5 stars.");
      return;
    }

    if (!placeId) {
      alert("Please select a place for your post.");
      return;
    }

    if (!description.trim()) {
      alert("Please enter a description.");
      return;
    }

    if (selectedImages.length < 1 || selectedImages.length > 4) {
      alert("Please select between 1 and 4 pictures.");
      return;
    }

    setIsSubmitting(true);

    const uploadedPaths = [];

    let stage = "Getting logged-in user";

    try {
      // Get the currently logged-in user
      stage = "Getting logged-in user";
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError || !authData.user) {
        alert("You must log in to create a post.");
        return;
      }

      const user = authData.user;

      stage = "Inserting post";

      // Call the create_post database function
      const { data: postId, error: postError } = await supabase.rpc(
        "create_post",
        {
          p_user_id: user.id,
          p_place_id: Number(placeId),
          p_rating: Number(rating),
          p_description: description.trim(),
        },
      );

      console.log("Post ID:", postId);
      console.log("Post error:", postError);

      if (postError) {
        throw postError;
      }

      if (postId == null) {
        throw new Error("Post was inserted, but no Post_ID was returned.");
      }

      // 2. Upload the selected images to Supabase Storage
      const photoRecords = [];

      for (const file of selectedImages) {
        stage = "Uploading image";
        const filePath = `${user.id}/${crypto.randomUUID()}-${file.name}`;

        const { error: uploadError } = await supabase.storage
          .from("Post_Images")
          .upload(filePath, file);

        if (uploadError) {
          throw uploadError;
        }

        uploadedPaths.push(filePath);

        photoRecords.push({
          Post_ID: postId,
          File_Ref: filePath,
        });
      }
      stage = "Saving photo records";
      // 3. Insert the image paths into the photo table
      const { error: photoError } = await supabase
        .from("PHOTO")
        .insert(photoRecords);

      if (photoError) {
        throw photoError;
      }

      stage = "Refreshing feed";

      // 4. Refresh the feed so the new post appears
      await loadPosts();
      await loadTopPlaces();

      // 5. Reset the form and close the modal
      setDescription("");
      setSelectedImages([]);
      setPlaceId("");
      setRating("");
      setShowModal(false);
    } catch (error) {
      console.error("Post submission error:", error.message);

      // Remove uploaded images if the submission fails
      if (uploadedPaths.length > 0) {
        await supabase.storage.from("Post_Images").remove(uploadedPaths);
      }

      alert("Unable to create your post: " + error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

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

        <NavLink
          className="nav-link"
          to={isAuthenticated ? "/profile" : "/login"}
        >
          <UserRound size={20} aria-hidden="true" />
          <span>Profile</span>
        </NavLink>

        <button
          type="button"
          className="btn btn-block btn-primary"
          id="post-button"
          onClick={() => {
            if (!isAuthenticated) {
              alert("You must log in to create a post.");
              return;
            }

            setShowModal(true);
          }}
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
        <div className="post-container">
          {posts.length === 0 ? (
            <p>No posts yet.</p>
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
        </div>
      </main>

      <aside className="place-section-container">
        <header className="section-title">
          <h2>Top-rated places</h2>
        </header>

        <div className="place-card-container home-places-preview">
          {!isAuthenticated ? (
            <p>
              <Link to="/login">Log in</Link> to view top-rated places.
            </p>
          ) : topPlacesLoading ? (
            <p role="status">Loading places…</p>
          ) : topPlacesError ? (
            <p role="alert">{topPlacesError}</p>
          ) : topPlaces.length === 0 ? (
            <p>No rated places yet.</p>
          ) : (
            <ul className="explore-places-list">
              {topPlaces.map((place) => (
                <li key={place.Place_ID} className="place-card">
                  <h3>{place.Place_Name}</h3>

                  <p>
                    {[place.City, place.Country].filter(Boolean).join(", ")}
                  </p>

                  <p className="place-rating">
                    <span aria-hidden="true">★ </span>
                    {Number(place.average_rating).toFixed(1)} / 5{" · "}
                    {place.rating_count}{" "}
                    {Number(place.rating_count) === 1 ? "rating" : "ratings"}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <button
              type="button"
              className="modal-close"
              onClick={() => setShowModal(false)}
              aria-label="Close modal"
            >
              ×
            </button>

            <h2>Create a Post</h2>

            <form onSubmit={handleSubmit}>
              <label>
                Select a Place
                <select
                  value={placeId}
                  onChange={(event) => setPlaceId(event.target.value)}
                  required
                >
                  <option value="">Choose a place</option>

                  {places.map((place) => (
                    <option key={place.Place_ID} value={place.Place_ID}>
                      {place.Place_Name}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Rate this Place (1–5)
                <input
                  type="number"
                  min="1"
                  max="5"
                  step="0.1"
                  value={rating}
                  onChange={(event) => setRating(event.target.value)}
                  placeholder="Enter a rating from 1 to 5"
                  required
                />
              </label>

              <label>
                Description
                <textarea
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="What would you like to share?"
                  required
                />
              </label>

              <div className="image-upload-section">
                <label>Add Pictures (1–4 required)</label>

                <label htmlFor="image-upload" className="btn btn-primary">
                  Choose Images
                </label>

                <input
                  id="image-upload"
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageChange}
                  hidden
                />

                <p>
                  {selectedImages.length === 0
                    ? "No images selected"
                    : `${selectedImages.length} of 4 images selected`}
                </p>

                <div className="selected-image-list">
                  {selectedImages.map((file, index) => (
                    <div
                      key={`${file.name}-${file.lastModified}`}
                      className="selected-image"
                    >
                      <img
                        src={URL.createObjectURL(file)}
                        alt={`Selected picture ${index + 1}`}
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setSelectedImages((previousImages) =>
                            previousImages.filter((_, i) => i !== index),
                          )
                        }
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Creating Post..." : "Submit Post"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default HomePage;
