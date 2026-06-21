"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, MapPin, LogIn } from "lucide-react";

interface Course {
  id: string;
  name: string;
  city: string;
  country: string;
  holes: number;
  par: number;
}

export default function ClubPortal() {
  const { data: session, status } = useSession();
  const [courses, setCourses] = useState<Course[]>([]);

  useEffect(() => {
    if (session) {
      fetch("/api/courses")
        .then((r) => r.json())
        .then(setCourses);
    }
  }, [session]);

  if (status === "loading") {
    return <p className="text-center text-gray-500">Laden...</p>;
  }

  if (!session) {
    return (
      <div className="max-w-2xl mx-auto text-center space-y-6 py-12">
        <h1 className="text-4xl font-bold text-gray-900">Willkommen im Club-Portal</h1>
        <p className="text-lg text-gray-600">
          Verwalten Sie Ihre Golfplätze, Tee-Times und Buchungen an einem Ort.
        </p>
        <Link
          href="/login"
          className="inline-flex items-center gap-2 px-6 py-3 bg-golf-green text-white font-semibold rounded-lg hover:bg-golf-light transition-colors"
        >
          <LogIn className="w-5 h-5" />
          Einloggen
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Meine Golfplätze</h1>
        <Link
          href="/club/courses/new"
          className="flex items-center gap-2 px-5 py-2.5 bg-golf-green text-white font-medium rounded-lg hover:bg-golf-light transition-colors"
        >
          <Plus className="w-5 h-5" />
          Neuer Platz
        </Link>
      </div>

      {courses.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border-2 border-dashed border-gray-300">
          <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900">Noch keine Plätze</h3>
          <p className="text-gray-500 mt-1">Erstellen Sie Ihren ersten Golfplatz.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <Link
              key={course.id}
              href={`/club/courses/${course.id}`}
              className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-md transition-shadow"
            >
              <h3 className="text-lg font-semibold text-gray-900">{course.name}</h3>
              <p className="text-sm text-gray-500 mt-1 flex items-center gap-1">
                <MapPin className="w-4 h-4" />
                {course.city}, {course.country}
              </p>
              <div className="flex gap-4 mt-3 text-sm text-gray-600">
                <span>{course.holes} Löcher</span>
                <span>Par {course.par}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
