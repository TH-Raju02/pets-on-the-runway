export default function FaqList({ items }) {
  return (
    <div className="faq">
      {items.map((f) => (
        <details key={f.q}>
          <summary>{f.q}</summary>
          <div className="ans">
            {f.a.split('\n\n').map((p, i) => <p key={i}>{p}</p>)}
          </div>
        </details>
      ))}
    </div>
  );
}
