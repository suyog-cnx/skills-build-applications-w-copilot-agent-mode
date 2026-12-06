import { useEffect, useState } from 'react';
import { CapabilityCard } from './CapabilityCard.js';
import { getJson } from '../api/client.js';

type Activity = { type: string; minutes: number; points: number };

export default function Activities() {
  const [activities, setActivities] = useState<Activity[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getJson<{ activities: Activity[] }>('/api/activities')
      .then((data) => { if (active) setActivities(data.activities); })
      .catch(() => { if (active) setError('Unable to load activities. Please try again.'); });
    return () => { active = false; };
  }, []);

  return (
    <CapabilityCard<Activity>
      title="Activities"
      description="Track student activity minutes and points."
      emptyText="No activities yet."
      items={activities}
      error={error}
      renderItems={(activities) => (
        <ul>
          {activities.map((activity, index) => (
            <li key={index}>{activity.type} - {activity.minutes} minutes - {activity.points} points</li>
          ))}
        </ul>
      )}
    />
  );
}
