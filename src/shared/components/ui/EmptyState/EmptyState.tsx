type EmptyStateProps = {
  title: string;
  description?: string;
};

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <div className="card stack">
      <strong>{title}</strong>
      {description ? <span className="muted">{description}</span> : null}
    </div>
  );
}
