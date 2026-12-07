import { z } from "zod";

// Everything here ends up in the character's prompt, so fields stay short.
export const NAME_MAX_LENGTH = 30;
export const DETAILS_MAX_LENGTH = 120;
export const MIN_AGE = 2;
export const MAX_AGE = 12;

// Collapses whitespace so a field cannot smuggle extra lines into the prompt.
const singleLine = (max: number) =>
  z
    .string()
    .transform((value) => value.replace(/\s+/g, " ").trim())
    .pipe(z.string().max(max));

export const childSchema = z.object({
  name: singleLine(NAME_MAX_LENGTH).pipe(z.string().min(1)),
  age: z.coerce.number().int().min(MIN_AGE).max(MAX_AGE),
  gender: z.enum(["boy", "girl"]),
  achievements: singleLine(DETAILS_MAX_LENGTH).default(""),
  favorites: singleLine(DETAILS_MAX_LENGTH).default(""),
  wish: singleLine(DETAILS_MAX_LENGTH).default(""),
});

export type Child = z.infer<typeof childSchema>;
