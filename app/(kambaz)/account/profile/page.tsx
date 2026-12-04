"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "../../api";
import { useAccountContext, type User } from "../AccountContext";

export default function Profile() {
  const [profile, setProfile] = useState<User | null>(null);
  const [error, setError] = useState("");
  const { currentUser, setCurrentUser } = useAccountContext();
  const router = useRouter();

  useEffect(() => {
    if (!currentUser) {
      router.push("/account/signin");
      return;
    }
    setProfile(currentUser);
  }, [currentUser, router]);

  const signout = async () => {
    try {
      await apiRequest<void>("/api/auth/signout", { method: "POST" });
      setCurrentUser(null);
      router.push("/account/signin");
    } catch (signoutError) {
      setError(
        signoutError instanceof Error
          ? signoutError.message
          : "Unable to sign out.",
      );
    }
  };
  const saveProfile = async () => {
    try {
      const updated = await apiRequest<Omit<User, "password">>(
        "/api/auth/profile",
        {
          method: "PUT",
          body: JSON.stringify(profile),
        },
      );
      const nextProfile = { ...updated, password: "" };
      setProfile(nextProfile);
      setCurrentUser(nextProfile);
      setError("");
    } catch (profileError) {
      setError(
        profileError instanceof Error
          ? profileError.message
          : "Unable to save profile.",
      );
    }
  };

  if (!profile) return null;
  const input = "mb-2 w-full rounded border border-neutral-300 px-3 py-2";
  return (
    <div id="wd-profile-screen" className="max-w-sm">
      <h1 className="mb-3 text-2xl font-semibold">Profile</h1>
      {error && <p role="alert" className="mb-2 text-sm text-red-700">{error}</p>}
      <input
        id="wd-username"
        placeholder="username"
        className={`wd-username ${input}`}
        value={profile.username}
        onChange={(e) => setProfile({ ...profile, username: e.target.value })}
      />
      <input
        id="wd-firstname"
        placeholder="First Name"
        className={input}
        value={profile.firstName}
        onChange={(e) => setProfile({ ...profile, firstName: e.target.value })}
      />
      <input
        id="wd-lastname"
        placeholder="Last Name"
        className={input}
        value={profile.lastName}
        onChange={(e) => setProfile({ ...profile, lastName: e.target.value })}
      />
      <input
        id="wd-email"
        type="email"
        placeholder="Email"
        className={input}
        value={profile.email}
        onChange={(e) => setProfile({ ...profile, email: e.target.value })}
      />
      <label className="mb-2 block">
        Role
        <input id="wd-role" className={input} value={profile.role} readOnly />
      </label>
      <button
        type="button"
        onClick={saveProfile}
        id="wd-update-profile-btn"
        className="mb-2 block w-full rounded bg-blue-600 px-3 py-2 text-white"
      >
        Update
      </button>
      <button
        type="button"
        onClick={signout}
        id="wd-signout-btn"
        className="block w-full rounded border border-neutral-300 px-4 py-2 text-sm"
      >
        Sign out
      </button>
    </div>
  );
}
