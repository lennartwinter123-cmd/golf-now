"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { ArrowLeft, Clock, Users, Euro } from "lucide-react";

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

export default function CourseBookingPage() {
  const params = useParams();
  const router = useRouter();
  const { data: session } = useSession();
  const [course, setCourse] = useState<Course | null>(null);
  const [teeTimes, setTeeTimes] = useState<TeeTime[]>([]);
  const [bookingTeeTimeId, setBookingTeeTimeId] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/courses")
      .then((r) => r.json())
      .then((courses: Course[]) => {
        const found = courses.find((c) => c.id === params.id);
        if (found) setCourse(found);
      });

    fetch(`/api/tee-times?courseId=${params.id}`)
      .then((r) => r.json())
      .then(setTeeTimes);
  }, [params.id]);

  async function handleBook(teeTimeId: string) {
    setError("");

    if (!session) {
      router.push("/login");
      return;
    }

    setBookingTeeTimeId(teeTimeId);

    const res = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ teeTimeId }),
    });

    const data = await res.json();

    if (!res.ok) {
      setError(data.error);
      setBookingTeeTimeId(null);
      return;
    }

    window.location.href = data.url;
  }

  if (!course) {
    return <p className="text-center text-gray-500">Laden...</p>;
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <Link
        href="/player"
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900"
      >
        <ArrowLeft className="w-4 h-4" />
        Zurück zur Suche
      </Link>

      <div>
        <h1 className="text-3xl font-bold text-gray-900">{course.name}</h1>
        <p className="text-gray-500 mt-1">
          {course.city}, {course.country} — {course.holes} Löcher, Par {course.par}
        </p>
        {course.description && <p className="text-gray-600 mt-3">{course.description}</p>}
      </div>

      {error && (
        <p className="text-red-600 text-sm bg-red-50 p-3 rounded-lg">{error}</p>
      )}

      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Verfügbare Tee-Times</h2>
        {teeTimes.length === 0 ? (
          <p className="text-center text-gray-500 py-8">Keine Tee-Times verfügbar.</p>
        ) : (
          <div className="grid gap-3">
            {teeTimes.map((tt) => (
              <div
                key={tt.id}
                className="bg-white rounded-lg border border-gray-200 p-4 flex items-center justify-between"
              >
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-2 text-gray-900 font-medium">
                    <Clock className="w-4 h-4 text-gray-400" />
                    {new Date(tt.startTime).toLocaleDateString("de-DE", {
                      weekday: "short", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit",
                    })}
                  </div>
                  <div className="flex items-center gap-2 text-gray-600 text-sm">
                    <Users className="w-4 h-4" />
                    {tt.spotsLeft} Plätze frei
                  </div>
                  <div className="flex items-center gap-1 font-semibold text-gray-900">
                    <Euro className="w-4 h-4" />
                    {tt.pricePerPlayer.toFixed(2)}
                  </div>
                </div>
                <button
                  onClick={() => handleBook(tt.id)}
                  disabled={tt.spotsLeft <= 0 || bookingTeeTimeId === tt.id}
                  className="px-5 py-2 bg-golf-green text-white text-sm font-medium rounded-lg hover:bg-golf-light transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {bookingTeeTimeId === tt.id
                    ? "Weiterleitung..."
                    : tt.spotsLeft <= 0
                      ? "Ausgebucht"
                      : "Jetzt buchen"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
