"use server";

import { redirect } from "next/navigation";
import { childSchema } from "@/lib/child";
import { isRateLimited } from "@/lib/rate-limit";
import { createSession } from "@/lib/session";

export async function saveChild(formData: FormData): Promise<void> {
  if (await isRateLimited("form")) redirect("/formularz?blad=limit");

  // Unknown fields (including "consent") are stripped by the schema.
  const parsed = childSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success || formData.get("consent") !== "on") {
    redirect("/formularz?blad=dane");
  }

  await createSession(parsed.data);
  redirect("/kontakty");
}
