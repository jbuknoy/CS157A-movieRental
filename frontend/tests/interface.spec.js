import { test, expect } from "@playwright/test";

const movies = [
  { movie_id: 1, movie_title: "Arrival", description: "A linguist deciphers an unfamiliar language.", director: "Denis Villeneuve", lead_actor: "Amy Adams", release_year: 2016, rental_price: "3.99", rental_days: 3, copies_available: 2, average_rating: "8.5", review_count: 2 },
  { movie_id: 2, movie_title: "Moonlight", description: "A portrait in three chapters.", director: "Barry Jenkins", lead_actor: "Trevante Rhodes", release_year: 2016, rental_price: "4.99", rental_days: 7, copies_available: 0, average_rating: null, review_count: 0 },
];

async function mockSession(page, role = "member", catalogError = false) {
  await page.route(url => url.pathname.startsWith("/api/"), async (route) => {
    const url = new URL(route.request().url());
    let body;
    let status = 200;
    switch (url.pathname) {
      case "/api/auth/session/":
        body = { user: { id: 1, first_name: "Sam", role }, csrfToken: "test-token" };
        break;
      case "/api/movies/":
        status = catalogError ? 503 : 200;
        body = catalogError ? { error: "Catalog unavailable. Try again later." } : movies;
        break;
      case "/api/staff/rentals/":
        body = [{ rental_id: 1, movie_id: 2, due_date: "2026-12-20", days_late: 0 }];
        break;
      case "/api/movies/2/reviews/":
        body = [];
        break;
      default:
        throw new Error(`Unexpected API request: ${url.pathname}`);
    }
    await route.fulfill({ status, json: body });
  });
}

test("catalog search, availability and empty results", async ({ page }) => {
  await mockSession(page);
  await page.goto("/");
  await expect(page.getByRole("button", { name: /^Arrival/ })).toContainText("2 reviews");
  await page.getByLabel("Available Copies Only").check();
  await expect(page.getByRole("button", { name: /^Moonlight/ })).toHaveCount(0);
  await page.getByLabel("Available Copies Only").uncheck();
  await page.getByLabel("Search Movies").fill("Barry Jenkins");
  await expect(page.getByRole("button", { name: /^Arrival/ })).toHaveCount(0);
  await page.getByRole("button", { name: /^Moonlight/ }).click();
  await expect(page.getByRole("button", { name: "Rent Movie", exact: true })).toBeDisabled();
  await page.getByRole("button", { name: "Back To Movies" }).click();
  await page.getByLabel("Search Movies").fill("missing film");
  await expect(page.getByText("No movies match your search.")).toBeVisible();
});

test("catalog failures are announced", async ({ page }) => {
  await mockSession(page, "member", true);
  await page.goto("/");
  await expect(page.getByRole("alert")).toHaveText("Catalog unavailable. Try again later.");
});

test("staff inventory filters, mobile layout and local font", async ({ page }) => {
  await mockSession(page, "staff");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Staff Workspace" })).toBeVisible();
  await page.getByLabel("Inventory Filter").selectOption("rented");
  const table = page.getByRole("table");
  await expect(table.getByRole("row")).toHaveCount(2);
  await expect(table).toContainText("Moonlight");
  await expect(table).toContainText("2026-12-20");
  await page.getByLabel("Inventory Filter").selectOption("available");
  await expect(table).toContainText("Arrival");
  await expect(table).not.toContainText("Moonlight");
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => [...document.fonts].some(font => font.family === "Young Serif" && font.status === "loaded"))).toBe(true);
  await expect(page.getByLabel("Inventory Filter")).toHaveCSS("font-family", /Young Serif/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: "test-results/staff-mobile.png", fullPage: true });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.getByLabel("Inventory Filter").selectOption("all");
  await page.screenshot({ path: "test-results/staff-desktop.png", fullPage: true });
});
