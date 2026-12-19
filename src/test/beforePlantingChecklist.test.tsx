import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import BeforePlantingChecklist from '@/components/crop-oracle/BeforePlantingChecklist';

afterEach(cleanup);

describe('Before planting checklist', () => {
  it('starts with five unfinished jobs and updates the count when a job is ticked or unticked', () => {
    render(<BeforePlantingChecklist />);
    expect(screen.getByRole('status')).toHaveTextContent('0 of 5 jobs done');
    expect(screen.getAllByRole('checkbox')).toHaveLength(5);
    const job = screen.getByRole('checkbox', { name: '1. Check when to plant' });
    fireEvent.click(job);
    expect(job).toBeChecked();
    expect(screen.getByRole('status')).toHaveTextContent('1 of 5 jobs done');
    fireEvent.click(job);
    expect(job).not.toBeChecked();
    expect(screen.getByRole('status')).toHaveTextContent('0 of 5 jobs done');
  });

  it('celebrates only when all five jobs are done and still asks for a grown-up check', () => {
    render(<BeforePlantingChecklist />);
    const jobs = screen.getAllByRole('checkbox');
    jobs.slice(0, 4).forEach(job => fireEvent.click(job));
    expect(screen.queryByText(/Great teamwork!/)).not.toBeInTheDocument();
    fireEvent.click(jobs[4]);
    expect(screen.getByRole('status')).toHaveTextContent('5 of 5 jobs done');
    expect(screen.getByText('Great teamwork! Show your list to a grown-up. Decide together if today is a good day to plant.')).toBeInTheDocument();
    fireEvent.click(jobs[0]);
    expect(screen.queryByText(/Great teamwork!/)).not.toBeInTheDocument();
  });

  it('starts fresh when a different plan is opened', () => {
    const { unmount } = render(<BeforePlantingChecklist />);
    fireEvent.click(screen.getAllByRole('checkbox')[0]);
    unmount();
    render(<BeforePlantingChecklist />);
    expect(screen.getByRole('status')).toHaveTextContent('0 of 5 jobs done');
    screen.getAllByRole('checkbox').forEach(job => expect(job).not.toBeChecked());
  });
});