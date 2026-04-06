import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import FeedbackList from './FeedbackList';

describe('FeedbackList', () => {
  it('shows empty message when no feedback', () => {
    render(<FeedbackList feedbacks={[]} onDelete={() => {}} />);
    expect(screen.getByText('No feedback yet.')).toBeInTheDocument();
  });

  it('renders feedback entries', () => {
    const feedbacks = [
      { id: 1, name: 'Alice', rating: 5, comment: 'Great!' },
      { id: 2, name: 'Bob', rating: 3, comment: '' },
    ];
    render(<FeedbackList feedbacks={feedbacks} onDelete={() => {}} />);

    expect(screen.getByText('Alice')).toBeInTheDocument();
    expect(screen.getByText(/5\/5/)).toBeInTheDocument();
    expect(screen.getByText('Great!')).toBeInTheDocument();
    expect(screen.getByText('Bob')).toBeInTheDocument();
    expect(screen.getByText(/3\/5/)).toBeInTheDocument();
  });

  it('does not render comment paragraph when comment is empty', () => {
    const feedbacks = [{ id: 1, name: 'Alice', rating: 4, comment: '' }];
    render(<FeedbackList feedbacks={feedbacks} onDelete={() => {}} />);

    const listItems = screen.getAllByRole('listitem');
    expect(listItems).toHaveLength(1);
    expect(listItems[0].querySelectorAll('p')).toHaveLength(0);
  });

  it('calls onDelete with correct id when delete button clicked', async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();
    const feedbacks = [{ id: 42, name: 'Alice', rating: 3, comment: '' }];
    render(<FeedbackList feedbacks={feedbacks} onDelete={onDelete} />);

    await user.click(screen.getByRole('button', { name: 'Delete' }));
    expect(onDelete).toHaveBeenCalledWith(42);
  });
});
