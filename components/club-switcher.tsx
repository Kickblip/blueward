"use client"

import { useTransition } from "react"
import { toast } from "sonner"
import { setActiveClub } from "@/app/(with-sidebar)/club-selection-actions"
import { ChevronsUpDown, Globe } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"

export type SidebarClub = {
  id: number
  name: string
  logoKey: string | null
}

export function ClubSwitcher({
  clubs,
  activeClubId,
}: {
  clubs: SidebarClub[]
  activeClubId: number | null
}) {
  const [isPending, startTransition] = useTransition()
  const { isMobile } = useSidebar()
  const activeClub = clubs.find((club) => club.id === activeClubId)
  const label = activeClub?.name ?? "Global"

  function selectClub(value: string) {
    if (isPending) return

    startTransition(async () => {
      try {
        const result = await setActiveClub(
          value === "global" ? null : Number(value)
        )
        if (result.error) toast.error(result.error)
      } catch {
        toast.error("Could not change club. Please try again.")
      }
    })
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              disabled={isPending}
              tooltip={label}
              className="data-[state=open]:bg-sidebar-accent"
            >
              <ClubAvatar club={activeClub} />

              <span className="grid min-w-0 flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
                <span className="truncate font-oswald text-base font-semibold">
                  {label}
                </span>
                <span className="text-xs text-muted-foreground">
                  {activeClub ? "Club view" : "All clubs"}
                </span>
              </span>

              <ChevronsUpDown className="ml-auto size-4 group-data-[collapsible=icon]:hidden" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            side={isMobile ? "bottom" : "right"}
            sideOffset={8}
            className="w-64"
          >
            <DropdownMenuLabel>Your clubs</DropdownMenuLabel>

            <DropdownMenuRadioGroup
              value={activeClub ? String(activeClub.id) : "global"}
              onValueChange={selectClub}
            >
              {clubs.map((club) => (
                <DropdownMenuRadioItem
                  key={club.id}
                  value={String(club.id)}
                  textValue={club.name}
                >
                  <ClubAvatar club={club} size="sm" />
                  <span className="truncate">{club.name}</span>
                </DropdownMenuRadioItem>
              ))}

              {clubs.length > 0 && <DropdownMenuSeparator />}

              <DropdownMenuRadioItem value="global">
                <ClubAvatar size="sm" />
                <span>Global</span>
              </DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}

function ClubAvatar({
  club,
  size,
}: {
  club?: SidebarClub
  size?: "default" | "sm"
}) {
  return (
    <Avatar size={size} className="rounded-sm after:rounded-sm">
      <AvatarImage
        className="rounded-sm"
        src={
          club?.logoKey
            ? `${process.env.NEXT_PUBLIC_R2_PUBLIC_BASE_URL}/${club.logoKey}`
            : undefined
        }
        alt=""
      />
      <AvatarFallback className="rounded-sm">
        {club ? (
          club.name.charAt(0).toUpperCase()
        ) : (
          <Globe className="size-4!" />
        )}
      </AvatarFallback>
    </Avatar>
  )
}
