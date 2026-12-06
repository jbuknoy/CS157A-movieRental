# JSON API

All paths start with `/api/` and end with `/`. Write requests use `Content-Type: application/json`. Fetch `GET auth/session/` first and send its `csrfToken` as `X-CSRFToken` on every POST/PUT/DELETE; keep the session cookie. Login, registration and logout return a fresh token. Amounts and ratings use decimal strings; dates use `YYYY-MM-DD`.

| Route | Methods | Access / request |
| --- | --- | --- |
| `auth/session/` | GET | Public; returns `user` or null and CSRF token |
| `auth/register/` | POST | Public; first_name, last_name, email, password; always creates a member |
| `auth/login/` | POST | Public; email, password, role (`member` or `staff`) |
| `auth/logout/` | POST | Clear session |
| `movies/` | GET | Public; optional search, available=true, sort=rating-asc/rating-desc/title |
| `movies/` | POST | Staff; all movie fields |
| `movies/{id}/` | GET / PUT / DELETE | Public read; staff write/delete; rental history prevents deletion |
| `movies/{id}/reviews/` | GET / PUT / DELETE | Public read; members put `{rating: "8.5"}` or delete their own review |
| `rentals/` | GET / POST | Member's history / `{movie_id: 1}` |
| `rentals/{id}/return/` | POST | Member's own rental; `{}`; repeat calls are safe |
| `fees/` | GET | Member's fees and total_owed; refreshes accrued charges |
| `fees/{id}/pay/` | POST | Member's own fee; `{amount: "1.25"}` |
| `staff/members/` | GET / POST | Staff directory / create member |
| `staff/members/{id}/` | PUT / DELETE | Staff update profile (optional new password) / deactivate after settlement |
| `staff/accounts/` | GET | Staff-only staff directory |
| `staff/rentals/` | GET | Staff-only history; `active=true` filters current rentals |

Movie fields: `movie_title`, `description`, `director`, `lead_actor`, `release_year`, `rental_price`, `copies_available`. Copies available excludes copies already rented. PUT submits all editable fields. Account identifiers, roles, password hashes, payment totals and rental dates cannot be assigned through ordinary client forms.

Errors return `{ "error": "Message" }`: 400 invalid input; 401 missing/invalid login; 403 role/CSRF denial; 404 missing or unowned record; 405 unsupported method; 409 inventory/uniqueness/history conflict; 415 wrong content type; 429 repeated failed login attempts. Login throttling is per email, role and IP in the local process cache.

Passwords are checked using Django's hashers, never compared as plaintext in SQL. The frontend role is presentation state; every restricted endpoint enforces server-side permissions. Password changes, removal and logout invalidate access.

Movies include rental_days (1 to 365, default 7). Reviews accept and return optional review_text (maximum 2000 characters). Changing a movie duration preserves existing rental due dates.
