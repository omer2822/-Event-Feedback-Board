import { render, screen } from '@testing-library/react';
import FeedbackList from './FeedbackList';

describe('FeedbackList', () => {
  it('shows empty message when no feedback', () => {
    render(<FeedbackList feedbacks={[]} />);
    expect(screen.getByText('No feedback yet.')).toBeInTheDocument();
  });

  it('renders feedback entries', () => {
    const feedbacks = [
      { id: 1, name: 'Alice', rating: 5, comment: 'Great!' },
      { id: 2, name: 'Bob', rating: 3, comment: '' },
    ];
    render(<FeedbackList feedbacks={feedbacks} />);

    expect(screen.getByText('Alice')).toBeInTheDocument();
    expect(screen.getByText(/5\/5/)).toBeInTheDocument();
    expect(screen.getByText('Great!')).toBeInTheDocument();
    expect(screen.getByText('Bob')).toBeInTheDocument();
    expect(screen.getByText(/3\/5/)).toBeInTheDocument();
  });

  it('does not render comment paragraph when comment is empty', () => {
    const feedbacks = [{ id: 1, name: 'Alice', rating: 4, comment: '' }];
    render(<FeedbackList feedbacks={feedbacks} />);

    const listItems = screen.getAllByRole('listitem');
    expect(listItems).toHaveLength(1);
    expect(listItems[0].querySelectorAll('p')).toHaveLength(0);
  });
});
