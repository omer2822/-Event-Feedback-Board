import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axios from 'axios';
import FeedbackForm from './FeedbackForm';

vi.mock('axios');

beforeEach(() => {
  vi.resetAllMocks();
});

describe('FeedbackForm', () => {
  it('renders all form fields', () => {
    render(<FeedbackForm />);
    expect(screen.getByLabelText('Name')).toBeInTheDocument();
    expect(screen.getByLabelText('Rating')).toBeInTheDocument();
    expect(screen.getByLabelText('Comment')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Submit Feedback' })).toBeInTheDocument();
  });

  it('submits valid data and clears the form', async () => {
    const user = userEvent.setup();
    const onCreated = vi.fn();
    const created = { id: 1, name: 'Alice', rating: 5, comment: 'Nice' };
    axios.post.mockResolvedValueOnce({ data: created });

    render(<FeedbackForm onCreated={onCreated} />);

    await user.type(screen.getByLabelText('Name'), 'Alice');
    await user.selectOptions(screen.getByLabelText('Rating'), '5');
    await user.type(screen.getByLabelText('Comment'), 'Nice');
    await user.click(screen.getByRole('button', { name: 'Submit Feedback' }));

    await waitFor(() => {
      expect(onCreated).toHaveBeenCalledWith(created);
    });

    expect(screen.getByLabelText('Name')).toHaveValue('');
    expect(screen.getByLabelText('Rating')).toHaveValue('');
    expect(screen.getByLabelText('Comment')).toHaveValue('');
  });

  it('posts correct payload to /api/feedback', async () => {
    const user = userEvent.setup();
    axios.post.mockResolvedValueOnce({ data: { id: 1, name: 'Bob', rating: 3, comment: '' } });

    render(<FeedbackForm />);

    await user.type(screen.getByLabelText('Name'), 'Bob');
    await user.selectOptions(screen.getByLabelText('Rating'), '3');
    await user.click(screen.getByRole('button', { name: 'Submit Feedback' }));

    await waitFor(() => {
      expect(axios.post).toHaveBeenCalledWith('/api/feedback', {
        name: 'Bob',
        rating: 3,
        comment: '',
      });
    });
  });

  it('displays API validation errors', async () => {
    const user = userEvent.setup();
    axios.post.mockRejectedValueOnce({
      response: { data: { errors: ['name is required', 'rating is required'] } },
    });

    render(<FeedbackForm />);
    await user.click(screen.getByRole('button', { name: 'Submit Feedback' }));

    await waitFor(() => {
      expect(screen.getByText('name is required')).toBeInTheDocument();
      expect(screen.getByText('rating is required')).toBeInTheDocument();
    });
  });

  it('shows network error on request failure', async () => {
    const user = userEvent.setup();
    axios.post.mockRejectedValueOnce(new Error('Network Error'));

    render(<FeedbackForm />);
    await user.click(screen.getByRole('button', { name: 'Submit Feedback' }));

    await waitFor(() => {
      expect(screen.getByText('Network error — is the server running?')).toBeInTheDocument();
    });
  });
});
