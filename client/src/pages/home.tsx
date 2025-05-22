import { useState } from "react";
import { MatchSetup } from "@/components/match-setup";
import { LiveScoring } from "@/components/live-scoring";
import { ScorecardTabs } from "@/components/scorecard-tabs";
import { WicketModal } from "@/components/wicket-modal";
import { Plus } from "lucide-react";

export default function Home() {
  const [currentMatchId, setCurrentMatchId] = useState<number | null>(null);
  const [showWicketModal, setShowWicketModal] = useState(false);

  const handleNewMatch = () => {
    setCurrentMatchId(null);
  };

  const handleMatchStart = (matchId: number) => {
    setCurrentMatchId(matchId);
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
            <button
              onClick={handleNewMatch}
              className="bg-white text-blue-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-100 transition-colors"
            >
              <Plus className="w-4 h-4 mr-2 inline" />
              New Match
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {!currentMatchId ? (
          <MatchSetup onMatchStart={handleMatchStart} />
        ) : (
          <div className="space-y-6">
            <LiveScoring
              matchId={currentMatchId}
              onWicketClick={() => setShowWicketModal(true)}
            />
            <ScorecardTabs matchId={currentMatchId} />
          </div>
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
