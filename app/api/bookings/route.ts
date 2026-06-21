import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Nicht angemeldet" }, { status: 401 });
  }

  const bookings = await db.booking.findMany({
    where: { userId: (session.user as any).id },
    include: {
      teeTime: { include: { course: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(bookings);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Nicht angemeldet" }, { status: 401 });
  }

  try {
    const { teeTimeId } = await req.json();
    if (!teeTimeId) {
      return NextResponse.json({ error: "teeTimeId erforderlich" }, { status: 400 });
    }

    const teeTime = await db.teeTime.findUnique({
      where: { id: teeTimeId },
      include: {
        _count: { select: { bookings: { where: { status: { not: "CANCELLED" } } } } },
      },
    });

    if (!teeTime) {
      return NextResponse.json({ error: "Tee-Time nicht gefunden" }, { status: 404 });
    }

    if (teeTime._count.bookings >= teeTime.maxPlayers) {
      return NextResponse.json({ error: "Tee-Time ist voll" }, { status: 409 });
    }

    const existingBooking = await db.booking.findFirst({
      where: {
        userId: (session.user as any).id,
        teeTimeId,
        status: { not: "CANCELLED" },
      },
    });
    if (existingBooking) {
      return NextResponse.json({ error: "Bereits gebucht" }, { status: 409 });
    }

    const booking = await db.booking.create({
      data: {
        totalPrice: teeTime.pricePerPlayer,
        userId: (session.user as any).id,
        teeTimeId,
      },
      include: { teeTime: { include: { course: true } } },
    });

    return NextResponse.json(booking, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Serverfehler" }, { status: 500 });
  }
}
