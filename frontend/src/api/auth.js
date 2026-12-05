// Placeholder sign-in. These accounts and the shared password exist only so
// the login screen can be tried before the backend is ready. The real backend
// checks the password against the stored hash, and the front end never holds
// passwords. Remove PLACEHOLDER_LOGINS (and the hint on the login page) when
// connecting to the backend.
export const PLACEHOLDER_PASSWORD = "password123";

export const PLACEHOLDER_LOGINS = [
  { role: "Member", email: "jordan.lee@example.com" },
  { role: "Staff", email: "staff@example.com" },
];

const accounts = [
  { userId: 1, name: "Jordan Lee", email: "jordan.lee@example.com", role: "Member" },
  { userId: 2, name: "Alex Kim", email: "staff@example.com", role: "Staff" },
];

// Signs a user in and returns { userId, name, email, role }, where role is
// "Member" or "Staff". The error message is the same whether the email or the
// password is wrong, so it does not reveal which accounts exist.
//
// When the backend is ready, replace the body with a real request, for example:
//
//   const response = await fetch("/api/login", {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify({ email, password }),
//   });
//   if (!response.ok) throw new Error("Invalid email or password.");
//   return response.json();
export async function login(email, password) {
  const wanted = String(email ?? "").trim().toLowerCase();
  const account = accounts.find((a) => a.email.toLowerCase() === wanted);

  if (!account || password !== PLACEHOLDER_PASSWORD) {
    throw new Error("Invalid email or password.");
  }
  return { ...account };
}

// Signs the user out. The real backend ends the session here, for example:
//
//   await fetch("/api/logout", { method: "POST" });
export async function logout() {}
