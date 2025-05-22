import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { InsertMatch, InsertPlayer, InsertInnings, InsertPlayerStats } from "@shared/schema";

interface MatchSetupProps {
  onMatchStart: (matchId: number) => void;
}

export function MatchSetup({ onMatchStart }: MatchSetupProps) {
  const [team1, setTeam1] = useState("Mumbai Indians");
  const [team2, setTeam2] = useState("Chennai Super Kings");
  const [team1Players, setTeam1Players] = useState<string[]>([
    "Rohit Sharma", "Suryakumar Yadav", "Ishan Kishan", "Tilak Varma", "Hardik Pandya"
  ]);
  const [team2Players, setTeam2Players] = useState<string[]>([
    "Ruturaj Gaikwad", "Ravindra Jadeja", "MS Dhoni", "Deepak Chahar", "Matheesha Pathirana"
  ]);
  const { toast } = useToast();

  const createMatchMutation = useMutation({
    mutationFn: async (matchData: InsertMatch) => {
      const response = await apiRequest("POST", "/api/matches", matchData);
      return response.json();
    },
    onSuccess: async (match) => {
      // Create players for both teams
      const allPlayers = [
        ...team1Players.map(name => ({ name, team: team1, matchId: match.id })),
        ...team2Players.map(name => ({ name, team: team2, matchId: match.id }))
      ];

      for (const playerData of allPlayers) {
        await apiRequest("POST", "/api/players", playerData);
      }

      // Create first innings
      const inningsData: InsertInnings = {
        matchId: match.id,
        inningsNumber: 1,
        battingTeam: team1,
        bowlingTeam: team2,
      };
      
      await apiRequest("POST", "/api/innings", inningsData);

      toast({
        title: "Match Started!",
        description: `${team1} vs ${team2} match has been created.`,
      });

      onMatchStart(match.id);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create match. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleStartMatch = () => {
    if (!team1 || !team2) {
      toast({
        title: "Error",
        description: "Please enter both team names.",
        variant: "destructive",
      });
      return;
    }

    const matchData: InsertMatch = {
      team1,
      team2,
      currentInnings: 1,
      isComplete: false,
    };

    createMatchMutation.mutate(matchData);
  };

  const addPlayer = (team: 1 | 2) => {
    if (team === 1) {
      setTeam1Players([...team1Players, ""]);
    } else {
      setTeam2Players([...team2Players, ""]);
    }
  };

  const updatePlayer = (team: 1 | 2, index: number, name: string) => {
    if (team === 1) {
      const updated = [...team1Players];
      updated[index] = name;
      setTeam1Players(updated);
    } else {
      const updated = [...team2Players];
      updated[index] = name;
      setTeam2Players(updated);
    }
  };

  const removePlayer = (team: 1 | 2, index: number) => {
    if (team === 1) {
      setTeam1Players(team1Players.filter((_, i) => i !== index));
    } else {
      setTeam2Players(team2Players.filter((_, i) => i !== index));
    }
  };

  return (
    <Card className="bg-white rounded-xl shadow-lg">
      <CardContent className="p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Match Setup</h2>
        
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <div>
            <Label htmlFor="team1" className="block text-sm font-medium text-gray-700 mb-2">
              Team 1
            </Label>
            <Input
              id="team1"
              value={team1}
              onChange={(e) => setTeam1(e.target.value)}
              placeholder="Enter team name"
              className="w-full"
            />
          </div>
          <div>
            <Label htmlFor="team2" className="block text-sm font-medium text-gray-700 mb-2">
              Team 2
            </Label>
            <Input
              id="team2"
              value={team2}
              onChange={(e) => setTeam2(e.target.value)}
              placeholder="Enter team name"
              className="w-full"
            />
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-6">
          {/* Team 1 Players */}
          <div>
            <Label className="block text-sm font-medium text-gray-700 mb-2">
              {team1} Players
            </Label>
            <div className="space-y-2">
              {team1Players.map((player, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    value={player}
                    onChange={(e) => updatePlayer(1, index, e.target.value)}
                    placeholder={`Player ${index + 1}`}
                    className="flex-1"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => removePlayer(1, index)}
                    className="px-2"
                  >
                    ×
                  </Button>
                </div>
              ))}
              <Button
                variant="outline"
                size="sm"
                onClick={() => addPlayer(1)}
                className="w-full"
              >
                Add Player
              </Button>
            </div>
          </div>

          {/* Team 2 Players */}
          <div>
            <Label className="block text-sm font-medium text-gray-700 mb-2">
              {team2} Players
            </Label>
            <div className="space-y-2">
              {team2Players.map((player, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    value={player}
                    onChange={(e) => updatePlayer(2, index, e.target.value)}
                    placeholder={`Player ${index + 1}`}
                    className="flex-1"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => removePlayer(2, index)}
                    className="px-2"
                  >
                    ×
                  </Button>
                </div>
              ))}
              <Button
                variant="outline"
                size="sm"
                onClick={() => addPlayer(2)}
                className="w-full"
              >
                Add Player
              </Button>
            </div>
          </div>
        </div>

        <Button
          onClick={handleStartMatch}
          disabled={createMatchMutation.isPending}
          className="bg-blue-700 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-800 transition-colors"
        >
          {createMatchMutation.isPending ? "Creating Match..." : "Start Match"}
        </Button>
      </CardContent>
    </Card>
  );
}
