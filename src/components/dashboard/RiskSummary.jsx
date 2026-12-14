export default function RiskSummary({ score, level }) {
  return (
    <article>
      <strong>{score ?? '-'}</strong>
      <span>{level || 'Latest risk'}</span>
    </article>
  );
}
