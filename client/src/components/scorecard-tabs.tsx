import { useQuery } from "@tanstack/react-query";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { formatOvers, calculateStrikeRate, calculateEconomy } from "@/lib/cricket-utils";
import type { Match, Player, Innings, Ball, PlayerStats } from "@shared/schema";

interface ScorecardTabsProps {
  matchId: number;
}

export function ScorecardTabs({ matchId }: ScorecardTabsProps) {
  // Fetch all data
  const { data: match } = useQuery<Match>({
    queryKey: [`/api/matches/${matchId}`],
  });

  // Fetch players from the group
  const { data: players = [] } = useQuery<Player[]>({
    queryKey: [`/api/groups/${match?.groupId}/players`],
    enabled: !!match?.groupId,
  });

  const { data: innings = [] } = useQuery<Innings[]>({
    queryKey: [`/api/matches/${matchId}/innings`],
  });

  const { data: balls = [] } = useQuery<Ball[]>({
    queryKey: [`/api/matches/${matchId}/balls`],
  });

  const { data: playerStats = [] } = useQuery<PlayerStats[]>({
    queryKey: [`/api/matches/${matchId}/player-stats`],
  });

  const { data: allMatches = [] } = useQuery<Match[]>({
    queryKey: ["/api/matches"],
  });

  const currentInnings = innings.find(i => i.inningsNumber === match?.currentInnings);

  // Get team players based on match team arrays
  const battingTeamPlayers =
    currentInnings?.battingTeam === match?.team1Name
      ? players.filter(p => match?.team1Players.includes(p.id))
      : players.filter(p => match?.team2Players.includes(p.id));

  const bowlingTeamPlayers =
    currentInnings?.bowlingTeam === match?.team1Name
      ? players.filter(p => match?.team1Players.includes(p.id))
      : players.filter(p => match?.team2Players.includes(p.id));

  // Get batting stats for current innings
  const battingStats = battingTeamPlayers
    .map(player => {
      const stats = playerStats.find(s => s.playerId === player.id && s.inningsId === currentInnings?.id);
      return {
        player,
        stats: stats || {
          runs: 0,
          ballsFaced: 0,
          fours: 0,
          sixes: 0,
          isOut: false,
          wicketType: null,
        },
      };
    })
    .filter(({ stats }) => stats.ballsFaced > 0 || stats.isOut);

  // Get bowling stats for current innings
  /**
  const bowlingStats = bowlingTeamPlayers.map(player => {
    const stats = playerStats.find(s => s.playerId === player.id && s.inningsId === currentInnings?.id);
    return {
      player,
      stats: stats || {
        oversBowled: 0,
        ballsBowled: 0,
        runsConceded: 0,
        wicketsTaken: 0,
        maidens: 0,
      }
    };
  }).filter(({ stats }) => stats.ballsBowled > 0);

 */
  const bowlingStats = bowlingTeamPlayers
    .map(player => {
      const playerBalls = balls.filter(b => b.bowlerId === player.id && b.inningsId === currentInnings?.id);
      const runsConceded = playerBalls.reduce((sum, ball) => sum + ball.runs, 0);
      const wicketsTaken = playerBalls.filter(ball => ball.isWicket).length;
      const maidens = playerBalls.reduce((overs, ball) => {
        const overKey = `${ball.overNumber}`;
        overs[overKey] = (overs[overKey] || 0) + ball.runs;
        return overs;
      }, {} as Record<string, number>);
      const maidenOvers = Object.values(maidens).filter(runs => runs === 0).length;
      const validBalls = playerBalls.filter(ball => !ball.isExtra || (ball.extraType !== "wide" && ball.extraType !== "noball"));

      return {
        player,
        stats: {
          oversBowled: Math.floor(validBalls.length / 6),
          ballsBowled: validBalls.length,
          runsConceded,
          wicketsTaken,
          maidens: maidenOvers,
        },
      };
    })
    .filter(({ stats }) => stats.ballsBowled > 0);

  // Calculate totals
  const totalRuns = balls.filter(b => b.inningsId === currentInnings?.id).reduce((sum, ball) => sum + ball.runs, 0);

  const totalWickets = balls.filter(b => b.inningsId === currentInnings?.id && b.isWicket).length;

  const totalBalls = balls.filter(b => b.inningsId === currentInnings?.id && !b.isExtra).length;
  const extras = balls.filter(b => b.inningsId === currentInnings?.id && b.isExtra).reduce((sum, ball) => sum + ball.runs, 0);

  // Ball by ball commentary
  const ballByBall = balls
    .filter(b => b.inningsId === currentInnings?.id)
    .sort((a, b) => b.id - a.id) // Latest first
    .slice(0, 20); // Show last 20 balls

  const getPlayerName = (playerId: number) => {
    return players.find(p => p.id === playerId)?.name || "Unknown";
  };

  const getBallDescription = (ball: Ball) => {
    const batsman = getPlayerName(ball.batsmanId);
    const bowler = getPlayerName(ball.bowlerId);

    if (ball.isWicket) {
      return `${bowler} to ${batsman}, WICKET - ${ball.wicketType || "out"}`;
    } else if (ball.isExtra) {
      return `${bowler} to ${batsman}, ${ball.extraType?.toUpperCase()} - Extra run`;
    } else if (ball.runs === 4) {
      return `${bowler} to ${batsman}, FOUR - Boundary!`;
    } else if (ball.runs === 6) {
      return `${bowler} to ${batsman}, SIX - Maximum!`;
    } else {
      return `${bowler} to ${batsman}, ${ball.runs} run${ball.runs !== 1 ? "s" : ""}`;
    }
  };

  if (!match || !currentInnings) {
    return <div>Loading...</div>;
  }

  return (
    <Card className="bg-white rounded-xl shadow-lg">
      <Tabs defaultValue="scorecard" className="w-full">
        <div className="border-b border-gray-200">
          <TabsList className="grid w-full grid-cols-4 bg-transparent p-0">
            <TabsTrigger
              value="scorecard"
              className="py-4 px-6 border-b-2 border-transparent data-[state=active]:border-blue-700 data-[state=active]:text-blue-700"
            >
              Live Scorecard
            </TabsTrigger>
            <TabsTrigger
              value="bowling"
              className="py-4 px-6 border-b-2 border-transparent data-[state=active]:border-blue-700 data-[state=active]:text-blue-700"
            >
              Bowling Stats
            </TabsTrigger>
            <TabsTrigger
              value="commentary"
              className="py-4 px-6 border-b-2 border-transparent data-[state=active]:border-blue-700 data-[state=active]:text-blue-700"
            >
              Ball by Ball
            </TabsTrigger>
            <TabsTrigger
              value="matches"
              className="py-4 px-6 border-b-2 border-transparent data-[state=active]:border-blue-700 data-[state=active]:text-blue-700"
            >
              Saved Matches
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="scorecard" className="p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">{currentInnings.battingTeam} - Batting</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left border-b border-gray-200">
                  <th className="pb-3 text-sm font-medium text-gray-500">Batsman</th>
                  <th className="pb-3 text-sm font-medium text-gray-500 text-center">R</th>
                  <th className="pb-3 text-sm font-medium text-gray-500 text-center">B</th>
                  <th className="pb-3 text-sm font-medium text-gray-500 text-center">4s</th>
                  <th className="pb-3 text-sm font-medium text-gray-500 text-center">6s</th>
                  <th className="pb-3 text-sm font-medium text-gray-500 text-center">SR</th>
                </tr>
              </thead>
              <tbody>
                {battingStats.map(({ player, stats }) => (
                  <tr key={player.id} className="border-b border-gray-100">
                    <td className="py-3">
                      <div className="font-medium text-gray-900">
                        {player.name} {!stats.isOut ? "*" : ""}
                      </div>
                      <div className="text-sm text-gray-500">{stats.isOut ? stats.wicketType || "out" : "not out"}</div>
                    </td>
                    <td className="py-3 text-center font-medium">{stats.runs}</td>
                    <td className="py-3 text-center">{stats.ballsFaced}</td>
                    <td className="py-3 text-center">{stats.fours}</td>
                    <td className="py-3 text-center">{stats.sixes}</td>
                    <td className="py-3 text-center font-medium text-green-600">{calculateStrikeRate(stats.runs, stats.ballsFaced)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Extras and Total */}
          <div className="mt-6 border-t border-gray-200 pt-4">
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>Extras</span>
              <span className="font-medium">{extras}</span>
            </div>
            <div className="flex justify-between text-lg font-bold text-gray-900">
              <span>
                Total ({totalWickets} wickets, {formatOvers(totalBalls)} overs)
              </span>
              <span>
                {totalRuns}/{totalWickets}
              </span>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="bowling" className="p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">{currentInnings.bowlingTeam} - Bowling</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left border-b border-gray-200">
                  <th className="pb-3 text-sm font-medium text-gray-500">Bowler</th>
                  <th className="pb-3 text-sm font-medium text-gray-500 text-center">O</th>
                  <th className="pb-3 text-sm font-medium text-gray-500 text-center">M</th>
                  <th className="pb-3 text-sm font-medium text-gray-500 text-center">R</th>
                  <th className="pb-3 text-sm font-medium text-gray-500 text-center">W</th>
                  <th className="pb-3 text-sm font-medium text-gray-500 text-center">Econ</th>
                </tr>
              </thead>
              <tbody>
                {bowlingStats.map(({ player, stats }) => (
                  <tr key={player.id} className="border-b border-gray-100">
                    <td className="py-3 font-medium text-gray-900">{player.name}</td>
                    <td className="py-3 text-center">{formatOvers(stats.ballsBowled)}</td>
                    <td className="py-3 text-center">{stats.maidens}</td>
                    <td className="py-3 text-center">{stats.runsConceded}</td>
                    <td className="py-3 text-center font-medium text-red-600">{stats.wicketsTaken}</td>
                    <td className="py-3 text-center">{calculateEconomy(stats.runsConceded, stats.ballsBowled)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        <TabsContent value="commentary" className="p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Ball by Ball Commentary</h3>
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {ballByBall.map(ball => (
              <div
                key={ball.id}
                className={`border-l-4 pl-4 py-2 ${
                  ball.isWicket ? "border-red-600" : ball.runs === 4 || ball.runs === 6 ? "border-green-500" : "border-blue-700"
                }`}
              >
                <div className="flex justify-between items-start mb-1">
                  <span className="font-medium text-gray-900">
                    {ball.overNumber}.{ball.ballNumber}
                  </span>
                  <span className="text-sm text-gray-500">
                    {totalRuns}/{totalWickets}
                  </span>
                </div>
                <p className="text-sm text-gray-700">{getBallDescription(ball)}</p>
              </div>
            ))}
            {ballByBall.length === 0 && (
              <div className="text-center text-gray-500 py-8">No balls recorded yet. Start scoring to see commentary here.</div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="matches" className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-gray-900">Saved Matches</h3>
            <Button className="bg-blue-700 text-white hover:bg-blue-800">
              <Download className="w-4 h-4 mr-2" />
              Export All
            </Button>
          </div>
          <div className="space-y-4">
            {allMatches.map(match => (
              <div key={match.id} className="border border-gray-200 rounded-lg p-4 hover:border-blue-700 transition-colors">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h4 className="font-medium text-gray-900">
                      {match.team1} vs {match.team2}
                    </h4>
                    <p className="text-sm text-gray-600">
                      {new Date(match.createdAt).toLocaleDateString()} • {new Date(match.createdAt).toLocaleTimeString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium text-gray-900">Status: {match.isComplete ? "Complete" : "In Progress"}</div>
                    {match.result && <div className="text-sm text-gray-600">{match.result}</div>}
                  </div>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-gray-100">
                  <span className="text-sm text-green-600 font-medium">{match.isComplete ? match.result : "Match in progress"}</span>
                  <div className="space-x-2">
                    <Button variant="ghost" size="sm" className="text-blue-700 hover:text-blue-800">
                      View
                    </Button>
                    <Button variant="ghost" size="sm" className="text-gray-500 hover:text-gray-700">
                      Delete
                    </Button>
                  </div>
                </div>
              </div>
            ))}
            {allMatches.length === 0 && <div className="text-center text-gray-500 py-8">No matches saved yet. Create and save your first match!</div>}
          </div>
        </TabsContent>
      </Tabs>
    </Card>
  );
}
