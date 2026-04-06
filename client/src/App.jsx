import { useState, useEffect } from 'react';
import axios from 'axios';
import FeedbackForm from './FeedbackForm';
import FeedbackList from './FeedbackList';

export default function App() {
  const [feedbacks, setFeedbacks] = useState([]);

  useEffect(() => {
    axios.get('/api/feedback')
      .then((res) => setFeedbacks(res.data))
      .catch((err) => console.error('Failed to load feedback:', err));
  }, []);

  function handleCreated(item) {
    setFeedbacks((prev) => [...prev, item]);
  }

  async function handleDelete(id) {
    try {
      await axios.delete(`/api/feedback/${id}`);
      setFeedbacks((prev) => prev.filter((f) => f.id !== id));
    } catch (err) {
      console.error('Failed to delete feedback:', err);
    }
  }

  return (
    <div>
      <h1>Event Feedback Board</h1>
      <FeedbackForm onCreated={handleCreated} />
      <h2>Feedback ({feedbacks.length})</h2>
      <FeedbackList feedbacks={feedbacks} onDelete={handleDelete} />
    </div>
  );
}
