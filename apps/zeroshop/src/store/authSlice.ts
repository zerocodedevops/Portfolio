import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface User {
  username: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}

const loadUser = (): User | null => {
  try {
    const storedUser = localStorage.getItem("ecommerce_user");
    if (!storedUser) return null;

    const parsed: unknown = JSON.parse(storedUser);
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      "username" in parsed &&
      typeof parsed.username === "string"
    ) {
      return { username: parsed.username };
    }
  } catch {
    // Ignore malformed browser storage and allow a fresh simulated session.
  }

  localStorage.removeItem("ecommerce_user");
  return null;
};

const storedUser = loadUser();

const initialState: AuthState = {
  user: storedUser,
  isAuthenticated: storedUser !== null,
};

export const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    login: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
      state.isAuthenticated = true;
      localStorage.setItem("ecommerce_user", JSON.stringify(action.payload));
    },
    logout: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      localStorage.removeItem("ecommerce_user");
    },
  },
});

export const { login, logout } = authSlice.actions;
export default authSlice.reducer;
