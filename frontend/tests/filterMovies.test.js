import assert from "node:assert/strict";
import test from "node:test";
import { filterAndSortMovies } from "../src/utils/filterMovies.js";

test("rating sorts keep unrated movies last without mutating the catalog", () => {
  const movies = [{ title: "Unrated", averageRating: null }, { title: "High", averageRating: 9 }, { title: "Low", averageRating: 2 }];
  assert.deepEqual(filterAndSortMovies(movies, "", "rating-asc").map((m) => m.title), ["Low", "High", "Unrated"]);
  assert.deepEqual(filterAndSortMovies(movies, "", "rating-desc").map((m) => m.title), ["High", "Low", "Unrated"]);
  assert.equal(movies[0].title, "Unrated");
});

test("search matches title, director and lead actor ignoring case and whitespace", () => {
  const movie = { title: "Arrival", director: "Denis Villeneuve", leadActor: "Amy Adams" };
  for (const term of [" ARRIVAL ", "villeneuve", "AMY"]) assert.deepEqual(filterAndSortMovies([movie], term, "title-asc"), [movie]);
  assert.deepEqual(filterAndSortMovies([movie], "missing", "title-asc"), []);
});
