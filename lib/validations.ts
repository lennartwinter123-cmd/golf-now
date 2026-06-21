import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(2, "Name muss mindestens 2 Zeichen haben"),
  email: z.string().email("Ungültige E-Mail-Adresse"),
  password: z.string().min(6, "Passwort muss mindestens 6 Zeichen haben"),
  role: z.enum(["CLUB", "PLAYER"]),
});

export const loginSchema = z.object({
  email: z.string().email("Ungültige E-Mail-Adresse"),
  password: z.string().min(1, "Passwort ist erforderlich"),
});

export const courseSchema = z.object({
  name: z.string().min(2, "Name ist erforderlich"),
  country: z.string().min(2, "Land ist erforderlich"),
  city: z.string().min(2, "Stadt ist erforderlich"),
  holes: z.number().int().min(1).max(36),
  par: z.number().int().min(27).max(144),
  description: z.string().optional(),
});

export const teeTimeSchema = z.object({
  startTime: z.string().datetime(),
  maxPlayers: z.number().int().min(1).max(4),
  pricePerPlayer: z.number().min(0),
  courseId: z.string(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type CourseInput = z.infer<typeof courseSchema>;
export type TeeTimeInput = z.infer<typeof teeTimeSchema>;
