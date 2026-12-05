let csrfToken;

export async function api(path, method = "GET", data) {
  const response = await fetch(`/api/${path}`, {
    method, credentials: "same-origin",
    headers: { "Content-Type": "application/json", ...(csrfToken ? { "X-CSRFToken": csrfToken } : {}) },
    ...(data === undefined ? {} : { body: JSON.stringify(data) }),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || `Request failed (${response.status}).`);
  if (result.csrfToken) csrfToken = result.csrfToken;
  return result;
}
