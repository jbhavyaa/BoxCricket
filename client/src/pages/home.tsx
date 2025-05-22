import { useState } from "react";
import { useLocation } from "wouter";
import GroupManagement from "@/pages/group-management";
import { TeamSelection } from "@/components/team-selection";
import { LiveScoring } from "@/components/live-scoring";
import { ScorecardTabs } from "@/components/scorecard-tabs";
import { WicketModal } from "@/components/wicket-modal";
import { Plus, Users } from "lucide-react";

export default function Home() {
  const [, setLocation] = useLocation();
  const [currentGroupId, setCurrentGroupId] = useState<number | null>(null);
  const [currentMatchId, setCurrentMatchId] = useState<number | null>(null);
  const [showWicketModal, setShowWicketModal] = useState(false);

  const handleNewMatch = () => {
    setCurrentMatchId(null);
    setCurrentGroupId(null);
  };

  const handleGroupSelect = (groupId: number) => {
    setCurrentGroupId(groupId);
  };

  const handleMatchStart = (matchId: number) => {
    setCurrentMatchId(matchId);
  };

  const handleBackToGroups = () => {
    setCurrentGroupId(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 font-inter">
      {/* Header */}
      <header className="bg-blue-700 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="text-2xl">🏏</div>
              <h1 className="text-2xl font-bold">CricScore Pro</h1>
            </div>
            <div className="flex gap-2">
              {currentMatchId && (
                <button
                  onClick={handleNewMatch}
                  className="bg-white text-blue-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-100 transition-colors"
                >
                  <Plus className="w-4 h-4 mr-2 inline" />
                  New Match
                </button>
              )}
              {!currentMatchId && (
                <button
                  onClick={() => setLocation("/groups")}
                  className="bg-white text-blue-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-100 transition-colors"
                >
                  <Users className="w-4 h-4 mr-2 inline" />
                  Manage Groups
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {currentMatchId ? (
          <div className="space-y-6">
            <LiveScoring
              matchId={currentMatchId}
              onWicketClick={() => setShowWicketModal(true)}
            />
            <ScorecardTabs matchId={currentMatchId} />
          </div>
        ) : currentGroupId ? (
          <TeamSelection
            groupId={currentGroupId}
            onMatchStart={handleMatchStart}
            onBack={handleBackToGroups}
          />
        ) : (
          <GroupManagement onGroupSelect={handleGroupSelect} />
        )}
      </div>

      <WicketModal
        open={showWicketModal}
        onClose={() => setShowWicketModal(false)}
        matchId={currentMatchId}
      />
    </div>
  );
}
