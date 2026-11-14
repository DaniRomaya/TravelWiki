import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../supabaseClient";

export default function PlacesPage() {
  const [places, setPlaces] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [showAddPlace, setShowAddPlace] = useState(false);
  const [submissionMessage, setSubmissionMessage] = useState("");

  function handleAddPlace(event) {
    event.preventDefault();
    setSubmissionMessage("Form preview only. Saving is coming next.");
  }

  const query = search.trim();

  useEffect(() => {
    let active = true;

    async function loadPlaces() {
      const { data, error } = await supabase.rpc("search_place", {
        search_term: query,
      });

      if (!active) return;

      if (error) {
        console.error("Could not load places:", error.message);
        setPlaces([]);
        setErrorMessage("Could not load places. Please try again.");
      } else {
        setPlaces(data ?? []);
      }

      setLoading(false);
    }

    setLoading(true);
    setErrorMessage("");

    const timeout = setTimeout(loadPlaces, query ? 250 : 0);

    return () => {
      active = false;
      clearTimeout(timeout);
    };
  }, [query]);

  return (
    <main className="places-page">
      <Link to="/home" className="home-browse-link">
        ← Back to Home
      </Link>

      <section className="post-section-container" aria-labelledby="places-title">
        <header className="section-title places-heading">
          <h2 id="places-title">Places</h2>
          <button
            type="button"
            className="btn btn-primary"
            aria-expanded={showAddPlace}
            aria-controls="add-place-form"
            onClick={() => {
              setShowAddPlace((open) => !open);
              setSubmissionMessage("");
            }}
          >
            {showAddPlace ? "Close form" : "+ Add place"}
          </button>
        </header>

        <div className="places-page-content">
          <form
            id="add-place-form"
            className="add-place-form"
            hidden={!showAddPlace}
            onSubmit={handleAddPlace}
          >
            <label>
              Place name
              <input name="placeName" required />
            </label>

            <label>
              City
              <input name="city" required />
            </label>

            <label>
              Country
              <input name="country" required />
            </label>

            <label>
              Address (optional)
              <input name="address" />
            </label>

            <button type="submit" className="btn btn-primary">
              Preview submission
            </button>

            {submissionMessage && <p role="status">{submissionMessage}</p>}
          </form>
          <label htmlFor="place-search">Search places</label>{" "}
          <input
            id="place-search"
            type="search"
            placeholder="Name, city, or country"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          {loading && <p role="status">Loading places…</p>}
          {errorMessage && <p role="alert">{errorMessage}</p>}

          {!loading && !errorMessage && (
            places.length > 0 ? (
              <ul>
                {places.map((place) => (
                  <li key={place.Place_ID} className="place-card">
                    <h3>{place.Place_Name}</h3>
                    <p>{[place.City, place.Country].filter(Boolean).join(", ")}</p>
                    {place.Address && <p>{place.Address}</p>}
                  </li>
                ))}
              </ul>
            ) : (
              <p>
                {query
                  ? "No places match your search."
                  : "No approved places yet."}
              </p>
            )
          )}
        </div>
      </section>
    </main>
  );
}