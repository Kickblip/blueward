"use server"

import { auth } from "@clerk/nextjs/server"
import { cookies } from "next/headers"
import {
  ACTIVE_CLUB_COOKIE,
  clubIdSchema,
  isClubMember,
} from "@/lib/active-club"

export async function setActiveClub(
  value: number | null
): Promise<{ error: string | null }> {
  const { userId } = await auth()
  if (!userId) return { error: "Please sign in." }

  const parsed = clubIdSchema.nullable().safeParse(value)
  if (!parsed.success) return { error: "Invalid club." }

  const clubId = parsed.data
  if (clubId !== null && !(await isClubMember(userId, clubId))) {
    return { error: "You are no longer a member of this club." }
  }

  const cookieStore = await cookies()

  if (clubId === null) {
    cookieStore.delete(ACTIVE_CLUB_COOKIE)
  } else {
    cookieStore.set(ACTIVE_CLUB_COOKIE, `${userId}:${clubId}`, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    })
  }

  return { error: null }
}
