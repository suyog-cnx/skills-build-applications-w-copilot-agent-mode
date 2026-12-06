import type { ReactNode } from 'react';

type Props<T> = {
  title: string;
  description: string;
  emptyText: string;
  items: T[] | null;
  error: string | null;
  renderItems: (items: T[]) => ReactNode;
};

export function CapabilityCard<T>({ title, description, emptyText, items, error, renderItems }: Props<T>) {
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
