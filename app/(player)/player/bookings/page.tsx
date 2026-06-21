"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Calendar, MapPin, Euro } from "lucide-react";

interface Booking {
  id: string;
  status: string;
  totalPrice: number;
  createdAt: string;
  teeTime: {
    startTime: string;
    course: {
      name: string;
      city: string;
      country: string;
    };
  };
}

const statusLabels: Record<string, { label: string; color: string }> = {
  PENDING: { label: "Ausstehend", color: "bg-yellow-100 text-yellow-800" },
  CONFIRMED: { label: "Bestätigt", color: "bg-green-100 text-green-800" },
  CANCELLED: { label: "Storniert", color: "bg-red-100 text-red-800" },
};

export default function BookingsPage() {
  const { data: session } = useSession();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (session) {
      fetch("/api/bookings")
        .then((r) => r.json())
        .then((data) => {
          setBookings(data);
          setLoading(false);
        });
    }
  }, [session]);

  if (!session) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">
          Bitte <Link href="/login" className="text-golf-green hover:underline">melde dich an</Link>, um deine Buchungen zu sehen.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link
        href="/player"
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900"
      >
        <ArrowLeft className="w-4 h-4" />
        Zurück zur Suche
      </Link>

      <h1 className="text-3xl font-bold text-gray-900">Meine Buchungen</h1>

      {loading ? (
        <p className="text-gray-500">Laden...</p>
      ) : bookings.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500">Du hast noch keine Buchungen.</p>
          <Link href="/player" className="text-golf-green hover:underline text-sm mt-2 inline-block">
            Plätze entdecken
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {bookings.map((booking) => {
            const status = statusLabels[booking.status] || statusLabels.PENDING;
            return (
              <div key={booking.id} className="bg-white rounded-xl border border-gray-200 p-5">
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <h3 className="font-semibold text-gray-900">{booking.teeTime.course.name}</h3>
                    <p className="text-sm text-gray-500 flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      {booking.teeTime.course.city}, {booking.teeTime.course.country}
                    </p>
                    <p className="text-sm text-gray-600 flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {new Date(booking.teeTime.startTime).toLocaleDateString("de-DE", {
                        weekday: "long", day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit",
                      })}
                    </p>
                  </div>
                  <div className="text-right space-y-2">
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${status.color}`}>
                      {status.label}
                    </span>
                    <p className="text-lg font-semibold text-gray-900 flex items-center justify-end gap-0.5">
                      <Euro className="w-4 h-4" />
                      {booking.totalPrice.toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
