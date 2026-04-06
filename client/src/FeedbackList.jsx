export default function FeedbackList({ feedbacks, onDelete }) {
  if (feedbacks.length === 0) {
    return <p>No feedback yet.</p>;
  }

  return (
    <ul>
      {feedbacks.map((f) => (
        <li key={f.id} style={{
          border: '1px solid #ccc',
          borderRadius: '6px',
          padding: '12px',
          marginBottom: '8px',
          listStyle: 'none',
        }}>
          <strong>{f.name}</strong> — {f.rating}/5
          {f.comment && <p style={{ margin: '4px 0 0' }}>{f.comment}</p>}
          <button onClick={() => onDelete(f.id)} style={{ marginTop: '8px' }}>
            Delete
          </button>
        </li>
      ))}
    </ul>
  );
}
