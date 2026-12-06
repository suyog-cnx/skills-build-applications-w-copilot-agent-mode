import { CapabilityCard } from './CapabilityCard.js';

type WorkoutSuggestion = { title: string; reason: string; focus?: string };

export default function Workouts() {
  const email = 'mona@example.com';
  return (
    <CapabilityCard<WorkoutSuggestion>
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      path={`/api/workouts/suggestions/${encodeURIComponent(email)}`}
      emptyText="No workout suggestions yet."
      renderItems={(suggestions) => (
        <ul>
          {suggestions.map((suggestion, index) => (
            <li key={index}>
              <strong>{suggestion.title}</strong>
              {suggestion.reason ? ` - ${suggestion.reason}` : ''}
            </li>
          ))}
        </ul>
      )}
    />
  );
}
