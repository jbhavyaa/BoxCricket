import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Users, Plus, Edit2, Trash2 } from "lucide-react";
import type { Group, Player, InsertGroup, InsertPlayer } from "@shared/schema";

interface GroupManagementProps {
  onGroupSelect: (groupId: number) => void;
}

export default function GroupManagement({ onGroupSelect }: GroupManagementProps) {
  const [selectedGroupId, setSelectedGroupId] = useState<number | null>(null);
  const [groupName, setGroupName] = useState("");
  const [groupDescription, setGroupDescription] = useState("");
  const [playerName, setPlayerName] = useState("");
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const { toast } = useToast();

  // Fetch groups
  const { data: groups = [] } = useQuery<Group[]>({
    queryKey: ["/api/groups"],
  });

  // Fetch players for selected group
  const { data: players = [] } = useQuery<Player[]>({
    queryKey: [`/api/groups/${selectedGroupId}/players`],
    enabled: !!selectedGroupId,
  });

  // Create group mutation
  const createGroupMutation = useMutation({
    mutationFn: async (groupData: InsertGroup) => {
      const response = await apiRequest("POST", "/api/groups", groupData);
      return response.json();
    },
    onSuccess: (group) => {
      queryClient.invalidateQueries({ queryKey: ["/api/groups"] });
      setGroupName("");
      setGroupDescription("");
      setShowCreateGroup(false);
      setSelectedGroupId(group.id);
      toast({
        title: "Group Created!",
        description: `${group.name} has been created successfully.`,
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create group. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Create player mutation
  const createPlayerMutation = useMutation({
    mutationFn: async (playerData: InsertPlayer) => {
      const response = await apiRequest("POST", "/api/players", playerData);
      return response.json();
    },
    onSuccess: (player) => {
      queryClient.invalidateQueries({ queryKey: [`/api/groups/${selectedGroupId}/players`] });
      setPlayerName("");
      toast({
        title: "Player Added!",
        description: `${player.name} has been added to the group.`,
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add player. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleCreateGroup = () => {
    if (!groupName.trim()) {
      toast({
        title: "Error",
        description: "Please enter a group name.",
        variant: "destructive",
      });
      return;
    }

    const groupData: InsertGroup = {
      name: groupName.trim(),
      description: groupDescription.trim() || null,
    };

    createGroupMutation.mutate(groupData);
  };

  const handleAddPlayer = () => {
    if (!selectedGroupId) {
      toast({
        title: "Error",
        description: "Please select a group first.",
        variant: "destructive",
      });
      return;
    }

    if (!playerName.trim()) {
      toast({
        title: "Error",
        description: "Please enter a player name.",
        variant: "destructive",
      });
      return;
    }

    const playerData: InsertPlayer = {
      name: playerName.trim(),
      groupId: selectedGroupId,
    };

    createPlayerMutation.mutate(playerData);
  };

  const handleStartMatch = () => {
    if (!selectedGroupId) {
      toast({
        title: "Error",
        description: "Please select a group first.",
        variant: "destructive",
      });
      return;
    }

    if (players.length < 2) {
      toast({
        title: "Error",
        description: "You need at least 2 players to start a match.",
        variant: "destructive",
      });
      return;
    }

    onGroupSelect(selectedGroupId);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Group Management</h2>
          <p className="text-gray-600">Create groups, add players, and organize your cricket teams</p>
        </div>
        <Button
          onClick={() => setShowCreateGroup(true)}
          className="bg-blue-700 text-white hover:bg-blue-800"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Group
        </Button>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Groups List */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Users className="w-5 h-5 mr-2" />
              Groups
            </CardTitle>
          </CardHeader>
          <CardContent>
            {groups.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No groups created yet.</p>
                <p className="text-sm">Create your first group to get started!</p>
              </div>
            ) : (
              <div className="space-y-2">
                {groups.map((group) => (
                  <div
                    key={group.id}
                    className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                      selectedGroupId === group.id
                        ? "border-blue-700 bg-blue-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                    onClick={() => setSelectedGroupId(group.id)}
                  >
                    <h3 className="font-medium text-gray-900">{group.name}</h3>
                    {group.description && (
                      <p className="text-sm text-gray-600 mt-1">{group.description}</p>
                    )}
                    <p className="text-xs text-gray-500 mt-2">
                      Created {new Date(group.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Players in Selected Group */}
        <Card>
          <CardHeader>
            <CardTitle>
              {selectedGroupId ? 
                `Players in ${groups.find(g => g.id === selectedGroupId)?.name}` : 
                "Select a Group"
              }
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!selectedGroupId ? (
              <div className="text-center py-8 text-gray-500">
                <p>Select a group to view and manage players</p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Add Player Form */}
                <div className="border-b pb-4">
                  <div className="flex gap-2">
                    <Input
                      value={playerName}
                      onChange={(e) => setPlayerName(e.target.value)}
                      placeholder="Player name"
                      className="flex-1"
                      onKeyPress={(e) => e.key === 'Enter' && handleAddPlayer()}
                    />
                    <Button
                      onClick={handleAddPlayer}
                      disabled={createPlayerMutation.isPending}
                      size="sm"
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {/* Players List */}
                {players.length === 0 ? (
                  <div className="text-center py-6 text-gray-500">
                    <p>No players in this group yet.</p>
                    <p className="text-sm">Add your first player above!</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {players.map((player) => (
                      <div
                        key={player.id}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                      >
                        <span className="font-medium text-gray-900">{player.name}</span>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="sm">
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Start Match Button */}
                {players.length >= 2 && (
                  <div className="pt-4 border-t">
                    <Button
                      onClick={handleStartMatch}
                      className="w-full bg-green-600 text-white hover:bg-green-700"
                    >
                      Start New Match
                    </Button>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Create Group Modal */}
      {showCreateGroup && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md mx-4">
            <CardHeader>
              <CardTitle>Create New Group</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="groupName">Group Name</Label>
                <Input
                  id="groupName"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  placeholder="Enter group name"
                />
              </div>
              <div>
                <Label htmlFor="groupDescription">Description (Optional)</Label>
                <Textarea
                  id="groupDescription"
                  value={groupDescription}
                  onChange={(e) => setGroupDescription(e.target.value)}
                  placeholder="Brief description of the group"
                  rows={3}
                />
              </div>
              <div className="flex gap-3 pt-2">
                <Button
                  onClick={handleCreateGroup}
                  disabled={createGroupMutation.isPending}
                  className="flex-1 bg-blue-700 text-white hover:bg-blue-800"
                >
                  {createGroupMutation.isPending ? "Creating..." : "Create Group"}
                </Button>
                <Button
                  onClick={() => {
                    setShowCreateGroup(false);
                    setGroupName("");
                    setGroupDescription("");
                  }}
                  variant="secondary"
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}