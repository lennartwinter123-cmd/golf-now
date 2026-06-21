"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Plus, Clock, Users, Euro } from "lucide-react";

interface TeeTime {
  id: string;
  startTime: string;
  maxPlayers: number;
  pricePerPlayer: number;
  spotsLeft: number;
}

interface Course {
  id: string;
  name: string;
  city: string;
  country: string;
  holes: number;
  par: number;
  description: string | null;
}

export default function CourseDetailPage() {
  const params = useParams();
  const [course, setCourse] = useState<Course | null>(null);
  const [teeTimes, setTeeTimes] = useState<TeeTime[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(`/api/courses`)
      .then((r) => r.json())
      .then((courses: Course[]) => {
        const found = courses.find((c) => c.id === params.id);
        if (found) setCourse(found);
      });

    fetch(`/api/tee-times?courseId=${params.id}`)
      .then((r) => r.json())
      .then(setTeeTimes);
  }, [params.id]);

  async function handleAddTeeTime(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);

    const res = await fetch("/api/tee-times", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        courseId: params.id,
        startTime: new Date(formData.get("startTime") as string).toISOString(),
        maxPlayers: Number(formData.get("maxPlayers")),
        pricePerPlayer: Number(formData.get("pricePerPlayer")),
      }),
    });

    if (res.ok) {
      const newTime = await res.json();
      setTeeTimes((prev) => [...prev, { ...newTime, spotsLeft: newTime.maxPlayers }]);
      setShowForm(false);
    }
    setLoading(false);
  }

  if (!course) {
    return <p className="text-center text-gray-500">Laden...</p>;
  }

  return (
    <div className="space-y-8">
      <Link
        href="/club"
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900"
      >
        <ArrowLeft className="w-4 h-4" />
        Zurück
      </Link>

      <div>
        <h1 className="text-3xl font-bold text-gray-900">{course.name}</h1>
        <p className="text-gray-500 mt-1">{course.city}, {course.country} — {course.holes} Löcher, Par {course.par}</p>
        {course.description && <p className="text-gray-600 mt-3">{course.description}</p>}
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900">Tee-Times</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 bg-golf-green text-white text-sm font-medium rounded-lg hover:bg-golf-light transition-colors"
        >
          <Plus className="w-4 h-4" />
          Tee-Time hinzufügen
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleAddTeeTime} className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Datum & Uhrzeit</label>
              <input
                name="startTime"
                type="datetime-local"
                required
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-golf-green focus:border-transparent outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Max. Spieler</label>
              <input
                name="maxPlayers"
                type="number"
                required
                min={1}
                max={4}
                defaultValue={4}
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-golf-green focus:border-transparent outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Preis pro Spieler (€)</label>
              <input
                name="pricePerPlayer"
                type="number"
                required
                min={0}
                step={0.5}
                defaultValue={49}
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-golf-green focus:border-transparent outline-none"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2.5 bg-golf-green text-white text-sm font-medium rounded-lg hover:bg-golf-light transition-colors disabled:opacity-50"
          >
            {loading ? "Speichern..." : "Tee-Time speichern"}
          </button>
        </form>
      )}

      {teeTimes.length === 0 ? (
        <p className="text-center text-gray-500 py-8">Noch keine Tee-Times erstellt.</p>
      ) : (
        <div className="grid gap-3">
          {teeTimes.map((tt) => (
            <div key={tt.id} className="bg-white rounded-lg border border-gray-200 p-4 flex items-center justify-between">
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2 text-gray-900">
                  <Clock className="w-4 h-4 text-gray-400" />
                  {new Date(tt.startTime).toLocaleDateString("de-DE", {
                    weekday: "short", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit",
                  })}
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <Users className="w-4 h-4" />
                  {tt.spotsLeft}/{tt.maxPlayers} frei
                </div>
                <div className="flex items-center gap-1 text-gray-600">
                  <Euro className="w-4 h-4" />
                  {tt.pricePerPlayer.toFixed(2)}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
