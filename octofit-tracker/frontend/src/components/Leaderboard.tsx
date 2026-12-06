import { CapabilityCard } from './CapabilityCard.js';

type LeaderboardEntry = { teamName: string; totalPoints: number; rank: number };

export default function Leaderboard() {
  return (
    <CapabilityCard<LeaderboardEntry>
      title="Leaderboard"
      description="Compare team point totals."
      path="/api/leaderboard"
      emptyText="No leaderboard rankings yet."
      renderItems={(entries) => (
        <ol>
          {entries.map((entry) => (
            <li key={entry.teamName}>{entry.teamName}: {entry.totalPoints} points</li>
          ))}
        </ol>
      )}
    />
  );
}
