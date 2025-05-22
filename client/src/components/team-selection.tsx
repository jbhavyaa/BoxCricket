import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { ArrowLeft, Users, ArrowRight } from "lucide-react";
import type { Group, Player, InsertMatch, InsertInnings } from "@shared/schema";

interface TeamSelectionProps {
  groupId: number;
  onMatchStart: (matchId: number) => void;
  onBack: () => void;
}

export function TeamSelection({ groupId, onMatchStart, onBack }: TeamSelectionProps) {
  const [team1Name, setTeam1Name] = useState("Team A");
  const [team2Name, setTeam2Name] = useState("Team B");
  const [team1Players, setTeam1Players] = useState<number[]>([]);
  const [team2Players, setTeam2Players] = useState<number[]>([]);
  const { toast } = useToast();

  // Fetch group details
  const { data: group } = useQuery<Group>({
    queryKey: [`/api/groups/${groupId}`],
  });

  // Fetch players in group
  const { data: players = [] } = useQuery<Player[]>({
    queryKey: [`/api/groups/${groupId}/players`],
  });

  // Create match mutation
  const createMatchMutation = useMutation({
    mutationFn: async (matchData: InsertMatch) => {
      const response = await apiRequest("POST", "/api/matches", matchData);
      return response.json();
    },
    onSuccess: async (match) => {
      // Create first innings
      const inningsData: InsertInnings = {
        matchId: match.id,
        inningsNumber: 1,
        battingTeam: team1Name,
        bowlingTeam: team2Name,
      };
      
      await apiRequest("POST", "/api/innings", inningsData);

      toast({
        title: "Match Started!",
        description: `${team1Name} vs ${team2Name} match has been created.`,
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

  const handlePlayerToggle = (playerId: number, team: 1 | 2) => {
    if (team === 1) {
      if (team1Players.includes(playerId)) {
        setTeam1Players(team1Players.filter(id => id !== playerId));
      } else {
        // Remove from team 2 if present
        setTeam2Players(team2Players.filter(id => id !== playerId));
        setTeam1Players([...team1Players, playerId]);
      }
    } else {
      if (team2Players.includes(playerId)) {
        setTeam2Players(team2Players.filter(id => id !== playerId));
      } else {
        // Remove from team 1 if present
        setTeam1Players(team1Players.filter(id => id !== playerId));
        setTeam2Players([...team2Players, playerId]);
      }
    }
  };

  const handleStartMatch = () => {
    if (!team1Name.trim() || !team2Name.trim()) {
      toast({
        title: "Error",
        description: "Please enter both team names.",
        variant: "destructive",
      });
      return;
    }

    if (team1Players.length === 0 || team2Players.length === 0) {
      toast({
        title: "Error",
        description: "Each team must have at least one player.",
        variant: "destructive",
      });
      return;
    }

    const matchData: InsertMatch = {
      groupId,
      team1Name: team1Name.trim(),
      team2Name: team2Name.trim(),
      team1Players,
      team2Players,
      currentInnings: 1,
      isComplete: false,
    };

    createMatchMutation.mutate(matchData);
  };

  const getPlayerName = (playerId: number) => {
    return players.find(p => p.id === playerId)?.name || 'Unknown';
  };

  if (!group) {
    return <div>Loading...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          onClick={onBack}
          variant="ghost"
          className="flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Groups
        </Button>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Team Selection</h2>
          <p className="text-gray-600">Select players for {group.name}</p>
        </div>
      </div>

      {/* Team Names */}
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <Label htmlFor="team1Name" className="block text-sm font-medium text-gray-700 mb-2">
            Team 1 Name
          </Label>
          <Input
            id="team1Name"
            value={team1Name}
            onChange={(e) => setTeam1Name(e.target.value)}
            placeholder="Enter team name"
          />
        </div>
        <div>
          <Label htmlFor="team2Name" className="block text-sm font-medium text-gray-700 mb-2">
            Team 2 Name
          </Label>
          <Input
            id="team2Name"
            value={team2Name}
            onChange={(e) => setTeam2Name(e.target.value)}
            placeholder="Enter team name"
          />
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Available Players */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Users className="w-5 h-5 mr-2" />
              Available Players
            </CardTitle>
          </CardHeader>
          <CardContent>
            {players.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <p>No players available in this group.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {players.map((player) => {
                  const inTeam1 = team1Players.includes(player.id);
                  const inTeam2 = team2Players.includes(player.id);
                  
                  return (
                    <div
                      key={player.id}
                      className={`p-3 rounded-lg border transition-colors ${
                        inTeam1 ? 'border-blue-300 bg-blue-50' :
                        inTeam2 ? 'border-green-300 bg-green-50' :
                        'border-gray-200 bg-white hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-gray-900">{player.name}</span>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant={inTeam1 ? "default" : "outline"}
                            onClick={() => handlePlayerToggle(player.id, 1)}
                            className={inTeam1 ? "bg-blue-600 hover:bg-blue-700" : ""}
                          >
                            Team 1
                          </Button>
                          <Button
                            size="sm"
                            variant={inTeam2 ? "default" : "outline"}
                            onClick={() => handlePlayerToggle(player.id, 2)}
                            className={inTeam2 ? "bg-green-600 hover:bg-green-700" : ""}
                          >
                            Team 2
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Team 1 */}
        <Card>
          <CardHeader>
            <CardTitle className="text-blue-700">{team1Name}</CardTitle>
          </CardHeader>
          <CardContent>
            {team1Players.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <p>No players selected</p>
                <p className="text-sm">Select players from the available list</p>
              </div>
            ) : (
              <div className="space-y-2">
                {team1Players.map((playerId) => (
                  <div
                    key={playerId}
                    className="p-3 bg-blue-50 border border-blue-200 rounded-lg"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-blue-900">{getPlayerName(playerId)}</span>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handlePlayerToggle(playerId, 1)}
                        className="text-blue-700 hover:text-blue-800"
                      >
                        Remove
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="mt-4 pt-4 border-t border-blue-200">
              <p className="text-sm text-blue-700 font-medium">
                Players: {team1Players.length}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Team 2 */}
        <Card>
          <CardHeader>
            <CardTitle className="text-green-700">{team2Name}</CardTitle>
          </CardHeader>
          <CardContent>
            {team2Players.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <p>No players selected</p>
                <p className="text-sm">Select players from the available list</p>
              </div>
            ) : (
              <div className="space-y-2">
                {team2Players.map((playerId) => (
                  <div
                    key={playerId}
                    className="p-3 bg-green-50 border border-green-200 rounded-lg"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-green-900">{getPlayerName(playerId)}</span>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handlePlayerToggle(playerId, 2)}
                        className="text-green-700 hover:text-green-800"
                      >
                        Remove
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="mt-4 pt-4 border-t border-green-200">
              <p className="text-sm text-green-700 font-medium">
                Players: {team2Players.length}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Start Match Button */}
      <div className="flex justify-center pt-4">
        <Button
          onClick={handleStartMatch}
          disabled={createMatchMutation.isPending || team1Players.length === 0 || team2Players.length === 0}
          className="bg-blue-700 text-white px-8 py-3 text-lg font-medium hover:bg-blue-800 transition-colors"
        >
          {createMatchMutation.isPending ? "Creating Match..." : (
            <>
              Start Match
              <ArrowRight className="w-5 h-5 ml-2" />
            </>
          )}
        </Button>
      </div>
    </div>
  );
}