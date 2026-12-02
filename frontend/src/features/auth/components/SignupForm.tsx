"use client";

// The signup form: username, email and password, sent straight to Supabase Auth.
// The username rides along as extra data; the database trigger copies it into our users table.

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/core/supabase";

/** Lets a new user create an account. */
export function SignupForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  /** Sends the signup to Supabase, then goes home or asks the user to confirm their email. */
  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { username } },
    });
    if (signUpError) {
      setError(signUpError.message);
    } else if (data.session) {
      router.push("/");
    } else {
      setMessage("Check your email to confirm your account.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <input
        className="h-10 rounded border border-white bg-white px-2 text-[#1A1510] outline-none [text-shadow:none] placeholder:text-[#9A8A6A] focus:border-accent"
        placeholder="username"
        aria-label="Username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        required
      />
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
        sign up
      </button>
      {error && <p className="text-base text-remove">{error}</p>}
      {message && <p className="text-center text-base">{message}</p>}
    </form>
  );
}