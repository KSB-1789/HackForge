// Single source of truth for the JWT used by the shared axios instance.
//
// api/client.js attaches this token to every request, and AuthContext writes
// it here on login/logout. Keeping it in one module means every request from
// every feature sends the same token.

export const TOKEN_KEY = "hackforge_token";
export const USER_KEY = "hackforge_user";

let authToken = typeof localStorage === "undefined"
  ? null
  : localStorage.getItem(TOKEN_KEY);

export function setAuthToken(newToken) {
  authToken = newToken || null;
}

export function getAuthToken() {
  return authToken;
}
