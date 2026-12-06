import { useEffect, useState } from 'react';
import { CapabilityCard } from './CapabilityCard.js';
import { getJson } from '../api/client.js';

type LeaderboardEntry = { teamName: string; totalPoints: number; rank: number };

export default function Leaderboard() {
  const [entries, setEntries] = useState<LeaderboardEntry[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getJson<{ leaderboard: LeaderboardEntry[] }>('/api/leaderboard')
      .then((data) => { if (active) setEntries(data.leaderboard); })
      .catch(() => { if (active) setError('Unable to load leaderboard. Please try again.'); });
    return () => { active = false; };
  }, []);

  return (
    <CapabilityCard<LeaderboardEntry>
      title="Leaderboard"
      description="Compare team point totals."
      emptyText="No leaderboard rankings yet."
      items={entries}
      error={error}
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
