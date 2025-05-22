import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { calculateRunRate, formatOvers } from "@/lib/cricket-utils";
import { Undo, FastForward, Save } from "lucide-react";
import type { Match, Player, Innings, Ball, PlayerStats, InsertBall, InsertPlayerStats } from "@shared/schema";

interface LiveScoringProps {
  matchId: number;
  onWicketClick: () => void;
}

export function LiveScoring({ matchId, onWicketClick }: LiveScoringProps) {
  const [striker, setStriker] = useState<number | null>(null);
  const [nonStriker, setNonStriker] = useState<number | null>(null);
  const [bowler, setBowler] = useState<number | null>(null);
  const [currentOver, setCurrentOver] = useState<(number | string)[]>([]);
  const { toast } = useToast();

  // Fetch match data
  const { data: match } = useQuery<Match>({
    queryKey: [`/api/matches/${matchId}`],
  });

  // Fetch players from the group
  const { data: players = [] } = useQuery<Player[]>({
    queryKey: [`/api/groups/${match?.groupId}/players`],
    enabled: !!match?.groupId,
  });

  // Fetch innings
  const { data: innings = [] } = useQuery<Innings[]>({
    queryKey: [`/api/matches/${matchId}/innings`],
  });

  // Fetch balls
  const { data: balls = [] } = useQuery<Ball[]>({
    queryKey: [`/api/matches/${matchId}/balls`],
  });

  // Fetch player stats
  const { data: playerStats = [] } = useQuery<PlayerStats[]>({
    queryKey: [`/api/matches/${matchId}/player-stats`],
  });

  const currentInnings = innings.find(i => i.inningsNumber === match?.currentInnings);
  
  // Get team players based on match team arrays
  const battingTeamPlayers = currentInnings?.battingTeam === match?.team1Name
    ? players.filter(p => match?.team1Players.includes(p.id))
    : players.filter(p => match?.team2Players.includes(p.id));
    
  const bowlingTeamPlayers = currentInnings?.bowlingTeam === match?.team1Name
    ? players.filter(p => match?.team1Players.includes(p.id))
    : players.filter(p => match?.team2Players.includes(p.id));

  // Get current striker and non-striker stats
  const strikerStats = striker ? playerStats.find(s => s.playerId === striker && s.inningsId === currentInnings?.id) : null;
  const nonStrikerStats = nonStriker ? playerStats.find(s => s.playerId === nonStriker && s.inningsId === currentInnings?.id) : null;
  const bowlerStats = bowler ? playerStats.find(s => s.playerId === bowler && s.inningsId === currentInnings?.id) : null;

  // Calculate current over from balls (only count valid balls for over number)
  useEffect(() => {
    if (currentInnings) {
      const inningsBalls = balls.filter(b => b.inningsId === currentInnings.id);
      // Count only valid balls (exclude wides and no balls) for over calculation
      const validBalls = inningsBalls.filter(b => 
        !b.isExtra || (b.extraType !== 'wide' && b.extraType !== 'noball')
      );
      const currentOverNumber = Math.floor(validBalls.length / 6);
      const currentOverBalls = inningsBalls.filter(b => b.overNumber === currentOverNumber);
      setCurrentOver(currentOverBalls.map(b => b.isExtra ? b.extraType || 'E' : b.runs));
    }
  }, [balls, currentInnings]);

  // Record ball mutation
  const recordBallMutation = useMutation({
    mutationFn: async (ballData: InsertBall) => {
      const response = await apiRequest("POST", "/api/balls", ballData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/matches/${matchId}/balls`] });
      queryClient.invalidateQueries({ queryKey: [`/api/matches/${matchId}/innings`] });
      queryClient.invalidateQueries({ queryKey: [`/api/matches/${matchId}/player-stats`] });
    },
  });

  // Update player stats mutation
  const updateStatsMutation = useMutation({
    mutationFn: async (data: { statsId: number; updates: Partial<PlayerStats> }) => {
      const response = await apiRequest("PATCH", `/api/player-stats/${data.statsId}`, data.updates);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/matches/${matchId}/player-stats`] });
    },
  });

  // Create player stats mutation
  const createStatsMutation = useMutation({
    mutationFn: async (statsData: InsertPlayerStats) => {
      const response = await apiRequest("POST", "/api/player-stats", statsData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/matches/${matchId}/player-stats`] });
    },
  });

  const handleRunsScored = async (runs: number) => {
    if (!striker || !bowler || !currentInnings) {
      toast({
        title: "Error",
        description: "Please select striker and bowler first.",
        variant: "destructive",
      });
      return;
    }

    // Calculate valid balls (exclude wides and no balls from over count)
    const validBalls = balls.filter(b => 
      b.inningsId === currentInnings.id && 
      (!b.isExtra || (b.extraType !== 'wide' && b.extraType !== 'noball'))
    );

    const ballData: InsertBall = {
      matchId,
      inningsId: currentInnings.id,
      overNumber: Math.floor(validBalls.length / 6),
      ballNumber: (validBalls.length % 6) + 1,
      bowlerId: bowler,
      batsmanId: striker,
      runs,
      isWicket: false,
      isExtra: false,
    };

    await recordBallMutation.mutateAsync(ballData);

    // Update batsman stats
    if (strikerStats) {
      const updates = {
        runs: strikerStats.runs + runs,
        ballsFaced: strikerStats.ballsFaced + 1,
        fours: runs === 4 ? strikerStats.fours + 1 : strikerStats.fours,
        sixes: runs === 6 ? strikerStats.sixes + 1 : strikerStats.sixes,
      };
      await updateStatsMutation.mutateAsync({ statsId: strikerStats.id, updates });
    } else {
      // Create new stats if doesn't exist
      const statsData: InsertPlayerStats = {
        matchId,
        playerId: striker,
        inningsId: currentInnings.id,
        runs,
        ballsFaced: 1,
        fours: runs === 4 ? 1 : 0,
        sixes: runs === 6 ? 1 : 0,
        isOut: false,
        oversBowled: 0,
        ballsBowled: 0,
        runsConceded: 0,
        wicketsTaken: 0,
        maidens: 0,
      };
      await createStatsMutation.mutateAsync(statsData);
    }

    // Update bowler stats
    if (bowlerStats) {
      const updates = {
        ballsBowled: bowlerStats.ballsBowled + 1,
        runsConceded: bowlerStats.runsConceded + runs,
        oversBowled: Math.floor((bowlerStats.ballsBowled + 1) / 6),
      };
      await updateStatsMutation.mutateAsync({ statsId: bowlerStats.id, updates });
    } else {
      // Create new bowler stats
      const statsData: InsertPlayerStats = {
        matchId,
        playerId: bowler,
        inningsId: currentInnings.id,
        runs: 0,
        ballsFaced: 0,
        fours: 0,
        sixes: 0,
        isOut: false,
        oversBowled: 0,
        ballsBowled: 1,
        runsConceded: runs,
        wicketsTaken: 0,
        maidens: 0,
      };
      await createStatsMutation.mutateAsync(statsData);
    }

    // Switch strike for odd runs
    if (runs % 2 === 1) {
      const temp = striker;
      setStriker(nonStriker);
      setNonStriker(temp);
    }

    toast({
      title: "Ball Recorded",
      description: `${runs} run${runs !== 1 ? 's' : ''} scored.`,
    });
  };

  const handleExtra = async (extraType: string, runs: number = 1) => {
    if (!striker || !bowler || !currentInnings) {
      toast({
        title: "Error",
        description: "Please select striker and bowler first.",
        variant: "destructive",
      });
      return;
    }

    // Calculate valid balls (exclude wides and no balls from over count)
    const validBalls = balls.filter(b => 
      b.inningsId === currentInnings.id && 
      (!b.isExtra || (b.extraType !== 'wide' && b.extraType !== 'noball'))
    );
    
    // For wides and no balls, don't increment the ball count
    const currentBallNumber = extraType === 'wide' || extraType === 'noball' ? 
      (validBalls.length % 6) + 1 : 
      (validBalls.length % 6) + 1;
    
    const ballData: InsertBall = {
      matchId,
      inningsId: currentInnings.id,
      overNumber: Math.floor(validBalls.length / 6),
      ballNumber: currentBallNumber,
      bowlerId: bowler,
      batsmanId: striker,
      runs,
      isWicket: false,
      isExtra: true,
      extraType,
    };

    await recordBallMutation.mutateAsync(ballData);

    // Update bowler stats (extras count as runs conceded)
    if (bowlerStats) {
      const updates = {
        runsConceded: bowlerStats.runsConceded + runs,
        ballsBowled: extraType === 'wide' || extraType === 'noball' ? bowlerStats.ballsBowled : bowlerStats.ballsBowled + 1,
      };
      await updateStatsMutation.mutateAsync({ statsId: bowlerStats.id, updates });
    }

    // Switch strike for odd runs in byes and leg-byes
    if ((extraType === 'bye' || extraType === 'legbye') && runs % 2 === 1) {
      const temp = striker;
      setStriker(nonStriker);
      setNonStriker(temp);
    }

    toast({
      title: "Extra Recorded",
      description: `${runs} run${runs !== 1 ? 's' : ''} - ${extraType.charAt(0).toUpperCase() + extraType.slice(1)}.`,
    });
  };

  if (!match || !currentInnings) {
    return <div>Loading...</div>;
  }

  const totalRuns = balls
    .filter(b => b.inningsId === currentInnings.id)
    .reduce((sum, ball) => sum + ball.runs, 0);
  
  const totalWickets = balls
    .filter(b => b.inningsId === currentInnings.id && b.isWicket)
    .length;

  const totalBalls = balls.filter(b => b.inningsId === currentInnings.id && !b.isExtra).length;
  const runRate = calculateRunRate(totalRuns, totalBalls);

  return (
    <Card className="bg-white rounded-xl shadow-lg">
      <CardContent className="p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-4">
          <div className="mb-4 lg:mb-0">
            <h3 className="text-lg font-bold text-gray-900">{currentInnings.battingTeam}</h3>
            <div className="flex items-center space-x-4 mt-2">
              <span className="text-3xl font-bold text-blue-700">{totalRuns}/{totalWickets}</span>
              <span className="text-lg text-gray-600">({formatOvers(totalBalls)} overs)</span>
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-500">Run Rate</div>
            <div className="text-xl font-bold text-green-600">{runRate}</div>
          </div>
        </div>

        {/* Current Players */}
        <div className="grid md:grid-cols-2 gap-4 mb-6">
          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="font-medium text-gray-700 mb-2">On Strike</h4>
            <Select value={striker?.toString() || ""} onValueChange={(value) => setStriker(parseInt(value))}>
              <SelectTrigger>
                <SelectValue placeholder="Select Batsman" />
              </SelectTrigger>
              <SelectContent>
                {battingTeamPlayers.map((player) => (
                  <SelectItem key={player.id} value={player.id.toString()}>
                    {player.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {strikerStats && (
              <div className="mt-2 text-sm text-gray-600">
                {strikerStats.runs}* ({strikerStats.ballsFaced} balls, {strikerStats.fours} fours, {strikerStats.sixes} sixes)
              </div>
            )}
          </div>
          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="font-medium text-gray-700 mb-2">Non-Strike</h4>
            <Select value={nonStriker?.toString() || ""} onValueChange={(value) => setNonStriker(parseInt(value))}>
              <SelectTrigger>
                <SelectValue placeholder="Select Batsman" />
              </SelectTrigger>
              <SelectContent>
                {battingTeamPlayers.map((player) => (
                  <SelectItem key={player.id} value={player.id.toString()}>
                    {player.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {nonStrikerStats && (
              <div className="mt-2 text-sm text-gray-600">
                {nonStrikerStats.runs}* ({nonStrikerStats.ballsFaced} balls, {nonStrikerStats.fours} fours)
              </div>
            )}
          </div>
        </div>

        {/* Current Bowler */}
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <h4 className="font-medium text-gray-700 mb-2">Current Bowler</h4>
          <Select value={bowler?.toString() || ""} onValueChange={(value) => setBowler(parseInt(value))}>
            <SelectTrigger>
              <SelectValue placeholder="Select Bowler" />
            </SelectTrigger>
            <SelectContent>
              {bowlingTeamPlayers.map((player) => (
                <SelectItem key={player.id} value={player.id.toString()}>
                  {player.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {bowlerStats && (
            <div className="mt-2 text-sm text-gray-600">
              {formatOvers(bowlerStats.ballsBowled)}-{bowlerStats.maidens}-{bowlerStats.runsConceded}-{bowlerStats.wicketsTaken} 
              (Economy: {bowlerStats.ballsBowled > 0 ? (bowlerStats.runsConceded / (bowlerStats.ballsBowled / 6)).toFixed(2) : '0.00'})
            </div>
          )}
        </div>

        {/* Current Over Display */}
        <div className="bg-blue-50 rounded-lg p-4 mb-6">
          <h4 className="font-medium text-blue-700 mb-2">This Over</h4>
          <div className="flex flex-wrap gap-2">
            {currentOver.map((ball, index) => (
              <span
                key={index}
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  ball === 4 || ball === 6
                    ? 'bg-green-500 text-white'
                    : typeof ball === 'string'
                    ? 'bg-yellow-500 text-white'
                    : 'bg-gray-300 text-gray-700'
                }`}
              >
                {typeof ball === 'string' ? ball.charAt(0).toUpperCase() : ball}
              </span>
            ))}
            {currentOver.length < 6 && (
              <span className="w-10 h-8 bg-gray-200 border-2 border-dashed border-gray-400 rounded-full flex items-center justify-center text-xs font-medium">
                ?
              </span>
            )}
          </div>
        </div>

        {/* Scoring Buttons */}
        <div className="space-y-4">
          <h4 className="font-medium text-gray-700">Record Ball</h4>
          
          {/* Runs */}
          <div>
            <label className="text-sm text-gray-600 mb-2 block">Runs Scored</label>
            <div className="grid grid-cols-4 md:grid-cols-7 gap-2">
              {[0, 1, 2, 3, 4, 5, 6].map((runs) => (
                <Button
                  key={runs}
                  onClick={() => handleRunsScored(runs)}
                  className={`font-bold py-3 px-4 rounded-lg transition-colors ${
                    runs === 0
                      ? 'bg-gray-100 hover:bg-gray-200 text-gray-800'
                      : runs === 4 || runs === 6
                      ? 'bg-green-500 hover:bg-green-600 text-white'
                      : 'bg-blue-100 hover:bg-blue-200 text-blue-800'
                  }`}
                >
                  {runs}
                </Button>
              ))}
            </div>
          </div>

          {/* Extras and Wicket */}
          <div>
            <label className="text-sm text-gray-600 mb-2 block">Extras & Wicket</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-3">
              <Button
                onClick={() => handleExtra('wide')}
                className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-3 px-4 rounded-lg transition-colors"
              >
                Wide
              </Button>
              <Button
                onClick={() => handleExtra('noball')}
                className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-3 px-4 rounded-lg transition-colors"
              >
                No Ball
              </Button>
              <Button
                onClick={() => handleExtra('legbye')}
                className="bg-orange-400 hover:bg-orange-500 text-white font-bold py-3 px-4 rounded-lg transition-colors"
              >
                Leg Bye
              </Button>
              <Button
                onClick={onWicketClick}
                className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded-lg transition-colors"
              >
                Wicket
              </Button>
            </div>
            
            {/* Byes with run options */}
            <div>
              <label className="text-sm text-gray-600 mb-1 block">Byes</label>
              <div className="grid grid-cols-4 gap-2">
                <Button
                  onClick={() => handleExtra('bye', 1)}
                  className="bg-orange-400 hover:bg-orange-500 text-white font-bold py-2 px-3 rounded-lg transition-colors text-sm"
                >
                  1 Bye
                </Button>
                <Button
                  onClick={() => handleExtra('bye', 2)}
                  className="bg-orange-400 hover:bg-orange-500 text-white font-bold py-2 px-3 rounded-lg transition-colors text-sm"
                >
                  2 Byes
                </Button>
                <Button
                  onClick={() => handleExtra('bye', 3)}
                  className="bg-orange-400 hover:bg-orange-500 text-white font-bold py-2 px-3 rounded-lg transition-colors text-sm"
                >
                  3 Byes
                </Button>
                <Button
                  onClick={() => handleExtra('bye', 4)}
                  className="bg-orange-400 hover:bg-orange-500 text-white font-bold py-2 px-3 rounded-lg transition-colors text-sm"
                >
                  4 Byes
                </Button>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap gap-2 pt-4 border-t border-gray-200">
            <Button variant="secondary" className="bg-gray-500 hover:bg-gray-600 text-white">
              <Undo className="w-4 h-4 mr-2" />
              Undo
            </Button>
            <Button className="bg-green-600 hover:bg-green-700 text-white">
              <FastForward className="w-4 h-4 mr-2" />
              End Over
            </Button>
            <Button className="bg-blue-700 hover:bg-blue-800 text-white">
              <Save className="w-4 h-4 mr-2" />
              Save Match
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
