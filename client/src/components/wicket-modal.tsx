import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Player, Innings, InsertBall, InsertPlayerStats } from "@shared/schema";

interface WicketModalProps {
  open: boolean;
  onClose: () => void;
  matchId: number | null;
}

export function WicketModal({ open, onClose, matchId }: WicketModalProps) {
  const [dismissalType, setDismissalType] = useState("");
  const [fielder, setFielder] = useState("");
  const [newBatsman, setNewBatsman] = useState("");
  const { toast } = useToast();

  // Fetch data when modal is open and matchId exists
  const { data: players = [] } = useQuery<Player[]>({
    queryKey: [`/api/matches/${matchId}/players`],
    enabled: open && !!matchId,
  });

  const { data: innings = [] } = useQuery<Innings[]>({
    queryKey: [`/api/matches/${matchId}/innings`],
    enabled: open && !!matchId,
  });

  const currentInnings = innings.find(i => i.inningsNumber === 1); // Assuming first innings for now
  const battingTeamPlayers = players.filter(p => p.team === currentInnings?.battingTeam);
  const bowlingTeamPlayers = players.filter(p => p.team === currentInnings?.bowlingTeam);

  const recordWicketMutation = useMutation({
    mutationFn: async (data: { ballData: InsertBall; statsData: InsertPlayerStats }) => {
      // Record the ball
      const ballResponse = await apiRequest("POST", "/api/balls", data.ballData);
      const ball = await ballResponse.json();

      // Update player stats to mark as out
      await apiRequest("POST", "/api/player-stats", data.statsData);

      return ball;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/matches/${matchId}/balls`] });
      queryClient.invalidateQueries({ queryKey: [`/api/matches/${matchId}/innings`] });
      queryClient.invalidateQueries({ queryKey: [`/api/matches/${matchId}/player-stats`] });
      
      toast({
        title: "Wicket Recorded",
        description: "The wicket has been successfully recorded.",
      });
      
      onClose();
      resetForm();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to record wicket. Please try again.",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setDismissalType("");
    setFielder("");
    setNewBatsman("");
  };

  const handleConfirmWicket = () => {
    if (!dismissalType || !newBatsman || !matchId || !currentInnings) {
      toast({
        title: "Error",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    // For now, we'll assume the striker is out - in a real app you'd pass this
    const strikerPlayer = battingTeamPlayers[0]; // This should come from parent component
    
    if (!strikerPlayer) {
      toast({
        title: "Error",
        description: "No striker selected.",
        variant: "destructive",
      });
      return;
    }

    // Create ball data for wicket
    const ballData: InsertBall = {
      matchId,
      inningsId: currentInnings.id,
      overNumber: 0, // This should be calculated from existing balls
      ballNumber: 1, // This should be calculated from existing balls
      bowlerId: bowlingTeamPlayers[0]?.id || 0, // This should come from parent component
      batsmanId: strikerPlayer.id,
      runs: 0,
      isWicket: true,
      wicketType: dismissalType,
      fielderId: fielder ? parseInt(fielder) : undefined,
      isExtra: false,
    };

    // Create/update player stats to mark as out
    const statsData: InsertPlayerStats = {
      matchId,
      playerId: strikerPlayer.id,
      inningsId: currentInnings.id,
      runs: 0, // This should be current runs
      ballsFaced: 1, // This should be current balls faced + 1
      fours: 0,
      sixes: 0,
      isOut: true,
      wicketType: dismissalType,
      oversBowled: 0,
      ballsBowled: 0,
      runsConceded: 0,
      wicketsTaken: 0,
      maidens: 0,
    };

    recordWicketMutation.mutate({ ballData, statsData });
  };

  const handleClose = () => {
    onClose();
    resetForm();
  };

  if (!matchId) return null;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="w-full max-w-md mx-4">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-gray-900">Record Wicket</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div>
            <Label htmlFor="dismissal" className="block text-sm font-medium text-gray-700 mb-2">
              Dismissal Type
            </Label>
            <Select value={dismissalType} onValueChange={setDismissalType}>
              <SelectTrigger>
                <SelectValue placeholder="Select dismissal type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="bowled">Bowled</SelectItem>
                <SelectItem value="caught">Caught</SelectItem>
                <SelectItem value="lbw">LBW</SelectItem>
                <SelectItem value="runout">Run Out</SelectItem>
                <SelectItem value="stumped">Stumped</SelectItem>
                <SelectItem value="hitwicket">Hit Wicket</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {(dismissalType === "caught" || dismissalType === "runout" || dismissalType === "stumped") && (
            <div>
              <Label htmlFor="fielder" className="block text-sm font-medium text-gray-700 mb-2">
                Fielder {dismissalType === "stumped" ? "(Wicket Keeper)" : "(if applicable)"}
              </Label>
              <Select value={fielder} onValueChange={setFielder}>
                <SelectTrigger>
                  <SelectValue placeholder="Select fielder" />
                </SelectTrigger>
                <SelectContent>
                  {bowlingTeamPlayers.map((player) => (
                    <SelectItem key={player.id} value={player.id.toString()}>
                      {player.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div>
            <Label htmlFor="newBatsman" className="block text-sm font-medium text-gray-700 mb-2">
              New Batsman
            </Label>
            <Select value={newBatsman} onValueChange={setNewBatsman}>
              <SelectTrigger>
                <SelectValue placeholder="Select new batsman" />
              </SelectTrigger>
              <SelectContent>
                {battingTeamPlayers.map((player) => (
                  <SelectItem key={player.id} value={player.id.toString()}>
                    {player.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex space-x-3 mt-6">
          <Button
            onClick={handleConfirmWicket}
            disabled={recordWicketMutation.isPending}
            className="flex-1 bg-red-600 text-white hover:bg-red-700"
          >
            {recordWicketMutation.isPending ? "Recording..." : "Confirm Wicket"}
          </Button>
          <Button
            onClick={handleClose}
            variant="secondary"
            className="flex-1"
          >
            Cancel
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
