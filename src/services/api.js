// Single place for HTTP calls. No backend exists yet, so nothing calls this.
// When it does, set VITE_API_BASE_URL in a local .env file.
// Never put secrets in VITE_ variables: they are visible in the browser.
const BASE_URL = import.meta.env.VITE_API_BASE_URL;

export async function apiRequest(path, options = {}) {
  if (!BASE_URL) {
    throw new Error('Backend not configured: VITE_API_BASE_URL is not set.');
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers },
  });

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  return response.status === 204 ? null : response.json();
}
