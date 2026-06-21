import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

interface BookingConfirmationParams {
  to: string;
  playerName: string;
  courseName: string;
  city: string;
  date: string;
  time: string;
  price: string;
  bookingId: string;
}

export async function sendBookingConfirmation({
  to,
  playerName,
  courseName,
  city,
  date,
  time,
  price,
  bookingId,
}: BookingConfirmationParams) {
  try {
    await resend.emails.send({
      from: "GolfNow <noreply@golfnow.app>",
      to,
      subject: `Buchungsbestätigung — ${courseName}`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: #2d5016; padding: 24px; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 24px;">GolfNow</h1>
          </div>
          <div style="padding: 32px 24px; background: #f9fafb;">
            <h2 style="color: #111827; margin-top: 0;">Buchung bestätigt!</h2>
            <p style="color: #6b7280;">Hallo ${playerName},</p>
            <p style="color: #6b7280;">Deine Tee-Time wurde erfolgreich gebucht:</p>
            <div style="background: white; border: 1px solid #e5e7eb; border-radius: 12px; padding: 20px; margin: 20px 0;">
              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Golfplatz</td>
                  <td style="padding: 8px 0; color: #111827; font-weight: 600; text-align: right;">${courseName}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Ort</td>
                  <td style="padding: 8px 0; color: #111827; text-align: right;">${city}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Datum</td>
                  <td style="padding: 8px 0; color: #111827; text-align: right;">${date}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Uhrzeit</td>
                  <td style="padding: 8px 0; color: #111827; text-align: right;">${time}</td>
                </tr>
                <tr style="border-top: 1px solid #e5e7eb;">
                  <td style="padding: 12px 0 8px; color: #6b7280; font-size: 14px;">Gesamtpreis</td>
                  <td style="padding: 12px 0 8px; color: #2d5016; font-weight: 700; font-size: 18px; text-align: right;">${price} €</td>
                </tr>
              </table>
            </div>
            <p style="color: #9ca3af; font-size: 12px;">Buchungsnummer: ${bookingId}</p>
          </div>
          <div style="padding: 16px 24px; text-align: center;">
            <p style="color: #9ca3af; font-size: 12px; margin: 0;">© GolfNow — Finde und buche Tee-Times</p>
          </div>
        </div>
      `,
    });
    return { success: true };
  } catch (error) {
    console.error("E-Mail senden fehlgeschlagen:", error);
    return { success: false, error };
  }
}
