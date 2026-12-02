"use client";

// The login form: email and password, checked by Supabase Auth.
// On success Supabase saves the session, AuthProvider hears about it, and we go home.

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/core/supabase";

/** Lets an existing user log in. */
export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  /** Sends the email and password to Supabase, then goes home or shows the error. */
  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const { error: loginError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (loginError) {
      setError(loginError.message);
    } else {
      router.push("/");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <input
        className="h-10 rounded border border-white bg-white px-2 text-[#1A1510] outline-none [text-shadow:none] placeholder:text-[#9A8A6A] focus:border-accent"
        type="email"
        placeholder="email"
        aria-label="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />
      <input
        className="h-10 rounded border border-white bg-white px-2 text-[#1A1510] outline-none [text-shadow:none] placeholder:text-[#9A8A6A] focus:border-accent"
        type="password"
        placeholder="password"
        aria-label="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
      />
      <button type="submit" className="mt-1 cursor-pointer self-center hover:text-accent">
        log in
      </button>
      {error && <p className="text-base text-remove">{error}</p>}
    </form>
  );
}