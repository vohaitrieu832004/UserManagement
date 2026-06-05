const API_URL = "http://localhost:3000/api";
console.log("[API base URL]", API_URL);

async function request(path, options = {}) {
  const url = `${API_URL}${path}`;
  console.log("[API request]", url, options.method || "GET", options.body ? JSON.parse(options.body) : undefined);

  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers
    },
    ...options
  });

  console.log("[API response]", url, response.status);

  if (response.status === 204) {
    return null;
  }

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Có lỗi xảy ra.");
  }

  return data;
}

function authHeaders(token) {
  return token
    ? {
        Authorization: `Bearer ${token}`
      }
    : {};
}

export function login(credentials) {
  return request("/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials)
  });
}

export function register(account) {
  return request("/auth/register", {
    method: "POST",
    body: JSON.stringify(account)
  });
}

export function getUsers(token) {
  return request("/users", {
    headers: authHeaders(token)
  });
}

export function createUser(token, user) {
  return request("/users", {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify(user)
  });
}

export function updateUser(token, userId, user) {
  return request(`/users/${userId}`, {
    method: "PUT",
    headers: authHeaders(token),
    body: JSON.stringify(user)
  });
}

export function updateUserPermissions(token, userId, permissions) {
  return request(`/users/${userId}/permissions`, {
    method: "PATCH",
    headers: authHeaders(token),
    body: JSON.stringify({ permissions })
  });
}

export function deleteUser(token, userId) {
  return request(`/users/${userId}`, {
    method: "DELETE",
    headers: authHeaders(token)
  });
}
