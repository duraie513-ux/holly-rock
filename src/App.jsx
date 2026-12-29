
import { useEffect, useMemo, useState } from "react";
import { signInWithGoogle, signOut } from "./auth";
import "./App.css";
import { supabase } from "./supabaseClient";

const movies = [
  { id: 1, title: "INTERSTELLAR", year: 2014, genre: "Sci-Fi", rating: 8.7, type: "Movie", image: "https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MXLH2V7l.jpg", desc: "A journey beyond the boundaries of time, space and human survival." },
  { id: 2, title: "DUNE: PART TWO", year: 2024, genre: "Adventure", rating: 8.5, type: "Movie", image: "https://image.tmdb.org/t/p/w500/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg", desc: "The journey of Paul Atreides continues across the desert planet." },
  { id: 3, title: "OPPENHEIMER", year: 2023, genre: "Drama", rating: 8.3, type: "Movie", image: "https://image.tmdb.org/t/p/w500/ptpr0kGAckfQkJeJIt8st5dglvd.jpg", desc: "The story of the scientist behind the atomic age." },
  { id: 4, title: "THE BATMAN", year: 2022, genre: "Action", rating: 7.8, type: "Movie", image: "https://image.tmdb.org/t/p/w500/74xTEgt7R36Fpooo50r9T25onhq.jpg", desc: "A dark detective story inside Gotham City." },
  { id: 5, title: "INCEPTION", year: 2010, genre: "Sci-Fi", rating: 8.8, type: "Movie", image: "https://image.tmdb.org/t/p/w500/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg", desc: "Enter a world where dreams become reality." },
  { id: 6, title: "JOKER", year: 2019, genre: "Drama", rating: 8.1, type: "Movie", image: "https://image.tmdb.org/t/p/w500/udDclJoHjfjb8Ekgsd4FDteOkCU.jpg", desc: "A character study of a man pushed to the edge." },
  { id: 7, title: "BREAKING BAD", year: 2008, genre: "Crime", rating: 9.5, type: "Series", image: "https://image.tmdb.org/t/p/w500/ztkUQFLlC19CCMYHW9o1zWhJRNq.jpg", desc: "An ordinary teacher enters an extraordinary criminal world." },
  { id: 8, title: "SHUTTER ISLAND", year: 2010, genre: "Thriller", rating: 8.2, type: "Movie", image: "https://image.tmdb.org/t/p/w500/4GDy0PHYX3VRXUtwK5ysFbg3kEx.jpg", desc: "Nothing is quite what it seems on this mysterious island." }
];

const API_KEY = import.meta.env.VITE_OMDB_API_KEY;
const genres = ["All", "Action", "Adventure", "Sci-Fi", "Drama", "Crime", "Thriller"];

function App() {
  const [page, setPage] = useState("Home");
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [editProfile, setEditProfile] = useState(false);
const [profileName, setProfileName] = useState("");
const [username, setUsername] = useState("");
const [bio, setBio] = useState("");
const [favoriteGenres, setFavoriteGenres] = useState([]);
const [profileSaving, setProfileSaving] = useState(false);
  useEffect(() => {
  supabase.auth.getUser().then(({ data }) => {
    setUser(data.user);
  });

  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((_event, session) => {
    setUser(session?.user ?? null);
  });

  return () => subscription.unsubscribe();
}, []);
  // Load user profile from Supabase
  useEffect(() => {
    const loadProfile = async () => {
      if (!user) {
        setProfile(null);
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();

      if (error) {
        console.error("Profile loading error:", error);
        return;
      }

      setProfile(data);
    };

    loadProfile();
  }, [user]);
    // Fill profile editing fields
  useEffect(() => {
    if (!user) return;

    setProfileName(
      profile?.full_name || user.user_metadata?.full_name || user.user_metadata?.name || ""
    );

    setUsername(profile?.username || "");
    setBio(profile?.bio || "");
    setFavoriteGenres(profile?.favorite_genres || []);
  }, [profile, user]);
  const [search, setSearch] = useState("");
  const [genre, setGenre] = useState("All");
  const [watchlist, setWatchlist] = useState([]);
  const [watched, setWatched] = useState([]);
  const [historyItems, setHistoryItems] = useState([]);
  const [selected, setSelected] = useState(null);
  const [movieDetails, setMovieDetails] = useState(null);
  const [tvShowDetails, setTvShowDetails] = useState(null);
  const [watchedEpisodes, setWatchedEpisodes] = useState([]);
  const [watchedSeasons, setWatchedSeasons] = useState([]);
  const [myRating, setMyRating] = useState("8");
  const [myReview, setMyReview] = useState("");
  const [savedReview, setSavedReview] = useState(null);
  const [reviewSaving, setReviewSaving] = useState(false);
  const [communityReviews, setCommunityReviews] = useState([]);
  const [reviewHistory, setReviewHistory] = useState([]);
  const [editingReview, setEditingReview] = useState(null);
  const [editRating, setEditRating] = useState(8);
  const [editText, setEditText] = useState("");


  // Load community ratings and reviews for the selected title.
  useEffect(() => {
    let active = true;
    const loadCommunityReviews = async () => {
      setCommunityReviews([]);
      if (!selected?.id) return;
      const { data, error } = await supabase
        .from("reviews")
        .select("rating, review, created_at")
        .eq("item_id", String(selected.id))
        .order("created_at", { ascending: false });
      if (error) {
        console.error("Community reviews loading error:", error);
        return;
      }
      if (active) setCommunityReviews(data || []);
    };
    loadCommunityReviews();
    return () => { active = false; };
  }, [selected]);
    // Load the current user's review history
  useEffect(() => {
    const loadReviewHistory = async () => {
      if (!user) {
        setReviewHistory([]);
        return;
      }

      const { data, error } = await supabase
        .from("reviews")
        .select("id, item_id, rating, review, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Review history loading error:", error);
        return;
      }

      setReviewHistory(data || []);
    };

    loadReviewHistory();
  }, [user]);

  // Load this user's rating and review for the selected title.
  useEffect(() => {
    let active = true;
    const loadReview = async () => {
      setSavedReview(null);
      setMyRating("8");
      setMyReview("");
      if (!user || !selected?.id) return;

      const { data, error } = await supabase
        .from("reviews")
        .select("rating, review, created_at")
        .eq("user_id", user.id)
        .eq("item_id", String(selected.id))
        .maybeSingle();

      if (error) {
        console.error("Review loading error:", error);
        return;
      }
      if (active && data) {
        setSavedReview(data);
        setMyRating(String(data.rating));
        setMyReview(data.review || "");
      }
    };
    loadReview();
    return () => { active = false; };
  }, [user, selected]);

  // Load the signed-in user's saved Library whenever their login session changes.
  useEffect(() => {
    let active = true;
    const loadWatchlist = async () => {
      if (!user) {
        setWatchlist([]);
        return;
      }
      const { data, error } = await supabase
        .from("watchlist")
        .select("item_id")
        .eq("user_id", user.id);
      if (error) {
        console.error("Watchlist loading error:", error);
        return;
      }
      if (active) setWatchlist((data || []).map((item) => String(item.item_id)));
    };
    loadWatchlist();
    return () => { active = false; };
  }, [user]);

  // Load persistent movie/series History and rebuild cards after login or refresh.
  useEffect(() => {
    let active = true;

    const loadHistory = async () => {
      if (!user) {
        setWatched([]);
        setHistoryItems([]);
        return;
      }

      const { data, error } = await supabase
        .from("watched_items")
        .select("item_id")
        .eq("user_id", user.id);

      if (error) {
        console.error("History loading error:", error);
        return;
      }

      const ids = (data || []).map((row) => String(row.item_id));
      if (active) setWatched(ids);

      const rebuiltItems = await Promise.all(ids.map(async (id) => {
        const localMovie = movies.find((movie) => String(movie.id) === id);
        if (localMovie) return { ...localMovie, source: "local" };

        if (id.startsWith("tvmaze-")) {
          const tvmazeId = id.replace("tvmaze-", "");
          try {
            const response = await fetch(`https://api.tvmaze.com/shows/${tvmazeId}`);
            if (!response.ok) return null;
            const show = await response.json();
            return {
              id,
              tvmazeId: show.id,
              title: show.name,
              year: show.premiered?.slice(0, 4) || "N/A",
              genre: "All",
              rating: show.rating?.average || "N/A",
              type: "series",
              source: "tvmaze",
              image: show.image?.medium || "",
              desc: show.summary || "Discover this series on HOLLY ROCK.",
            };
          } catch (fetchError) {
            console.error("History series loading error:", fetchError);
            return null;
          }
        }

        if (id.startsWith("tt")) {
          try {
            const response = await fetch(
              `https://www.omdbapi.com/?apikey=${API_KEY}&i=${encodeURIComponent(id)}`
            );
            const movie = await response.json();
            if (movie.Response !== "True") return null;
            return {
              id: movie.imdbID,
              title: movie.Title,
              year: movie.Year,
              genre: "All",
              rating: movie.imdbRating || "N/A",
              type: movie.Type,
              source: "omdb",
              image: movie.Poster !== "N/A" ? movie.Poster : "",
              desc: movie.Plot || "Discover this title on HOLLY ROCK.",
            };
          } catch (fetchError) {
            console.error("History movie loading error:", fetchError);
            return null;
          }
        }

        return null;
      }));

      if (active) setHistoryItems(rebuiltItems.filter(Boolean));
    };

    loadHistory();
    return () => { active = false; };
  }, [user]);

 const toggleEpisode = async (episodeId) => {
  if (!user) {
    alert("Please sign in first!");
    return;
  }

  const showId = String(selected.tvmazeId);
  const epId = String(episodeId);

  const { data: existing, error: fetchError } = await supabase
    .from("watched_episodes")
    .select("id")
    .eq("user_id", user.id)
    .eq("show_id", showId)
    .eq("episode_id", epId)
    .maybeSingle();

  if (fetchError) {
    console.error(fetchError);
    alert("Could not check episode status!");
    return;
  }

  if (existing) {
    const { error } = await supabase
      .from("watched_episodes")
      .delete()
      .eq("id", existing.id);

    if (error) {
      console.error(error);
      return;
    }

    setWatchedEpisodes((prev) =>
      prev.filter((id) => String(id) !== epId)
    );
  } else {
    const { error } = await supabase
      .from("watched_episodes")
      .insert({
        user_id: user.id,
        show_id: showId,
        episode_id: epId,
      });

    if (error) {
      console.error(error);
      return;
    }

    setWatchedEpisodes((prev) => [...prev, episodeId]);
  }
};
const toggleSeason = async (seasonNumber, episodes) => {
  if (!user || !selected || selected.source !== "tvmaze") {
    alert("Please sign in first!");
    return;
  }

  const seasonEpisodeIds = episodes
    .filter((episode) => episode.season === seasonNumber)
    .map((episode) => Number(episode.id));

  if (seasonEpisodeIds.length === 0) return;

  const currentWatched = new Set(watchedEpisodes.map(Number));
  const allWatched = seasonEpisodeIds.every((id) => currentWatched.has(id));
  const showId = String(selected.tvmazeId);

  if (allWatched) {
    const { error } = await supabase
      .from("watched_episodes")
      .delete()
      .eq("user_id", user.id)
      .eq("show_id", showId)
      .in("episode_id", seasonEpisodeIds.map(String));

    if (error) {
      console.error("Season update error:", error);
      alert("Could not update this season!");
      return;
    }
    setWatchedEpisodes((prev) =>
      prev.filter((id) => !seasonEpisodeIds.includes(Number(id)))
    );
  } else {
    const missingIds = seasonEpisodeIds.filter((id) => !currentWatched.has(id));
    if (missingIds.length > 0) {
      const rows = missingIds.map((episodeId) => ({
        user_id: user.id,
        show_id: showId,
        episode_id: String(episodeId),
      }));
      const { error } = await supabase.from("watched_episodes").insert(rows);
      if (error) {
        console.error("Season update error:", error);
        alert("Could not update this season!");
        return;
      }
    }
    setWatchedEpisodes((prev) =>
      [...new Set([...prev.map(Number), ...seasonEpisodeIds])]
    );
  }

  setWatchedSeasons((prev) =>
    allWatched
      ? prev.filter((number) => number !== seasonNumber)
      : [...new Set([...prev, seasonNumber])]
  );
};

useEffect(() => {
  const loadWatchedEpisodes = async () => {
    if (!user || !selected || selected.source !== "tvmaze") {
      setWatchedEpisodes([]);
      return;
    }

    const { data, error } = await supabase
      .from("watched_episodes")
      .select("episode_id")
      .eq("user_id", user.id)
      .eq("show_id", String(selected.tvmazeId));

    if (error) {
      console.error("Episode loading error:", error);
      return;
    }

    setWatchedEpisodes(data.map((item) => Number(item.episode_id)));
  };

  loadWatchedEpisodes();
}, [user, selected]);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [apiMovies, setApiMovies] = useState([]);
  const [tvShows, setTvShows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [homeMovies, setHomeMovies] = useState(movies);
  const [homePage, setHomePage] = useState(1);
  const [homeLoading, setHomeLoading] = useState(false);
  const [homeHasMore, setHomeHasMore] = useState(true);
  useEffect(() => {
  if (!search.trim()) {
    setApiMovies([]);
    setError("");
    return;
  }

  const timer = setTimeout(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `https://www.omdbapi.com/?apikey=${API_KEY}&s=${encodeURIComponent(search)}`
      );

      const data = await response.json();

      if (data.Response === "True") {
        setApiMovies(data.Search);
      } else {
        setApiMovies([]);
        setError(data.Error);
      }
    } catch {
      setError("Something went wrong!");
    } finally {
      setLoading(false);
    }
  }, 500);

  return () => clearTimeout(timer);
}, [search]);

useEffect(() => {
  if (!search.trim()) {
    setTvShows([]);
    return;
  }

  const timer = setTimeout(async () => {
    try {
      const response = await fetch(
        `https://api.tvmaze.com/search/shows?q=${encodeURIComponent(search)}`
      );

      const data = await response.json();
      setTvShows(data);
    } catch (error) {
      console.error("TVmaze error:", error);
    }
  }, 500);

  return () => clearTimeout(timer);
}, [search]);
useEffect(() => {
  if (!selected?.id) {
    setMovieDetails(null);
    return;
  }
setTvShowDetails(null);
if (selected.source === "tvmaze") {
  setMovieDetails(null);
  const fetchTvDetails = async () => {
    setDetailsLoading(true);

    try {
      const response = await fetch(
        `https://api.tvmaze.com/shows/${selected.tvmazeId}?embed=episodes`
      );

      const data = await response.json();
      setTvShowDetails(data);
    } catch (error) {
      console.error("TV Details error:", error);
    } finally {
      setDetailsLoading(false);
    }
  };

  fetchTvDetails();
  return;
}
  const fetchDetails = async () => {
    setDetailsLoading(true);

    try {
      const response = await fetch(
        `https://www.omdbapi.com/?apikey=${API_KEY}&i=${selected.id}&plot=full`
      );

      const data = await response.json();

      if (data.Response === "True") {
        setMovieDetails(data);
      }
    } catch (error) {
      console.error("Details error:", error);
    } finally {
      setDetailsLoading(false);
    }
  };

  fetchDetails();
}, [selected]);
  useEffect(() => {
  if (!API_KEY) return;

  let cancelled = false;

  const loadHomeMovies = async () => {
    setHomeLoading(true);

    try {
      const response = await fetch(
        `https://www.omdbapi.com/?apikey=${API_KEY}&s=the&type=movie&page=${homePage}`
      );

      const data = await response.json();

      if (cancelled) return;

      if (data.Response === "True") {
        const newMovies = data.Search.map(movie => ({
          id: movie.imdbID,
          title: movie.Title,
          year: movie.Year,
          genre: "All",
          rating: "N/A",
          type: movie.Type,
          source: "omdb",
          image: movie.Poster !== "N/A" ? movie.Poster : "",
          desc: "Discover this title on HOLLY ROCK."
        }));

        setHomeMovies(prev => {
          const existingIds = new Set(prev.map(movie => String(movie.id)));
          return [
            ...prev,
            ...newMovies.filter(movie => !existingIds.has(String(movie.id)))
          ];
        });

        if (homePage * 10 >= Number(data.totalResults)) {
          setHomeHasMore(false);
        }
      } else {
        setHomeHasMore(false);
      }
    } catch (error) {
      console.error("Homepage movies error:", error);
    } finally {
      if (!cancelled) setHomeLoading(false);
    }
  };

  loadHomeMovies();

  return () => {
    cancelled = true;
  };
}, [homePage]);
  useEffect(() => {
  const handleScroll = () => {
    if (
      page === "Home" &&
      !search.trim() &&
      !homeLoading &&
      homeHasMore &&
      window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 500
    ) {
      setHomePage(prev => prev + 1);
    }
  };

  window.addEventListener("scroll", handleScroll);

  return () => {
    window.removeEventListener("scroll", handleScroll);
  };
}, [page, search, homeLoading, homeHasMore]);
  const filtered = useMemo(() => {
  let result = search.trim()
  ? [
      ...apiMovies.map(movie => ({
        id: movie.imdbID,
        title: movie.Title,
        year: movie.Year,
        genre: "All",
        rating: "N/A",
        type: movie.Type,
        source: "omdb",
        image: movie.Poster !== "N/A" ? movie.Poster : "",
        desc: "Discover this title on HOLLY ROCK."
      })),

      ...tvShows.map(item => ({
        id: `tvmaze-${item.show.id}`,
        tvmazeId: item.show.id,
        title: item.show.name,
        year: item.show.premiered?.slice(0, 4) || "N/A",
        genre: "All",
        rating: item.show.rating?.average || "N/A",
        type: "series",
        source: "tvmaze",
        image: item.show.image?.medium || "",
        desc: item.show.summary || "Discover this series on HOLLY ROCK."
      }))
    ]
  : page === "History" ? historyItems : page === "Library" ? movies : homeMovies;

    if (page === "Library") {
      result = result.filter(m => watchlist.some((id) => String(id) === String(m.id)));
    } else if (page === "History") {
      result = result.filter(m => watched.some((id) => String(id) === String(m.id)));
    }

    return result.filter(m =>
      m.title.toLowerCase().includes(search.toLowerCase()) &&
      (genre === "All" || m.genre === genre)
    );
  }, [page, search, genre, watchlist, watched, historyItems, apiMovies, tvShows, homeMovies]);

 const toggleWatchlist = async (id) => {
  if (!user) {
    alert("Please login with Google first!");
    return;
  }

  const normalizedId = String(id);
   const isSaved = watchlist.some((itemId) => String(itemId) === normalizedId);

  if (isSaved) {
    const { error } = await supabase
      .from("watchlist")
      .delete()
      .eq("user_id", user.id)
      .eq("item_id", normalizedId);

    if (error) {
      console.error("Watchlist Error:", error);
      alert("Could not remove from Library!");
      return;
    }

    setWatchlist((old) => old.filter((x) => String(x) !== normalizedId));
  } else {
    const { error } = await supabase
      .from("watchlist")
      .insert({
        user_id: user.id,
        item_id: normalizedId,
      });

    if (error) {
      console.error("Watchlist Error:", error);
      alert("Could not add to Library!");
      return;
    }

    setWatchlist((old) => [...old, normalizedId]);
  }
};

  const toggleWatched = async (id, item) => {
    if (!user) {
      alert("Please login with Google first!");
      return;
    }

    const normalizedId = String(id);
    const isWatched = watched.some((itemId) => String(itemId) === normalizedId);

    if (isWatched) {
      const { error } = await supabase
        .from("watched_items")
        .delete()
        .eq("user_id", user.id)
        .eq("item_id", normalizedId);

      if (error) {
        console.error("History remove error:", error);
        alert("Could not remove from History!");
        return;
      }

      setWatched((old) => old.filter((itemId) => String(itemId) !== normalizedId));
      setHistoryItems((old) => old.filter((movie) => String(movie.id) !== normalizedId));
    } else {
      const { error } = await supabase
        .from("watched_items")
        .insert({ user_id: user.id, item_id: normalizedId });

      if (error) {
        console.error("History save error:", error);
        alert("Could not save to History!");
        return;
      }

      setWatched((old) => [...old, normalizedId]);
      if (item) {
        setHistoryItems((old) =>
          old.some((movie) => String(movie.id) === normalizedId) ? old : [...old, item]
        );
      }
    }
  };

  const saveReview = async () => {
    if (!user) {
      alert("Please login with Google first!");
      return;
    }
    if (!selected?.id) return;

    setReviewSaving(true);
    const reviewData = {
      user_id: user.id,
      item_id: String(selected.id),
      rating: Number(myRating),
      review: myReview.trim(),
    };

    const { data, error } = await supabase
      .from("reviews")
      .upsert(reviewData, { onConflict: "user_id,item_id" })
      .select("rating, review, created_at")
      .single();

    setReviewSaving(false);
    if (error) {
      console.error("Review save error:", error);
      alert("Could not save your rating and review!");
      return;
    }
    setSavedReview(data);
    setCommunityReviews((old) => [data, ...old.filter((item) => item.created_at !== data.created_at)]);
    const { data: refreshedReviews, error: refreshError } = await supabase
      .from("reviews")
      .select("rating, review, created_at")
      .eq("item_id", String(selected.id))
      .order("created_at", { ascending: false });
    if (!refreshError) setCommunityReviews(refreshedReviews || []);
    alert("Your rating and review have been saved!");
  };
    // Upload profile avatar
  const uploadAvatar = async (event) => {
    const file = event.target.files[0];

    if (!file || !user) return;

    if (file.size > 2 * 1024 * 1024) {
      alert("Image must be smaller than 2 MB!");
      return;
    }

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      alert("Only JPG, PNG and WEBP images are allowed!");
      return;
    }

    setProfileSaving(true);

    const filePath = `${user.id}/${Date.now()}-${file.name}`;

    const { error: uploadError } = await supabase.storage
      .from("avatars")
      .upload(filePath, file);

    if (uploadError) {
      console.error(uploadError);
      alert("Avatar upload failed!");
      setProfileSaving(false);
      return;
    }

    const { data: publicUrl } = supabase.storage
      .from("avatars")
      .getPublicUrl(filePath);

    const { error: updateError } = await supabase
      .from("profiles")
      .update({ avatar_url: publicUrl.publicUrl })
      .eq("id", user.id);

    setProfileSaving(false);

    if (updateError) {
      console.error(updateError);
      alert("Could not save avatar!");
      return;
    }

    setProfile((prev) => ({
      ...prev,
      avatar_url: publicUrl.publicUrl,
    }));

    alert("Profile photo updated successfully!");
  };
  // Save user profile to Supabase
  const saveProfile = async () => {
    if (!user) {
      alert("Please sign in first!");
      return;
    }

    if (!username.trim()) {
      alert("Please enter a username!");
      return;
    }

    setProfileSaving(true);

    const { data, error } = await supabase
      .from("profiles")
      .upsert({
        id: user.id,
        full_name: profileName.trim(),
        username: username.trim(),
        bio: bio.trim(),
        favorite_genres: favoriteGenres,
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    setProfileSaving(false);

    if (error) {
      console.error("Profile save error:", error);
      alert(
        error.code === "23505"
          ? "This username is already taken!"
          : "Could not save profile!"
      );
      return;
    }

    setProfile(data);
    setEditProfile(false);
    alert("Profile saved successfully!");
  };
    // Update existing review
  const updateReview = async () => {
    if (!editingReview || !user) return;

    const { error } = await supabase
      .from("reviews")
      .update({
        rating: Number(editRating),
        review: editText.trim(),
      })
      .eq("id", editingReview.id)
      .eq("user_id", user.id);

    if (error) {
      console.error("Review update error:", error);
      alert("Could not update review!");
      return;
    }

    setReviewHistory((prev) =>
      prev.map((item) =>
        item.id === editingReview.id
          ? { ...item, rating: Number(editRating), review: editText.trim() }
          : item
      )
    );

    setEditingReview(null);
    alert("Review updated successfully!");
  };

  // Delete existing review
  const deleteReview = async (reviewId) => {
    if (!window.confirm("Are you sure you want to delete this review?")) {
      return;
    }

    const { error } = await supabase
      .from("reviews")
      .delete()
      .eq("id", reviewId)
      .eq("user_id", user.id);

    if (error) {
      console.error("Review delete error:", error);
      alert("Could not delete review!");
      return;
    }

    setReviewHistory((prev) =>
      prev.filter((item) => item.id !== reviewId)
    );

    alert("Review deleted successfully!");
  };
  const changePage = (name) => {
    setPage(name);
    setSearch("");
    setGenre("All");
    setSelected(null);
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand" onClick={() => changePage("Home")}>
          HOLLY<span>ROCK</span><i>.</i>
        </button>

        <nav className="navigation">
        {["Home", "Discover", "Library", "History", "About", ...(user ? ["Profile"] : [])].map(item => (
            <button
              key={item}
              className={page === item ? "nav-link active" : "nav-link"}
              onClick={() => changePage(item)}
            >
              {item}
              {item === "Library" && <small>{watchlist.length}</small>}
            </button>
          ))}
        </nav>

        <div className="profile">
          <span className="status-dot"></span>
          {user ? (
  <>
    <span>{user.email}</span>
    <button onClick={signOut}>LOGOUT</button>
  </>
) : (
  <button onClick={signInWithGoogle}>
    SIGN IN WITH GOOGLE
  </button>
)}
        </div>
      </header>

      <main>        {page === "Profile" && (
          <section className="catalog">
            <div className="section-heading">
              <div>
                <div className="eyebrow"><span></span> YOUR ACCOUNT</div>
                <h2>MY PROFILE<i>.</i></h2>
              </div>
            </div>

            <div style={{ maxWidth: "600px", margin: "30px auto" }}>
                            <div style={{ marginBottom: "25px" }}>
                <img
                  src={
                    profile?.avatar_url ||
                    user?.user_metadata?.avatar_url ||
                    user?.user_metadata?.picture ||
                    ""
                  }
                  alt="Profile Avatar"
                  style={{
                    width: "110px",
                    height: "110px",
                    borderRadius: "50%",
                    objectFit: "cover",
                    border: "3px solid #dc7656",
                    marginBottom: "12px"
                  }}
                />

                <label htmlFor="avatar-upload">
                  CHANGE PROFILE PHOTO
                </label>

                <input
                  id="avatar-upload"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={uploadAvatar}
                  disabled={profileSaving}
                />
              </div>
              <h3>{profileName || "HOLLY ROCK MEMBER"}</h3>
              <p>{user?.email}</p>

              <label>Full Name</label>
              <input
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                placeholder="Enter your full name"
              />

              <label>Username</label>
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Choose a username"
              />

              <label>Bio</label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell us about yourself"
                rows={4}
              />

              <label>Favourite Genres</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", margin: "15px 0" }}>
                {["Action", "Adventure", "Sci-Fi", "Drama", "Crime", "Thriller", "Comedy", "Horror", "Romance", "Animation", "Documentary"].map((g) => (
                  <button
                    key={g}
                    className={favoriteGenres.includes(g) ? "genre active-genre" : "genre"}
                    onClick={() =>
                      setFavoriteGenres((prev) =>
                        prev.includes(g)
                          ? prev.filter((item) => item !== g)
                          : [...prev, g]
                      )
                    }
                  >
                    {g}
                  </button>
                ))}
              </div>

              <button
                className="primary-button"
                onClick={saveProfile}
                disabled={profileSaving}
              >
                {profileSaving ? "SAVING..." : "SAVE PROFILE ↗"}
              </button>
            </div>
                    {/* MY REVIEW HISTORY */}
        <div style={{ maxWidth: "800px", margin: "50px auto 20px" }}>
          <div className="section-heading">
            <div>
              <div className="eyebrow">
                <span></span> YOUR ACTIVITY
              </div>
              <h2>MY REVIEWS<i>.</i></h2>
            </div>
          </div>

          {reviewHistory.length === 0 ? (
            <p style={{ opacity: 0.6, marginTop: "20px" }}>
              You haven't written any reviews yet.
            </p>
          ) : (
            reviewHistory.map((item) => (
              <div
                key={item.id}
                style={{
                  padding: "20px",
                  marginTop: "15px",
                  background: "#171717",
                  border: "1px solid rgba(255,255,255,0.12)",
                  borderRadius: "10px"
                }}
              >
                <h3>
  {movies.find(
    (movie) => String(movie.id) === String(item.item_id)
  )?.title || item.item_id}
</h3>
                <p style={{ color: "#dc7656", margin: "10px 0" }}>
                  Your Rating: {item.rating}/10
                </p>
                <p>{item.review || "No written review."}</p>
                <small style={{ opacity: 0.5 }}>
                  {new Date(item.created_at).toLocaleDateString()}
                </small>
                <div style={{ display: "flex", gap: "10px", marginTop: "18px" }}>
  <button
    className="primary-button"
    onClick={() => {
      setEditingReview(item);
      setEditRating(item.rating);
      setEditText(item.review || "");
    }}
  >
    EDIT REVIEW
  </button>

  <button
    className="primary-button"
    onClick={() => deleteReview(item.id)}
    style={{ background: "#a83232" }}
  >
    DELETE
  </button>
</div>

{editingReview?.id === item.id && (
  <div style={{ marginTop: "20px" }}>
    <label>Rating (1-10)</label>
    <input
      type="number"
      min="1"
      max="10"
      value={editRating}
      onChange={(e) => setEditRating(e.target.value)}
    />

    <label>Edit Your Review</label>
    <textarea
      rows={4}
      value={editText}
      onChange={(e) => setEditText(e.target.value)}
    />

    <button
      className="primary-button"
      onClick={updateReview}
    >
      SAVE CHANGES
    </button>

    <button
      onClick={() => setEditingReview(null)}
      style={{ marginLeft: "10px" }}
    >
      CANCEL
    </button>
  </div>
)}
              </div>
            ))
          )}
        </div>
          </section>
        )}
{page === "About" && (
  <section className="catalog">
    <div className="section-heading">
      <div>
        <div className="eyebrow">
          <span></span> OUR STORY
        </div>
        <h2>ABOUT HOLLY ROCK<i>.</i></h2>
      </div>
    </div>

    <div style={{ maxWidth: "800px", margin: "30px auto" }}>
      <h2>More Than Just Movies.</h2>

      <p style={{ marginTop: "20px", lineHeight: "1.8" }}>
        HOLLY ROCK is a movie and series discovery platform
        designed for people who love cinema.
        Discover movies, explore series, track your watch history,
        create your watchlist and share your reviews.
      </p>

      <h3 style={{ marginTop: "35px" }}>OUR VISION</h3>

      <p style={{ marginTop: "12px", lineHeight: "1.8" }}>
        Our vision is to create a complete personal entertainment
        platform for movie and series lovers around the world.
      </p>

      <h3 style={{ marginTop: "35px" }}>FOUNDER & DEVELOPER</h3>

      <p style={{ marginTop: "12px" }}>
        Esakki Durai
      </p>

      <p style={{ marginTop: "10px", opacity: 0.7 }}>
        Founder and Developer of HOLLY ROCK.
      </p>
    </div>
  </section>
)}
        {page === "Home" && (
          <section className="hero">
            <div className="hero-copy">
              <div className="eyebrow"><span></span> THE WORLD OF CINEMA</div>
              <h1>MORE THAN<br />JUST <em>MOVIES.</em></h1>
              <p>
                Discover stories. Track your journey.
                Build your personal world of entertainment.
              </p>
              <button className="primary-button" onClick={() => changePage("Discover")}>
                EXPLORE CINEMA <span>↗</span>
              </button>
              <div className="hero-index">01 / 04 — YOUR CINEMA UNIVERSE</div>
            </div>

            <div className="hero-art">
              <div className="hero-image">
                <img src={movies[0].image} alt="Interstellar" />
              </div>
              <div className="hero-stamp">HR<br /><span>FILM<br />CULTURE</span></div>
              <div className="hero-caption">
                <span>FEATURED FILM / 001</span>
                <strong>INTERSTELLAR</strong>
                <span>2014 · SCI-FI · 8.7 / 10</span>
              </div>
            </div>
          </section>
        )}

        <section className="catalog">
          <div className="section-heading">
            <div>
              <div className="eyebrow"><span></span> YOUR NEXT OBSESSION</div>
              <h2>
                {page === "Home" ? "NOW SHOWING" :
                 page === "Discover" ? "DISCOVER" :
                 page === "Library" ? "YOUR LIBRARY" : "WATCH HISTORY"}
                <i>.</i>
              </h2>
            </div>
            <span className="count-label">{filtered.length} TITLES</span>
          </div>

          <div className="search-row">
            <div className="search-box">
              <span>⌕</span>
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search films, series..."
              />
              <kbd>SEARCH</kbd>
            </div>
            <div className="filter-label">FILTER /</div>
            <div className="genre-list">
              {genres.map(g => (
                <button
                  key={g}
                  className={genre === g ? "genre active-genre" : "genre"}
                  onClick={() => setGenre(g)}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <div className="movie-grid">
            {filtered.map((movie, index) => (
              <article className="movie-card" key={movie.id}>
                <div className="poster-wrap" onClick={() => setSelected(movie)}>
                  <img src={movie.image} alt={movie.title} />
                  <span className="poster-number">0{index + 1}</span>
                  <span className="poster-rating">★ {movie.rating}</span>
                  <span className="poster-type">{movie.type}</span>
                </div>
                <div className="movie-info">
                  <div>
                    <h3>{movie.title}</h3>
                    <p>{movie.year} <span>·</span> {movie.genre}</p>
                  </div>
                  <button
                    className={watchlist.some((id) => String(id) === String(movie.id)) ? "save-button saved" : "save-button"}
                    onClick={() => toggleWatchlist(movie.id)}
                    title="Toggle watchlist"
                  >
                    {watchlist.some((id) => String(id) === String(movie.id)) ? "✓" : "+"}
                  </button>
                </div>
                <button
                  className={watched.some((id) => String(id) === String(movie.id)) ? "watched-button is-watched" : "watched-button"}
                  onClick={() => toggleWatched(movie.id, movie)}
                >
                  {watched.some((id) => String(id) === String(movie.id)) ? "✓ WATCHED" : "MARK AS WATCHED"}
                </button>
              </article>
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="empty-state">
              <span>✳</span>
              <h3>NOTHING HERE. YET.</h3>
              <p>Try another search or explore more titles.</p>
              <button onClick={() => {setSearch(""); setGenre("All");}}>
                CLEAR FILTERS
              </button>
            </div>
          )}
        </section>

        <footer className="footer">
          <div className="footer-brand">HOLLY<span>ROCK</span><i>.</i></div>
          <p>BUILT FOR THE LOVE OF CINEMA.</p>
          <span>© 2026 HOLLY ROCK · ALL STORIES MATTER.</span>
          <button onClick={() => changePage("Home")}>BACK TO TOP ↑</button>
        </footer>
      </main>

      {selected && (
        <div className="modal-backdrop" onClick={() => setSelected(null)}>
          <section className="movie-modal" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelected(null)}>✕</button>
            <img src={selected.image} alt={selected.title} />
            <div className="modal-copy">
              <div className="eyebrow">HOLLY ROCK / TITLE DETAILS</div>
              <h2>{selected.title}</h2>
              {detailsLoading ? (
  <p>Loading details...</p>
) : selected.source === "tvmaze" && tvShowDetails ? (
  <>
    <p>
      {tvShowDetails.summary?.replace(/<[^>]*>/g, "")}
    </p>

    <p>Language: {tvShowDetails.language}</p>
    <p>Genres: {tvShowDetails.genres?.join(", ")}</p>
    <p>Status: {tvShowDetails.status}</p>
    <p>Rating: ★ {tvShowDetails.rating?.average || "N/A"}</p>
<h3>Seasons & Episodes</h3>

{[...new Set(
  tvShowDetails._embedded?.episodes?.map(ep => ep.season)
)].sort((a, b) => a - b).map(seasonNumber => {

  const seasonEpisodes = tvShowDetails._embedded.episodes.filter(
    ep => ep.season === seasonNumber
  );

  const allWatched = seasonEpisodes.every(ep =>
    watchedEpisodes.includes(ep.id)
  );

  return (
    <div key={seasonNumber}>
      <h3>Season {seasonNumber}</h3>

      <p>
        {seasonEpisodes.filter(ep =>
          watchedEpisodes.includes(ep.id)
        ).length} / {seasonEpisodes.length} Episodes Watched
      </p>

      <button onClick={() =>
        toggleSeason(seasonNumber, seasonEpisodes)
      }>
        {allWatched ? "✓ Season Watched" : "Mark Season as Watched"}
      </button>

      {seasonEpisodes.map(episode => (
        <div key={episode.id}>
          <p>
            Episode {episode.number} — {episode.name}
          </p>

          <button onClick={() => toggleEpisode(episode.id)}>
            {watchedEpisodes.includes(episode.id)
              ? "✓ Watched"
              : "Mark as Watched"}
          </button>
        </div>
      ))}
    </div>
  );
})}
  </>
) : movieDetails ? (
  <>
    <p>{movieDetails.Plot}</p>
    <p>Director: {movieDetails.Director}</p>
    <p>Cast: {movieDetails.Actors}</p>
    <p>Runtime: {movieDetails.Runtime}</p>
    <p>IMDb Rating: ★ {movieDetails.imdbRating}/10</p>
    <p>Metascore: {movieDetails.Metascore}</p>
    <p>Released: {movieDetails.Released}</p>
    <p>Genre: {movieDetails.Genre}</p>
  </>
) : (
  <p>{selected.desc}</p>
)}
              <div className="modal-meta">
                {movieDetails ? (
  <>
    {movieDetails.Released} · ★ {movieDetails.imdbRating} · IMDb {movieDetails.imdbVotes} votes
  </>
) : (
  `${selected.year} · ${selected.genre} · ★ ${selected.rating}`
)}
              </div>
              <button className="primary-button" onClick={() => toggleWatchlist(selected.id)}>
                {watchlist.some((id) => String(id) === String(selected.id)) ? "REMOVE FROM LIBRARY" : "ADD TO LIBRARY"} ↗
              </button>
              <button className="watched-button" onClick={() => toggleWatched(selected.id, selected)}>
                {watched.some((id) => String(id) === String(selected.id)) ? "✓ WATCHED" : "MARK AS WATCHED"}
              </button>

              <div className="review-panel" style={{ marginTop: "28px", paddingTop: "20px", borderTop: "1px solid rgba(255,255,255,0.15)" }}>
                <h3>YOUR RATING & REVIEW</h3>
                <label htmlFor="holly-rating">Your rating (1–10)</label>
                <select
                  id="holly-rating"
                  value={myRating}
                  onChange={(event) => setMyRating(event.target.value)}
                  style={{ display: "block", margin: "8px 0 16px", padding: "10px", background: "#171717", color: "white", border: "1px solid #555", borderRadius: "8px" }}
                >
                  {[10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map((value) => (
                    <option key={value} value={value}>{value} / 10</option>
                  ))}
                </select>
                <label htmlFor="holly-review">Your review</label>
                <textarea
                  id="holly-review"
                  value={myReview}
                  onChange={(event) => setMyReview(event.target.value)}
                  placeholder="Write what you thought about this title..."
                  rows={4}
                  style={{ display: "block", width: "100%", boxSizing: "border-box", margin: "8px 0 14px", padding: "12px", background: "#171717", color: "white", border: "1px solid #555", borderRadius: "8px", resize: "vertical" }}
                />
                <button className="primary-button" onClick={saveReview} disabled={reviewSaving}>
                  {reviewSaving ? "SAVING..." : savedReview ? "UPDATE MY REVIEW" : "SAVE RATING & REVIEW"}
                </button>
                {savedReview && (
                  <p style={{ marginTop: "10px" }}>
                    ✓ Your saved rating: {savedReview.rating}/10
                  </p>
                )}

                <div className="community-reviews" style={{ marginTop: "28px", paddingTop: "20px", borderTop: "1px solid rgba(255,255,255,0.15)" }}>
                  <h3>COMMUNITY REVIEWS</h3>
                  <div style={{ display: "flex", gap: "22px", flexWrap: "wrap", alignItems: "center", margin: "12px 0 18px" }}>
                    <div>
                      <small style={{ opacity: 0.7, display: "block" }}>HOLLY ROCK COMMUNITY RATING</small>
                      <strong style={{ fontSize: "28px" }}>
                        {communityReviews.length
                          ? (communityReviews.reduce((sum, item) => sum + Number(item.rating || 0), 0) / communityReviews.length).toFixed(1)
                          : "—"}
                        <span style={{ fontSize: "14px", opacity: 0.7 }}> / 10</span>
                      </strong>
                    </div>
                    <div>
                      <small style={{ opacity: 0.7, display: "block" }}>TOTAL REVIEWS</small>
                      <strong style={{ fontSize: "28px" }}>{communityReviews.length}</strong>
                    </div>
                    <div>
                      <small style={{ opacity: 0.7, display: "block" }}>IMDb RATING</small>
                      <strong style={{ fontSize: "28px" }}>
                        {selected.source === "omdb" && movieDetails?.imdbRating
                          ? movieDetails.imdbRating
                          : selected.source === "tvmaze" && tvShowDetails?.rating?.average
                            ? tvShowDetails.rating.average
                            : selected.rating || "N/A"}
                        <span style={{ fontSize: "14px", opacity: 0.7 }}> / 10</span>
                      </strong>
                    </div>
                  </div>
                  {communityReviews.length === 0 ? (
                    <p>Be the first to review this title.</p>
                  ) : (
                    communityReviews.map((review, index) => (
                      <article key={`${review.created_at}-${index}`} style={{ padding: "14px 0", borderBottom: "1px solid rgba(255,255,255,0.12)" }}>
                        <strong>HOLLY ROCK MEMBER</strong>
                        <p style={{ margin: "6px 0" }}>★ {review.rating}/10</p>
                        {review.review && <p style={{ whiteSpace: "pre-wrap", margin: 0 }}>{review.review}</p>}
                        <small style={{ opacity: 0.65 }}>
                          {review.created_at ? new Date(review.created_at).toLocaleDateString() : ""}
                        </small>
                      </article>
                    ))
                  )}
                </div>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default App;
