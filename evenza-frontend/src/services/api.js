const BASE_URL = "https://sujan36.pythonanywhere.com/api";

// Store user in localStorage after login
export const getStoredUser = () => {
  const u = localStorage.getItem("evenza_user");
  return u ? JSON.parse(u) : null;
};
export const setStoredUser = (user) => localStorage.setItem("evenza_user", JSON.stringify(user));
export const clearStoredUser = () => localStorage.removeItem("evenza_user");

const request = async (method, endpoint, body = null) => {
  const user = getStoredUser();
  const headers = { "Content-Type": "application/json" };

  if (user) {
    headers["X-User-Id"] = user.id;
    headers["X-User-Role"] = user.role;
  }

  const options = {
    method,
    headers,
    credentials: "include",
  };

  if (body) options.body = JSON.stringify(body);

  try {
    const res = await fetch(`${BASE_URL}${endpoint}`, options);

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || "Something went wrong");
    }

    return data;

  } catch (err) {
    if (
      err.message === "Failed to fetch" ||
      err.message.includes("NetworkError")
    ) {
      throw new Error("Sorry bro its connection error. Please try again.");
    }

    throw err;
  }
};

// ── Auth ──
export const authAPI = {
  signup: (body) => request("POST", "/auth/signup", body),
  login:  (body) => request("POST", "/auth/login", body),
  logout: ()     => { clearStoredUser(); return request("POST", "/auth/logout"); },
  me:     ()     => request("GET",  "/auth/me"),
};

// ── Events ──
export const eventsAPI = {
  getAll: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request("GET", `/events/${query ? "?" + query : ""}`);
  },
  getOne: (id)       => request("GET",    `/events/${id}`),
  create: (body)     => request("POST",   "/events/", body),
  update: (id, body) => request("PUT",    `/events/${id}`, body),
  delete: (id)       => request("DELETE", `/events/${id}`),
};

// ── Bookings ──
export const bookingsAPI = {
  create:     (body) => request("POST",   "/bookings/", body),
  myBookings: ()     => request("GET",    "/bookings/my"),
  all:        ()     => request("GET",    "/bookings/"),
  cancel:     (id)   => request("DELETE", `/bookings/${id}`),
};

// ── Users ──
export const usersAPI = {
  getAll:     ()         => request("GET",    "/users/"),
  updateRole: (id, role) => request("PUT",    `/users/${id}/role`, { role }),
  delete:     (id)       => request("DELETE", `/users/${id}`),
};

// ── Upload image ──
export const uploadImage = async (file) => {
  const user = getStoredUser();
  const headers = {};
  if (user) {
    headers["X-User-Id"]   = user.id;
    headers["X-User-Role"] = user.role;
  }

  const formData = new FormData();
  formData.append("image", file);

  const res = await fetch("https://sujan36.pythonanywhere.com/api/events/upload-image", {
    method: "POST",
    credentials: "include",
    headers,
    body: formData,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Upload failed");
  return data;
};

export const savedAPI = {
  getAll:   ()   => request("GET",    "/saved/"),
  getIds:   ()   => request("GET",    "/saved/ids"),
  save:     (id) => request("POST",   `/saved/${id}`),
  unsave:   (id) => request("DELETE", `/saved/${id}`),
};