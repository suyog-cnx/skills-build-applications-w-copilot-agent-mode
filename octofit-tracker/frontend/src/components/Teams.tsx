import { CapabilityCard } from './CapabilityCard.js';

type Team = { name: string; mascot?: string; members: string[] };

export default function Teams() {
  return (
    <CapabilityCard<Team>
      title="Teams"
      description="Manage teams and members."
      path="/api/teams"
      emptyText="No teams yet."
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
