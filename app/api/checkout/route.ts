import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { stripe } from "@/lib/stripe";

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
        course: true,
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
        status: "PENDING",
      },
    });

    const startDate = new Date(teeTime.startTime);
    const dateStr = startDate.toLocaleDateString("de-DE", {
      weekday: "long",
      day: "2-digit",
      month: "long",
    });
    const timeStr = startDate.toLocaleTimeString("de-DE", {
      hour: "2-digit",
      minute: "2-digit",
    });

    const checkoutSession = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      customer_email: session.user.email!,
      metadata: {
        bookingId: booking.id,
        userId: (session.user as any).id,
      },
      line_items: [
        {
          price_data: {
            currency: "eur",
            unit_amount: Math.round(teeTime.pricePerPlayer * 100),
            product_data: {
              name: `Tee-Time: ${teeTime.course.name}`,
              description: `${dateStr}, ${timeStr} — ${teeTime.course.city}, ${teeTime.course.country}`,
            },
          },
          quantity: 1,
        },
      ],
      success_url: `${process.env.NEXTAUTH_URL}/player/booking-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXTAUTH_URL}/player/courses/${teeTime.courseId}`,
    });

    return NextResponse.json({ url: checkoutSession.url });
  } catch (error) {
    console.error("Checkout error:", error);
    return NextResponse.json({ error: "Serverfehler" }, { status: 500 });
  }
}
