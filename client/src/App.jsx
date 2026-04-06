import { useState, useEffect } from 'react';
import axios from 'axios';
import FeedbackForm from './FeedbackForm';
import FeedbackList from './FeedbackList';

export default function App() {
  const [feedbacks, setFeedbacks] = useState([]);
  const [avgRating, setAvgRating] = useState(null);

  useEffect(() => {
    async function loadData() {
      try {
        const [feedbackRes, avgRes] = await Promise.all([
          axios.get('/api/feedback'),
          axios.get('/api/feedback/avg'),
        ]);

        setFeedbacks(feedbackRes.data);
        setAvgRating(Number.isFinite(avgRes.data.avg) ? avgRes.data.avg : null);
      } catch (err) {
        console.error('Failed to load feedback:', err);
      }
    }

    loadData();
  }, []);

  async function refreshAverage() {
    try {
      const res = await axios.get('/api/feedback/avg');
      setAvgRating(Number.isFinite(res.data.avg) ? res.data.avg : null);
    } catch (err) {
      console.error('Failed to load average rating:', err);
    }
  }

  async function handleCreated(item) {
    setFeedbacks((prev) => [...prev, item]);
    await refreshAverage();
  }

  async function handleDelete(id) {
    try {
      await axios.delete(`/api/feedback/${id}`);
      setFeedbacks((prev) => prev.filter((f) => f.id !== id));
      await refreshAverage();
    } catch (err) {
      console.error('Failed to delete feedback:', err);
    }
  }

  return (
    <div>
      <h1>Event Feedback Board</h1>
      <FeedbackForm onCreated={handleCreated} />
      <h2>Feedback ({feedbacks.length})</h2>
      <p>
        Average rating:{' '}
        {avgRating !== null ? `${avgRating.toFixed(1)}/5` : 'No ratings yet'}
      </p>
      <FeedbackList feedbacks={feedbacks} onDelete={handleDelete} />
    </div>
  );
}
