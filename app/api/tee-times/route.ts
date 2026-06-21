import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { teeTimeSchema } from "@/lib/validations";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const courseId = searchParams.get("courseId");

  if (!courseId) {
    return NextResponse.json({ error: "courseId erforderlich" }, { status: 400 });
  }

  const teeTimes = await db.teeTime.findMany({
    where: {
      courseId,
      startTime: { gte: new Date() },
    },
    include: {
      _count: { select: { bookings: { where: { status: { not: "CANCELLED" } } } } },
    },
    orderBy: { startTime: "asc" },
  });

  const mapped = teeTimes.map((t) => ({
    ...t,
    spotsLeft: t.maxPlayers - t._count.bookings,
  }));

  return NextResponse.json(mapped);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Nicht angemeldet" }, { status: 401 });
  }
  if ((session.user as any).role !== "CLUB") {
    return NextResponse.json({ error: "Nur für Clubs" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const data = teeTimeSchema.parse(body);

    const course = await db.course.findFirst({
      where: { id: data.courseId, userId: (session.user as any).id },
    });
    if (!course) {
      return NextResponse.json({ error: "Kurs nicht gefunden" }, { status: 404 });
    }

    const teeTime = await db.teeTime.create({
      data: {
        startTime: new Date(data.startTime),
        maxPlayers: data.maxPlayers,
        pricePerPlayer: data.pricePerPlayer,
        courseId: data.courseId,
      },
    });

    return NextResponse.json(teeTime, { status: 201 });
  } catch (error: any) {
    if (error.name === "ZodError") {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: "Serverfehler" }, { status: 500 });
  }
}
