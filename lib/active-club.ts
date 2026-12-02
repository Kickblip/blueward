import "server-only"

import { cache } from "react"
import { auth } from "@clerk/nextjs/server"
import { cookies } from "next/headers"
import { and, eq } from "drizzle-orm"
import { z } from "zod"
import { db } from "@/lib/db"
import { clubMembers, players } from "@/lib/schema"

export const ACTIVE_CLUB_COOKIE = "blueward_active_club"
export const clubIdSchema = z.number().int().positive()

export async function isClubMember(userId: string, clubId: number) {
  const [membership] = await db
    .select({ clubId: clubMembers.clubId })
    .from(clubMembers)
    .innerJoin(players, eq(players.id, clubMembers.playerId))
    .where(and(eq(clubMembers.clubId, clubId), eq(players.authId, userId)))
    .limit(1)

  return Boolean(membership)
}

export const getActiveClubId = cache(async (): Promise<number | null> => {
  const { userId } = await auth()
  if (!userId) return null

  const value = (await cookies()).get(ACTIVE_CLUB_COOKIE)?.value
  if (!value?.startsWith(`${userId}:`)) return null

  const parsed = clubIdSchema.safeParse(Number(value.slice(userId.length + 1)))
  if (!parsed.success) return null

  return (await isClubMember(userId, parsed.data)) ? parsed.data : null
})
