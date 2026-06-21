"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { UserPlus } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const body = {
      name: formData.get("name"),
      email: formData.get("email"),
      password: formData.get("password"),
      role: formData.get("role"),
    };

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Registrierung fehlgeschlagen");
      setLoading(false);
      return;
    }

    router.push("/login");
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-8 space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-golf-green">Registrieren</h1>
          <p className="text-gray-500 mt-2">Erstelle dein GolfNow-Konto</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
            <input
              name="name"
              type="text"
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-golf-green focus:border-transparent outline-none"
              placeholder="Max Mustermann"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">E-Mail</label>
            <input
              name="email"
              type="email"
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-golf-green focus:border-transparent outline-none"
              placeholder="mail@beispiel.de"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Passwort</label>
            <input
              name="password"
              type="password"
              required
              minLength={6}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-golf-green focus:border-transparent outline-none"
              placeholder="Mindestens 6 Zeichen"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Ich bin...</label>
            <div className="grid grid-cols-2 gap-3">
              <label className="flex items-center gap-2 p-3 border border-gray-300 rounded-lg cursor-pointer hover:border-golf-green has-[:checked]:border-golf-green has-[:checked]:bg-green-50 transition-colors">
                <input type="radio" name="role" value="PLAYER" defaultChecked className="text-golf-green" />
                <span className="text-sm font-medium">Spieler</span>
              </label>
              <label className="flex items-center gap-2 p-3 border border-gray-300 rounded-lg cursor-pointer hover:border-golf-green has-[:checked]:border-golf-green has-[:checked]:bg-green-50 transition-colors">
                <input type="radio" name="role" value="CLUB" className="text-golf-green" />
                <span className="text-sm font-medium">Golfclub</span>
              </label>
            </div>
          </div>

          {error && (
            <p className="text-red-600 text-sm bg-red-50 p-3 rounded-lg">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-3 bg-golf-green text-white font-semibold rounded-lg hover:bg-golf-light transition-colors disabled:opacity-50"
          >
            <UserPlus className="w-5 h-5" />
            {loading ? "Wird erstellt..." : "Konto erstellen"}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500">
          Bereits registriert?{" "}
          <Link href="/login" className="text-golf-green font-medium hover:underline">
            Anmelden
          </Link>
        </p>
      </div>
    </div>
  );
}
