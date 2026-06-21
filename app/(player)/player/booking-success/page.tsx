"use client";

import Link from "next/link";
import { CheckCircle, Calendar, ArrowRight } from "lucide-react";

export default function BookingSuccessPage() {
  return (
    <div className="max-w-lg mx-auto text-center py-16 space-y-6">
      <CheckCircle className="w-16 h-16 text-green-500 mx-auto" />
      <h1 className="text-3xl font-bold text-gray-900">Buchung bestätigt!</h1>
      <p className="text-gray-600">
        Deine Zahlung war erfolgreich. Du erhältst in Kürze eine Bestätigungs-E-Mail
        mit allen Details zu deiner Tee-Time.
      </p>
      <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4">
        <Link
          href="/player/bookings"
          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-golf-green text-white font-semibold rounded-lg hover:bg-golf-light transition-colors"
        >
          <Calendar className="w-5 h-5" />
          Meine Buchungen
        </Link>
        <Link
          href="/player"
          className="inline-flex items-center justify-center gap-2 px-6 py-3 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-colors"
        >
          Weitere Plätze
          <ArrowRight className="w-5 h-5" />
        </Link>
      </div>
    </div>
  );
}
