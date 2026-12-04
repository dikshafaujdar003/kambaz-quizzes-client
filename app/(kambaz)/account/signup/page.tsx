"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiRequest } from "../../api";
import { useAccountContext } from "../AccountContext";

export default function Signup() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [role, setRole] = useState<"STUDENT" | "FACULTY">("STUDENT");
  const { setCurrentUser } = useAccountContext();
  const router = useRouter();

  const signup = async () => {
    if (!username.trim() || !password) {
      setError("Enter a username and password.");
      return;
    }
    try {
      const user = await apiRequest<{
        _id: string;
        username: string;
        firstName: string;
        lastName: string;
        email: string;
        role: "STUDENT" | "FACULTY";
        loginId: string;
        section: string;
        lastActivity: string;
        totalActivity: string;
      }>("/api/auth/signup", {
        method: "POST",
        body: JSON.stringify({ username: username.trim(), password, role }),
      });
      setCurrentUser({ ...user, password: "" });
      router.push("/account/profile");
    } catch (signupError) {
      setError(
        signupError instanceof Error
          ? signupError.message
          : "Unable to create your account.",
      );
    }
  };

  const input = "mb-2 w-full rounded border border-neutral-300 px-3 py-2";
  return (
    <div id="wd-signup-screen" className="max-w-sm">
      <h1 className="mb-3 text-2xl font-semibold">Sign up</h1>
      {error && <p role="alert" className="mb-2 text-sm text-red-700">{error}</p>}
      <input
        id="wd-username"
        placeholder="username"
        className={`wd-username ${input}`}
        value={username}
        onChange={(e) => setUsername(e.target.value)}
      />
      <input
        id="wd-password"
        placeholder="password"
        type="password"
        className={`wd-password ${input}`}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <select
        id="wd-role"
        className={input}
        value={role}
        onChange={(e) => setRole(e.target.value as "STUDENT" | "FACULTY")}
      >
        <option value="STUDENT">Student</option>
        <option value="FACULTY">Faculty</option>
      </select>
      <button
        type="button"
        onClick={signup}
        id="wd-signup-btn"
        className="mb-2 block w-full rounded bg-blue-600 px-3 py-2 text-center text-white"
      >
        Sign up
      </button>{" "}
      <Link href="/account/signin" id="wd-signin-link">
        Sign in
      </Link>
    </div>
  );
}
