// Filters movies by a search term (title, director or lead actor)
// and sorts them by the chosen option. Returns a new array.
export const SORT_OPTIONS = [
  { value: "title-asc", label: "Title (A-Z)" },
  { value: "title-desc", label: "Title (Z-A)" },
  { value: "year-desc", label: "Newest first" },
  { value: "year-asc", label: "Oldest first" },
];

export function filterAndSortMovies(movies, search, sortBy) {
  const term = search.trim().toLowerCase();

  const filtered = term
    ? movies.filter((m) =>
        [m.title, m.director, m.leadActor].some((field) =>
          String(field ?? "").toLowerCase().includes(term)
        )
      )
    : [...movies];

  switch (sortBy) {
    case "title-desc":
      return filtered.sort((a, b) => b.title.localeCompare(a.title));
    case "year-desc":
      return filtered.sort((a, b) => b.releaseYear - a.releaseYear);
    case "year-asc":
      return filtered.sort((a, b) => a.releaseYear - b.releaseYear);
    case "title-asc":
    default:
      return filtered.sort((a, b) => a.title.localeCompare(b.title));
  }
}