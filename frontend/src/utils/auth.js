// src/utils/auth.js

export function parseJwt(token) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(window.atob(base64));
  } catch (err) {
    return null;
  }
}

export function getCurrentUser() {
  const token = localStorage.getItem('token');
  return token ? parseJwt(token) : null;
}

export function getUserId() {
  return getCurrentUser()?.user_id || null;
}

export function getUserRole() {
  return getCurrentUser()?.role || null;
}

export function isAuthenticated() {
  const token = localStorage.getItem('token');
  const user = parseJwt(token);
  const now = Math.floor(Date.now() / 1000);
  return user?.exp > now;
}
