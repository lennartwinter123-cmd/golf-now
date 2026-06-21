import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-golf-green to-golf-light flex items-center justify-center">
      <div className="text-center text-white space-y-8">
        <h1 className="text-6xl font-bold tracking-tight">GolfNow</h1>
        <p className="text-xl text-white/80">
          Finde und buche Tee-Times auf den besten Golfplätzen
        </p>
        <div className="flex gap-4 justify-center">
          <Link
            href="/player"
            className="px-8 py-3 bg-white text-golf-green font-semibold rounded-lg hover:bg-golf-sand transition-colors"
          >
            Plätze entdecken
          </Link>
          <Link
            href="/club"
            className="px-8 py-3 border-2 border-white text-white font-semibold rounded-lg hover:bg-white/10 transition-colors"
          >
            Club-Portal
          </Link>
        </div>
      </div>
    </main>
  );
}
