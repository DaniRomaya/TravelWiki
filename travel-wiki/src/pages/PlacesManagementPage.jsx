import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { supabase } from "../supabaseClient";

export default function PlacesManagementPage() {
  const [access, setAccess] = useState("checking");
  const [places, setPlaces] = useState([]);
  const [view, setView] = useState("review");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [reload, setReload] = useState(0);
  const [editingPlace, setEditingPlace] = useState(null);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    let latestCheck = 0;

    async function checkAccess(session) {
      const check = ++latestCheck;

      setAccess("checking");
      setEditingPlace(null);
      setPlaces([]);
      setMessage("");
      setErrorMessage("");

      if (!session) {
        setAccess("guest");
        return;
      }

      const { data, error } = await supabase.rpc("is_place_moderator");

      if (!active || check !== latestCheck) return;

      if (error) {
        console.error("Moderator check failed:", error.message);
        setAccess("error");
        return;
      }

      setAccess(data === true ? "allowed" : "denied");
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      queueMicrotask(() => {
        if (active) checkAccess(session);
      });
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (access !== "allowed") return;

    let active = true;

    async function loadPlaces() {
      setLoading(true);
      setErrorMessage("");

      try {
        const { data, error } = await supabase.rpc("list_managed_places");

        if (!active) return;

        if (error) {
          setPlaces([]);
          setErrorMessage(error.message);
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

    loadPlaces();

    return () => {
      active = false;
    };
  }, [access, reload]);

  async function handleSave(event) {
    event.preventDefault();
    if (saving || !editingPlace) return;

    const fields = new FormData(event.currentTarget);
    const approve = event.nativeEvent.submitter?.value === "approve";

    setSaving(true);
    setErrorMessage("");
    setMessage("");

    try {
      const { error } = await supabase.rpc("save_managed_place", {
        original_place: editingPlace,
        place_name: fields.get("placeName"),
        city: fields.get("city"),
        country: fields.get("country"),
        address: fields.get("address"),
        approve,
      });

      if (error) {
        setErrorMessage(error.message);
        return;
      }

      setEditingPlace(null);
      setMessage(approve ? "Place approved." : "Place updated.");
      setReload((current) => current + 1);
    } catch {
      setErrorMessage("Could not save the place. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleArchive() {
    if (saving || !editingPlace) return;

    const confirmed = window.confirm(
      `Archive "${editingPlace.Place_Name}"? It will be hidden from the Places list. Any unsaved edits will be discarded.`
    );

    if (!confirmed) return;

    setSaving(true);
    setErrorMessage("");
    setMessage("");

    try {
      const { error } = await supabase.rpc("archive_managed_place", {
        original_place: editingPlace,
      });

      if (error) {
        setErrorMessage(error.message);
        return;
      }

      setEditingPlace(null);
      setMessage("Place archived.");
      setReload((current) => current + 1);
    } catch {
      setErrorMessage("Could not archive the place. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleReject() {
    if (saving || !editingPlace) return;

    const confirmed = window.confirm(
      `Reject "${editingPlace.Place_Name}"? Any unsaved edits will be discarded.`
    );

    if (!confirmed) return;

    setSaving(true);
    setErrorMessage("");
    setMessage("");

    try {
      const { error } = await supabase.rpc("reject_managed_place", {
        original_place: editingPlace,
      });

      if (error) {
        setErrorMessage(error.message);
        return;
      }

      setEditingPlace(null);
      setMessage("Place submission rejected.");
      setReload((current) => current + 1);
    } catch {
      setErrorMessage("Could not reject the place. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  const query = search.trim().toLowerCase();

  const visiblePlaces = places.filter((place) => {
    const matchesView =
      view === "all" || place.status === "Under Review";

    const matchesSearch = [
      place.Place_Name,
      place.City,
      place.Country,
    ]
      .join(" ")
      .toLowerCase()
      .includes(query);

    return matchesView && matchesSearch;
  });

  if (access === "guest") {
    return <Navigate to="/login" replace />;
  }

  if (access === "denied") {
    return <Navigate to="/places" replace />;
  }

  return (
    <main className="places-page">
        <Link to="/places" className="home-browse-link">
        ← Back to Places
        </Link>

        <section
        className="post-section-container"
        aria-labelledby="management-title"
        >
        <header className="section-title">
            <h2 id="management-title">
            {editingPlace ? "Edit place" : "Manage places"}
            </h2>
        </header>

        <div className="places-page-content">
            {access === "checking" && (
            <p role="status">Checking access…</p>
            )}

            {access === "error" && (
            <p role="alert">
                Could not check your access. Please reload the page.
            </p>
            )}

            {access === "allowed" && (
            <>
                {message && <p role="status">{message}</p>}
                {errorMessage && <p role="alert">{errorMessage}</p>}

                {editingPlace ? (
                <form
                    key={editingPlace.Place_ID}
                    className="management-edit-form"
                    onSubmit={handleSave}
                >
                    <fieldset disabled={saving}>
                    <label>
                        Place name
                        <input
                        name="placeName"
                        defaultValue={editingPlace.Place_Name}
                        required
                        autoFocus
                        />
                    </label>

                    <label>
                        City
                        <input
                        name="city"
                        defaultValue={editingPlace.City}
                        required
                        />
                    </label>

                    <label>
                        Country
                        <input
                        name="country"
                        defaultValue={editingPlace.Country}
                        required
                        />
                    </label>

                    <label>
                        Address (optional)
                        <input
                        name="address"
                        defaultValue={editingPlace.Address ?? ""}
                        />
                    </label>

                    <div className="management-actions">
                        <button
                        type="submit"
                        value="save"
                        className="btn btn-primary"
                        >
                        Save changes
                        </button>

                        {editingPlace.status === "Under Review" && (
                        <button
                            type="submit"
                            value="approve"
                            className="btn btn-primary"
                        >
                            Save and approve
                        </button>
                        )}

                        <button
                        type="button"
                        className="btn"
                        onClick={() => {
                            setEditingPlace(null);
                            setErrorMessage("");
                        }}
                        >
                        Cancel
                        </button>
                        {editingPlace.status === "Under Review" ? (
                          <button
                            type="button"
                            className="btn management-delete-button"
                            onClick={handleReject}
                          >
                            Reject submission
                          </button>
                        ) : editingPlace.status !== "archived" ? (
                          <button
                            type="button"
                            className="btn management-delete-button"
                            onClick={handleArchive}
                          >
                            Archive place
                          </button>
                        ) : null}
                    </div>
                    </fieldset>

                    {saving && <p role="status">Saving…</p>}
                </form>
                ) : (
                <>
                    <div className="management-filters">
                    <button
                        type="button"
                        className="btn"
                        aria-pressed={view === "review"}
                        onClick={() => setView("review")}
                    >
                        Awaiting approval
                    </button>

                    <button
                        type="button"
                        className="btn"
                        aria-pressed={view === "all"}
                        onClick={() => setView("all")}
                    >
                        All places
                    </button>

                    <button
                        type="button"
                        className="btn"
                        disabled={saving || loading}
                        onClick={() => {
                        setMessage("");
                        setReload((current) => current + 1);
                        }}
                    >
                        Reload list
                    </button>
                    </div>

                    <label className="management-search">
                    Search places
                    <input
                        type="search"
                        placeholder="Name, city, or country"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                    />
                    </label>

                    {loading ? (
                    <p role="status">Loading places…</p>
                    ) : (
                    <ul className="management-place-list">
                        {visiblePlaces.map((place) => (
                        <li key={place.Place_ID} className="place-card">
                            <h3>{place.Place_Name}</h3>
                            <p>
                            {[place.City, place.Country]
                                .filter(Boolean)
                                .join(", ")}
                            </p>

                            {place.Address && <p>{place.Address}</p>}
                            <p>Status — {place.status || "Unspecified"}</p>

                            <button
                            type="button"
                            className="btn btn-primary"
                            disabled={saving}
                            onClick={() => {
                                setEditingPlace(place);
                                setErrorMessage("");
                                setMessage("");
                            }}
                            >
                            {place.status === "Under Review"
                                ? "Review place"
                                : "Edit place"}
                            </button>
                        </li>
                        ))}
                    </ul>
                    )}

                    {!loading && !errorMessage && visiblePlaces.length === 0 && (
                    <p>No places match this view.</p>
                    )}
                </>
                )}
            </>
            )}
        </div>
        </section>
    </main>
    );
}