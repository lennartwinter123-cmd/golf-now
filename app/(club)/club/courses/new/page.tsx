"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";

export default function NewCoursePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const body = {
      name: formData.get("name"),
      country: formData.get("country"),
      city: formData.get("city"),
      holes: Number(formData.get("holes")),
      par: Number(formData.get("par")),
      description: formData.get("description") || undefined,
    };

    const res = await fetch("/api/courses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Fehler beim Erstellen");
      setLoading(false);
      return;
    }

    router.push("/club");
    router.refresh();
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Link
        href="/club"
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900"
      >
        <ArrowLeft className="w-4 h-4" />
        Zurück
      </Link>

      <h1 className="text-3xl font-bold text-gray-900">Neuen Golfplatz erstellen</h1>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Name des Golfplatzes</label>
          <input
            name="name"
            required
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-golf-green focus:border-transparent outline-none"
            placeholder="z.B. Golf Club München"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Land</label>
            <input
              name="country"
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-golf-green focus:border-transparent outline-none"
              placeholder="Deutschland"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Stadt</label>
            <input
              name="city"
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-golf-green focus:border-transparent outline-none"
              placeholder="München"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Anzahl Löcher</label>
            <input
              name="holes"
              type="number"
              required
              min={1}
              max={36}
              defaultValue={18}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-golf-green focus:border-transparent outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Par</label>
            <input
              name="par"
              type="number"
              required
              min={27}
              max={144}
              defaultValue={72}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-golf-green focus:border-transparent outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Beschreibung (optional)</label>
          <textarea
            name="description"
            rows={3}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-golf-green focus:border-transparent outline-none resize-none"
            placeholder="Beschreiben Sie Ihren Golfplatz..."
          />
        </div>

        {error && (
          <p className="text-red-600 text-sm bg-red-50 p-3 rounded-lg">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 py-3 bg-golf-green text-white font-semibold rounded-lg hover:bg-golf-light transition-colors disabled:opacity-50"
        >
          <Save className="w-5 h-5" />
          {loading ? "Wird erstellt..." : "Golfplatz erstellen"}
        </button>
      </form>
    </div>
  );
}
