# Movie Rental Service: Front End

React + Tailwind CSS (Vite).

## Run

```
npm install
npm run dev
```

Requires Node.js 18 or newer.

## Project structure

```
src/
  components/   NavBar, MovieList, MovieCard, MovieDetail, RatingBadge
  pages/        MemberHome, StaffHome
  data/         placeholderMovies.js (test data)
  utils/        filterMovies.js (search and sort logic), rentals.js (rental logic)
```

## Completed

- [x] Tailwind CSS installed and configured (`tailwind.config.js`, `postcss.config.js`, `src/index.css`)
- [x] Basic navigation bar on the Member and Staff landing pages, with a temporary Member/Staff switcher
- [x] Movie list component using placeholder data
- [x] Simple layout: navigation bar on top, movie list below
- [x] Movies shown as cards in a responsive grid
- [x] Movie details on each card: description, director, lead actor and release year
- [x] Movie detail view: click a card to see the full details, with a Back button
- [x] Search by title, director or lead actor, and sorting by title or release year
- [x] Show each movie's average rating (placeholder data) and add a "Highest rated" sort option
- [x] API layer (`src/api/movies.js`): components load movies through `getMovies()`, so connecting the backend only changes that file
- [x] Rent button for Members 
- [x] Review form for Members in the movie detail view: rating from 1.0 to 10.0 with validation and an optional comment (placeholder in `src/api/reviews.js`), updating the average rating
- [x] Member rentals page (`My rentals` tab): rentals with due dates, status and late fees (placeholder in `src/api/rentals.js`, fee rules in `src/utils/lateFee.js`)
- [x] Staff inventory page (available vs. rented out, with due dates) and an Add member form with validation (placeholders in `src/api/inventory.js` and `src/api/members.js`)
- [x] Login page with Member and Staff roles, replacing the temporary switcher in the navigation bar

## Planned

- [ ] Connect to the backend: replace `placeholderMovies.js` with API calls, and rename `leadActor` to match the database column `lead_actor`

## Optional

- [ ] UI refinement (themes, fonts) if time allows once the app is functional
- [ ] Add different coloration (red, yellow, green) based on average rating