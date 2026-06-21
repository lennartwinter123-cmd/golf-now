import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { stripe } from "@/lib/stripe";
import { db } from "@/lib/db";
import { sendBookingConfirmation } from "@/lib/email";
import Stripe from "stripe";

export async function POST(req: Request) {
  const body = await req.text();
  const signature = headers().get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const bookingId = session.metadata?.bookingId;

    if (bookingId) {
      const booking = await db.booking.update({
        where: { id: bookingId },
        data: { status: "CONFIRMED" },
        include: {
          user: true,
          teeTime: { include: { course: true } },
        },
      });

      await db.payment.create({
        data: {
          stripePaymentId: session.payment_intent as string,
          amount: session.amount_total! / 100,
          status: "SUCCEEDED",
          bookingId: booking.id,
        },
      });

      const startDate = new Date(booking.teeTime.startTime);
      await sendBookingConfirmation({
        to: booking.user.email,
        playerName: booking.user.name || "Golfer",
        courseName: booking.teeTime.course.name,
        city: `${booking.teeTime.course.city}, ${booking.teeTime.course.country}`,
        date: startDate.toLocaleDateString("de-DE", {
          weekday: "long",
          day: "2-digit",
          month: "long",
          year: "numeric",
        }),
        time: startDate.toLocaleTimeString("de-DE", {
          hour: "2-digit",
          minute: "2-digit",
        }),
        price: booking.totalPrice.toFixed(2),
        bookingId: booking.id,
      });
    }
  }

  return NextResponse.json({ received: true });
}
