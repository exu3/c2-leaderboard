"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { sql, type DisplayFormat } from "@/lib/db";
import { DISPLAY_FORMATS } from "@/lib/format";
import { clearSession, getSessionMemberId } from "@/lib/session";
import { syncMember } from "@/lib/sync";

async function requireMember() {
  const id = await getSessionMemberId();
  if (!id) redirect("/");
  return id;
}

export async function saveSettings(formData: FormData) {
  const id = await requireMember();
  const fmt = String(formData.get("display_format")) as DisplayFormat;
  if (!DISPLAY_FORMATS.some((f) => f.value === fmt)) throw new Error("Invalid display format");
  const kid = formData.get("is_kid_adaptive") === "on";
  const hidden = formData.get("hidden") === "on";
  await sql`update members set display_format = ${fmt}, is_kid_adaptive = ${kid}, hidden = ${hidden} where id = ${id}`;
  revalidatePath("/");
  redirect("/me?saved=1");
}

export async function syncNow() {
  const id = await requireMember();
  await syncMember(id);
  revalidatePath("/");
  redirect("/me?synced=1");
}

export async function deleteMe() {
  const id = await requireMember();
  await sql`delete from members where id = ${id}`; // workouts cascade
  await clearSession();
  redirect("/");
}
