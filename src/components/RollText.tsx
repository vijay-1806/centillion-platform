export function RollText({ text }: { text: string }) {
  return (
    <span className="ds-roll">
      <span className="ds-roll-inner">
        <span className="ds-roll-item">{text}</span>
        <span className="ds-roll-item" aria-hidden="true">
          {text}
        </span>
      </span>
    </span>
  );
}
