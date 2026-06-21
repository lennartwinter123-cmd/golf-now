import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { courseSchema } from "@/lib/validations";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const city = searchParams.get("city");
  const country = searchParams.get("country");

  const courses = await db.course.findMany({
    where: {
      ...(city && { city: { contains: city } }),
      ...(country && { country: { contains: country } }),
    },
    include: { user: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(courses);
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
    const data = courseSchema.parse(body);

    const course = await db.course.create({
      data: { ...data, userId: (session.user as any).id },
    });

    return NextResponse.json(course, { status: 201 });
  } catch (error: any) {
    if (error.name === "ZodError") {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: "Serverfehler" }, { status: 500 });
  }
}
