import { useEffect, useState, type ReactNode } from 'react';
import { getJson } from '../api/client.js';

type Props<T> = {
  title: string;
  description: string;
  path: string;
  emptyText: string;
  renderItems: (items: T[]) => ReactNode;
};

export function CapabilityCard<T>({ title, description, path, emptyText, renderItems }: Props<T>) {
  const [items, setItems] = useState<T[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setItems(null);
    setError(null);
    getJson<{ [key: string]: T[] }>(path)
      .then((data) => {
        if (!active) return;
        const key = Object.keys(data)[0];
        setItems(data[key] ?? []);
      })
      .catch(() => {
        if (active) setError('Unable to load data. Please try again.');
      });
    return () => { active = false; };
  }, [path]);

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">{title}</h2>
        <p>{description}</p>
        {items === null && !error && <p role="status">Loading {title.toLowerCase()}...</p>}
        {error && <p role="alert">{error}</p>}
        {items !== null && !error && items.length === 0 && <p>{emptyText}</p>}
        {items !== null && !error && items.length > 0 && <div>{renderItems(items)}</div>}
      </div>
    </section>
  );
}
