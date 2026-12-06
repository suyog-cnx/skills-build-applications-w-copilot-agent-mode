import { useEffect, useState } from 'react';
import { CapabilityCard } from './CapabilityCard.js';
import { getJson } from '../api/client.js';

type Team = { name: string; mascot?: string; members: string[] };

export default function Teams() {
  const [teams, setTeams] = useState<Team[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getJson<{ teams: Team[] }>('/api/teams')
      .then((data) => { if (active) setTeams(data.teams); })
      .catch(() => { if (active) setError('Unable to load teams. Please try again.'); });
    return () => { active = false; };
  }, []);

  return (
    <CapabilityCard<Team>
      title="Teams"
      description="Manage teams and members."
      emptyText="No teams yet."
      items={teams}
      error={error}
      renderItems={(teams) => (
        <ul>
          {teams.map((team, index) => (
            <li key={index}>{team.name}{team.mascot ? ` - ${team.mascot}` : ''}{team.members?.length ? ` (${team.members.join(', ')})` : ''}</li>
          ))}
        </ul>
      )}
    />
  );
}
