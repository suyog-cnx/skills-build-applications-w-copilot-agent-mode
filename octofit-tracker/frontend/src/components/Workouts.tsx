import { useEffect, useState } from 'react';
import { CapabilityCard } from './CapabilityCard.js';
import { getJson } from '../api/client.js';

type WorkoutSuggestion = { title: string; reason: string; focus?: string };

export default function Workouts() {
  const email = 'mona@example.com';
  const [suggestions, setSuggestions] = useState<WorkoutSuggestion[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getJson<{ suggestions: WorkoutSuggestion[] }>(`/api/workouts/suggestions/${encodeURIComponent(email)}`)
      .then((data) => { if (active) setSuggestions(data.suggestions); })
      .catch(() => { if (active) setError('Unable to load workout suggestions. Please try again.'); });
    return () => { active = false; };
  }, [email]);

  return (
    <CapabilityCard<WorkoutSuggestion>
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      emptyText="No workout suggestions yet."
      items={suggestions}
      error={error}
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
