import { createSlice } from "@reduxjs/toolkit";

const USERS = [
  { id: 1, name: "Admin Kumar", email: "admin@smartcity.gov", role: "admin", password: "admin123" },
  { id: 2, name: "Officer Priya", email: "officer@smartcity.gov", role: "officer", password: "officer123" },
  { id: 3, name: "Viewer Raj", email: "viewer@smartcity.gov", role: "viewer", password: "viewer123" },
];

let saved = null;
try { saved = JSON.parse(localStorage.getItem("city_user") || "null"); } catch(e) {}

const authSlice = createSlice({
  name: "auth",
  initialState: { user: saved, isLoggedIn: !!saved, error: null },
  reducers: {
    login: (state, action) => {
      const { email, password } = action.payload;
      const found = USERS.find(u => u.email === email && u.password === password);
      if (found) {
        const { password: _, ...safe } = found;
        state.user = safe;
        state.isLoggedIn = true;
        state.error = null;
        try { localStorage.setItem("city_user", JSON.stringify(safe)); } catch(e) {}
      } else {
        state.error = "Invalid email or password. Try admin@smartcity.gov / admin123";
      }
    },
    logout: (state) => {
      state.user = null;
      state.isLoggedIn = false;
      try { localStorage.removeItem("city_user"); } catch(e) {}
    },
    clearError: (state) => { state.error = null; },
  },
});

export const { login, logout, clearError } = authSlice.actions;
export default authSlice.reducer;
