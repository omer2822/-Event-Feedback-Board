import { useState, useEffect } from 'react';
import FeedbackForm from './FeedbackForm';

export default function App() {
  const [feedbacks, setFeedbacks] = useState([]);

  useEffect(() => {
    fetch('/api/feedback')
      .then((res) => res.json())
      .then(setFeedbacks)
      .catch((err) => console.error('Failed to load feedback:', err));
  }, []);

  function handleCreated(item) {
    setFeedbacks((prev) => [...prev, item]);
  }

  return (
    <div>
      <h1>Event Feedback Board</h1>
      <FeedbackForm onCreated={handleCreated} />
      <h2>Feedback ({feedbacks.length})</h2>
      <ul>
        {feedbacks.map((f) => (
          <li key={f.id}>
            <strong>{f.name}</strong> — {f.rating}/5
            {f.comment && <p>{f.comment}</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}
