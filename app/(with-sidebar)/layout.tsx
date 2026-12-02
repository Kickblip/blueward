import { AppSidebar } from "@/components/app-sidebar"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { SearchButton } from "@/components/search"
import { DailyReward } from "@/components/daily-reward"
import { currentUser } from "@clerk/nextjs/server"
import { db } from "@/lib/db"
import { eq } from "drizzle-orm"
import { players } from "@/lib/schema"
import { Footer } from "@/components/footer"
// import { AdSlot } from "@/components/ad-slot"
import { UserBalance } from "@/components/user-balance"
import { PromoCode } from "@/components/promo-code"
import { ThemeToggle } from "@/components/theme-toggle"
import { redirect } from "next/navigation"
import { AnnouncementBanner } from "@/components/announcement-banner"
import { getActiveClubId } from "@/lib/active-club"

export default async function Layout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const [user, activeClubId] = await Promise.all([
    currentUser(),
    getActiveClubId(),
  ])

  if (user && typeof user.privateMetadata.puuid !== "string") {
    redirect("/claim-riot")
  }

  const player = user
    ? await db.query.players.findFirst({
        where: eq(players.authId, user.id),
        columns: { lastDailyClaimDate: true },
        with: {
          clubMemberships: {
            columns: {},
            with: {
              club: {
                columns: {
                  id: true,
                  name: true,
                  logoKey: true,
                },
              },
            },
          },
        },
      })
    : null

  const today = new Date().toISOString().slice(0, 10)
  const claimed = player?.lastDailyClaimDate === today
  const userClubs = (
    player?.clubMemberships.map(({ club }) => club) ?? []
  ).sort((a, b) => a.name.localeCompare(b.name))

  return (
    <SidebarProvider defaultOpen={false}>
      <AppSidebar
        user={user}
        userClubs={userClubs}
        activeClubId={activeClubId}
      />
      <SidebarInset>
        <AnnouncementBanner />

        <header className="z-20 flex h-16 shrink-0 items-center justify-between">
          <div className="flex items-center gap-2 px-4">
            <SidebarTrigger className="-ml-1" variant="secondary" />
            {user && <DailyReward claimed={claimed} />}
            {user && <PromoCode />}
          </div>

          <div className="flex items-center gap-2 px-4">
            <ThemeToggle />
            {user && <UserBalance />}
            <SearchButton />
          </div>
        </header>

        <div className="z-10 flex w-full gap-4 p-4">
          {/* <AdSlot
            name="left-rail"
            className="hidden h-[600px] w-[160px] shrink-0 2xl:grid"
          /> */}

          <main className="mx-auto flex w-full max-w-7xl min-w-0 flex-1 flex-col">
            {children}
          </main>

          {/* <AdSlot
            name="right-rail"
            className="hidden h-[600px] w-[160px] shrink-0 2xl:grid"
          /> */}
        </div>

        <Footer />
      </SidebarInset>
    </SidebarProvider>
  )
}
