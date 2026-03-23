"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import toast from "react-hot-toast";

export default function RegisterForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });

    setLoading(false);

    if (!res.ok) {
      const data = await res.json();
      toast.error(data?.error || "Could not register");
      return;
    }

    toast.success("Registration successful. Please login.");
    router.push("/login");
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border p-6 shadow-sm bg-white">
      <h2 className="text-2xl font-semibold">Register</h2>
      <input
        className="w-full rounded-md border p-2"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Full name"
        required
      />
      <input
        className="w-full rounded-md border p-2"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email"
        required
      />
      <input
        className="w-full rounded-md border p-2"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Password"
        required
      />
      <button type="submit" disabled={loading} className="w-full rounded-md bg-green-600 px-4 py-2 text-white">
        {loading ? "Signing up..." : "Sign Up"}
      </button>
    </form>
  );
}
