import { RecentGame } from "@/components/recent-game"
import {
  fetchRecentGames,
  fetchTopLadderPlayers,
  fetchPlayerBannersByPuuids,
  fetchLeaderboardPositionByPuuid,
} from "./actions"
import { PodiumRow } from "@/components/podium-row"
import { LeaderboardRow } from "@/components/leaderboard-row"
import { currentUser } from "@clerk/nextjs/server"
import { getActiveClubId } from "@/lib/active-club"

export default async function Home() {
  const [user, activeClubId] = await Promise.all([
    currentUser(),
    getActiveClubId(),
  ])
  const metadataPuuid = user?.privateMetadata.puuid
  const puuid = typeof metadataPuuid === "string" ? metadataPuuid : null

  const [games, players, leaderboardPosition] = await Promise.all([
    fetchRecentGames(3, activeClubId),
    fetchTopLadderPlayers(15, activeClubId),
    puuid ? fetchLeaderboardPositionByPuuid(puuid, activeClubId) : null,
  ])

  const podium = players.slice(0, 3)

  const banners = await fetchPlayerBannersByPuuids(
    podium.map((player) => player.puuid)
  )

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      <div className="col-span-2 flex flex-col gap-4">
        {players.length === 0 && (
          <div className="grid min-h-96 place-items-center rounded-md border p-4">
            <p className="text-sm text-muted-foreground">
              {activeClubId === null
                ? "No games have been imported yet."
                : "No leaderboard entries for current club members yet."}
            </p>
          </div>
        )}

        {podium.map((player, index) => (
          <PodiumRow
            key={player.riotIdGameName}
            size={index === 0 ? "large" : "small"}
            ranking={index + 1}
            stats={{
              mmr: player.mmr,
              played: player.gamesPlayed,
            }}
            name={player.riotIdGameName}
            puuid={player.puuid}
            bannerId={banners[player.puuid]}
          />
        ))}

        {players.slice(3).map((player, index) => (
          <LeaderboardRow
            key={player.riotIdGameName}
            variant={user && player.puuid === puuid ? "highlighted" : "default"}
            ranking={index + 4}
            stats={{
              mmr: player.mmr,
              played: player.gamesPlayed,
            }}
            name={player.riotIdGameName}
            puuid={player.puuid}
          />
        ))}

        {user && leaderboardPosition && leaderboardPosition.position > 15 && (
          <LeaderboardRow
            variant="highlighted"
            ranking={leaderboardPosition.position}
            stats={{
              mmr: leaderboardPosition.mmr,
              played: leaderboardPosition.gamesPlayed,
            }}
            name={leaderboardPosition.riotIdGameName}
            puuid={puuid!}
          />
        )}
      </div>
      <div className="invisible col-span-1 flex flex-col gap-4 md:visible">
        {games.map((g) => (
          <RecentGame
            key={g.matchId}
            players={g.players}
            gameEndTimestamp={g.gameEndTimestamp}
          />
        ))}
      </div>
    </div>
  )
}
