"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Search, MapPin } from "lucide-react";

interface Course {
  id: string;
  name: string;
  city: string;
  country: string;
  holes: number;
  par: number;
  description: string | null;
}

export default function PlayerPortal() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/courses")
      .then((r) => r.json())
      .then((data) => {
        setCourses(data);
        setLoading(false);
      });
  }, []);

  const filtered = courses.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.city.toLowerCase().includes(search.toLowerCase()) ||
      c.country.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold text-gray-900">Plätze entdecken</h1>
        <p className="text-lg text-gray-600">
          Finde verfügbare Tee-Times auf Golfplätzen in deiner Nähe.
        </p>
      </div>

      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Stadt, Golfplatz oder Land suchen..."
          className="w-full pl-12 pr-4 py-4 text-lg border-2 border-gray-200 rounded-xl focus:border-golf-green focus:outline-none transition-colors"
        />
      </div>

      {loading ? (
        <p className="text-center text-gray-500">Laden...</p>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500">
            {search ? "Keine Plätze gefunden." : "Noch keine Plätze verfügbar."}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((course) => (
            <Link
              key={course.id}
              href={`/player/courses/${course.id}`}
              className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-shadow group"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 group-hover:text-golf-green transition-colors">
                    {course.name}
                  </h3>
                  <p className="text-sm text-gray-500 mt-1 flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    {course.city}, {course.country}
                  </p>
                </div>
                <div className="text-right text-sm text-gray-600">
                  <div>{course.holes} Löcher</div>
                  <div>Par {course.par}</div>
                </div>
              </div>
              {course.description && (
                <p className="text-sm text-gray-500 mt-3 line-clamp-2">{course.description}</p>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
