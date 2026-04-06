import { useState, useEffect } from 'react';

export default function App() {
  const [health, setHealth] = useState(null);

  useEffect(() => {
    fetch('/api/health')
      .then((res) => res.json())
      .then(setHealth)
      .catch((err) => console.error('Health check failed:', err));
  }, []);

  return (
    <div>
      <h1>Event Feedback Board</h1>
      <p>
        API status:{' '}
        {health ? <strong>{health.status}</strong> : 'checking...'}
      </p>
    </div>
  );
}
