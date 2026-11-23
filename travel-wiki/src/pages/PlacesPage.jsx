import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../supabaseClient";

const statusLabels = {
  "Under Review": "Under Review",
  approved: "Approved",
  rejected: "Rejected",
};

export default function PlacesPage() {
  const [places, setPlaces] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [showAddPlace, setShowAddPlace] = useState(false);
  const [submissionMessage, setSubmissionMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [isModerator, setIsModerator] = useState(false);

  const [userId, setUserId] = useState(undefined);
  const [suggestionsResult, setSuggestionsResult] = useState(null);
  const [suggestionsReload, setSuggestionsReload] = useState(0);

  useEffect(() => {
    let active = true;
    let latestCheck = 0;

    async function checkModerator(session) {
      const check = ++latestCheck;

      if (!session) return;

      try {
        const { data, error } = await supabase.rpc("is_place_moderator");

        if (!active || check !== latestCheck) return;

        if (error) {
          console.error("Could not check moderator role:", error.message);
          return;
        }

        setIsModerator(data === true);
      } catch {
        if (active && check === latestCheck) {
          setIsModerator(false);
        }
      }
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;

      setUserId(
        session?.user && !session.user.is_anonymous
          ? session.user.id
          : null
      );
      setIsModerator(false);

      queueMicrotask(() => {
        if (active) checkModerator(session);
      });
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!userId) return;

    let active = true;

    async function loadSuggestions() {
      setSuggestionsResult(null);

      try {
        const { data, error } = await supabase.rpc(
          "list_my_suggested_places"
        );

        if (!active) return;

        setSuggestionsResult({
          userId,
          places: data ?? [],
          error: error ? "Could not load your suggestions." : "",
        });
      } catch {
        if (active) {
          setSuggestionsResult({
            userId,
            places: [],
            error: "Could not load your suggestions. Please try again.",
          });
        }
      }
    }

    loadSuggestions();

    return () => {
      active = false;
    };
  }, [userId, suggestionsReload]);

  async function handleAddPlace(event) {
    event.preventDefault();
    if (submitting) return;

    const form = event.currentTarget;
    const fields = new FormData(form);

    setSubmitting(true);
    setSubmissionMessage("");

    try {
      const { error } = await supabase.rpc("submit_place", {
        place_name: fields.get("placeName"),
        city: fields.get("city"),
        country: fields.get("country"),
        address: fields.get("address"),
      });

      if (error) {
        setSubmissionMessage(error.message);
        return;
      }

      form.reset();
      setSubmissionMessage("Place submitted for review.");
      setSuggestionsResult(null);
      setSuggestionsReload((current) => current + 1);
    } catch {
      setSubmissionMessage("Could not submit the place. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const query = search.trim();

  useEffect(() => {
    let active = true;

    async function loadPlaces() {
      try {
        const { data, error } = await supabase.rpc("search_place", {
          search_term: query,
        });

        console.log("Places search result:", { query, data, error });

        if (!active) return;

        if (error) {
          console.error("Could not load places:", error.message);
          setPlaces([]);
          setErrorMessage("Could not load places. Please try again.");
        } else {
          setPlaces(data ?? []);
        }
      } catch {
        if (active) {
          setPlaces([]);
          setErrorMessage("Could not load places. Please try again.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    setLoading(true);
    setErrorMessage("");

    const timeout = setTimeout(loadPlaces, query ? 250 : 0);

    return () => {
      active = false;
      clearTimeout(timeout);
    };
  }, [query]);

  const mySuggestions =
    suggestionsResult?.userId === userId ? suggestionsResult : null;

  return (
    <main className="places-page places-directory">
      <Link to="/home" className="home-browse-link">
        ← Back to Home
      </Link>

      <div className="places-layout">
        <section
          className="post-section-container"
          aria-labelledby="places-title"
        >
          <header className="section-title places-heading">
            <h2 id="places-title">Places</h2>

            <div className="places-heading-actions">
              {isModerator && (
                <Link to="/manage-places" className="btn btn-primary">
                  Manage places
                </Link>
              )}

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
            </div>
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

              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting}
              >
                {submitting ? "Submitting…" : "Submit for review"}
              </button>

              {submissionMessage && (
                <p role="status">{submissionMessage}</p>
              )}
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
                      <p>
                        {[place.City, place.Country]
                          .filter(Boolean)
                          .join(", ")}
                      </p>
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

        <aside
          className="my-suggestions-panel"
          aria-labelledby="suggestions-title"
        >
          <header className="section-title">
            <h2 id="suggestions-title">My suggested places</h2>

            {userId && (
              <button
                type="button"
                className="btn"
                disabled={!mySuggestions}
                onClick={() => {
                  setSuggestionsResult(null);
                  setSuggestionsReload((current) => current + 1);
                }}
              >
                Refresh
              </button>
            )}
          </header>

          <div className="my-suggestions-content">
            {userId === undefined ? (
              <p role="status">Checking your session…</p>
            ) : !userId ? (
              <p>
                <Link to="/login">Sign in</Link> to view your suggested places.
              </p>
            ) : !mySuggestions ? (
              <p role="status">Loading your suggestions…</p>
            ) : mySuggestions.error ? (
              <p role="alert">{mySuggestions.error}</p>
            ) : mySuggestions.places.length === 0 ? (
              <p>You haven’t suggested any places yet.</p>
            ) : (
              <ul className="my-suggestions-list">
                {mySuggestions.places.map((place) => (
                  <li key={place.Place_ID}>
                    <h3>{place.Place_Name}</h3>
                    <p>
                      {[place.City, place.Country]
                        .filter(Boolean)
                        .join(", ")}
                    </p>
                    <p className="suggestion-status">
                      {statusLabels[place.status] || "Status unavailable"}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </main>
  );
}