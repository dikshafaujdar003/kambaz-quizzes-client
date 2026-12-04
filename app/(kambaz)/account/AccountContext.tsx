"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { ApiError, apiRequest } from "../api";

export type User = {
  _id: string;
  username: string;
  password: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  loginId: string;
  section: string;
  lastActivity: string;
  totalActivity: string;
};

export const emptyUser: User = {
  _id: "",
  username: "",
  password: "",
  firstName: "",
  lastName: "",
  email: "",
  role: "STUDENT",
  loginId: "",
  section: "",
  lastActivity: "",
  totalActivity: "",
};

type AccountContextValue = {
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
};

const AccountContext = createContext<AccountContextValue | null>(null);

export function AccountProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<Omit<User, "password">>("/api/auth/current")
      .then((user) => {
        setCurrentUser({ ...emptyUser, ...user, password: "" });
        setReady(true);
      })
      .catch((loadError: unknown) => {
        if (loadError instanceof ApiError && loadError.status === 401) {
          setReady(true);
          return;
        }
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Unable to connect to the Kambaz API.",
        );
      });
  }, []);

  if (error) {
    return (
      <div role="alert" className="m-4 rounded border border-red-300 bg-red-50 p-4 text-red-800">
        The Kambaz server is unavailable: {error}. Start the server or check
        NEXT_PUBLIC_API_URL.
      </div>
    );
  }
  if (!ready) return <p className="p-4 text-neutral-600">Connecting to Kambaz…</p>;

  return (
    <AccountContext.Provider value={{ currentUser, setCurrentUser }}>
      {children}
    </AccountContext.Provider>
  );
}

export function useAccountContext() {
  const value = useContext(AccountContext);
  if (!value) {
    throw new Error("useAccountContext must be used inside AccountProvider");
  }
  return value;
}
