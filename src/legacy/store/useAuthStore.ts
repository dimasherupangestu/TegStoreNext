import { create } from 'zustand';

interface User {
  email: string;
  full_name: string;
  phone_number: number;
  photo_profile: string;
  street: string;
  city: string;
  province: string;
  country: string;
  postal_code: string;
  city_id: number;
}

interface AuthState {
  token: string | null;
  tokenExpirationTime: number | null;
  user: User | null;
  hydrate: () => void;
  setToken: (token: string) => void;
  setUser: (user: User) => void;
  logout: () => void;
  isAuthenticated: () => boolean;
}

// const TOKEN_EXPIRATION_TIME = 1 * 60 * 1000; // 1 menit dalam milidetik
const TOKEN_EXPIRATION_TIME = 3600 * 1000; // 1 jam dalam milidetik

const useAuthStore = create<AuthState>((set, get) => ({
    token: null,
    tokenExpirationTime: null,
    user: null,
    hydrate: () => {
      if (typeof window === "undefined") return;

      const token = localStorage.getItem("token");
      const storedExpiration = localStorage.getItem("token_expiration_time");
      const expirationTime = storedExpiration ? Number(storedExpiration) : NaN;
      if (!token || !Number.isFinite(expirationTime) || Date.now() > expirationTime) {
        localStorage.removeItem("token");
        localStorage.removeItem("token_expiration_time");
        localStorage.removeItem("user");
        set({ token: null, tokenExpirationTime: null, user: null });
        return;
      }

      const storedUser = localStorage.getItem("user");
      set({
        token,
        tokenExpirationTime: expirationTime,
        user: storedUser ? JSON.parse(storedUser) : null,
      });
    },
    setToken: (token) => {
      const expirationDate = Date.now() + TOKEN_EXPIRATION_TIME;
      localStorage.setItem('token', token);
      localStorage.setItem('token_expiration_time', expirationDate.toString());
      set({ token, tokenExpirationTime: expirationDate });
    },
    setUser: (user) => {
      localStorage.setItem('user', JSON.stringify(user));
      set({ user });
    },
    logout: () => {
      localStorage.removeItem('token');
      localStorage.removeItem('token_expiration_time');
      localStorage.removeItem('user');
      set({ token: null, tokenExpirationTime: null, user: null });
    },
    isAuthenticated: () => {
      const { token, tokenExpirationTime } = get();
      return !!token && !!tokenExpirationTime && Date.now() <= tokenExpirationTime;
    },
}));

export default useAuthStore;
