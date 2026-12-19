import { useState } from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import TaskDialog from '@/components/layout/TaskDialog';
import { useSceneTask } from '@/components/layout/useSceneTask';
import BeforePlantingChecklist from '@/components/crop-oracle/BeforePlantingChecklist';
import BedSizeCalculator from '@/components/crop-oracle/BedSizeCalculator';
import { emptyBed, estimateBed, reconcileBed } from '@/components/crop-oracle/bedEstimate';
import { bedSizeInFeet, displayBedSize } from '@/components/crop-oracle/bedUnits';

afterEach(cleanup);
const plants = [{ id: 'lettuce', name: 'Lettuce', spacing_inches: '12' }];
function Workspace({ save }: { save: () => void }) {
  const [task, setTask] = useSceneTask(['jobs', 'bed']);
  const location = useLocation();
  const [done, setDone] = useState<string[]>([]);
  const [bed, setBed] = useState(() => reconcileBed(emptyBed(), plants));
  return <>
    <button onClick={() => setTask('jobs')}>Jobs</button><button onClick={() => setTask('bed')}>Bed size</button>
    <output aria-label="Current address">{location.search}</output>
    <TaskDialog open={!!task} title={task === 'jobs' ? 'My jobs' : 'My bed'} onClose={() => setTask(null)} footer={<button onClick={save}>Save bed settings</button>}>
      {task === 'jobs' ? <BeforePlantingChecklist checked={done} onCheckedChange={setDone} /> : <BedSizeCalculator plants={plants} settings={bed} onChange={setBed} estimate={estimateBed(bed, plants)} />}
      <button onClick={() => setTask(task === 'jobs' ? 'bed' : 'jobs')}>Switch task</button>
    </TaskDialog>
  </>;
}
describe('Scene task state', () => {
  it('offers inch presets and custom entry without changing the planting estimate when units switch', () => {
    render(<MemoryRouter><Workspace save={() => {}} /></MemoryRouter>);
    fireEvent.click(screen.getByText('Bed size'));
    fireEvent.click(screen.getByRole('button', { name: 'Inches' }));
    fireEvent.click(screen.getByRole('button', { name: '48 × 96 inches' }));
    expect(screen.getByText('About 32 plants fit.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'My own size' }));
    expect(screen.getByLabelText('Bed width in inches')).toHaveValue(48);
    fireEvent.change(screen.getByLabelText('Bed width in inches'), { target: { value: '24' } });
    expect(screen.getByText('About 16 plants fit.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Feet' }));
    expect(screen.getByLabelText('Bed width in feet')).toHaveValue(2);
    expect(screen.getByLabelText('Bed length in feet')).toHaveValue(8);
    expect(screen.getByText('About 16 plants fit.')).toBeInTheDocument();
  });
  it('converts inch sizes to the saved feet format, including fractional sizes and empty entry', () => {
    expect(bedSizeInFeet('48', 'inches')).toBe('4');
    expect(bedSizeInFeet('96', 'inches')).toBe('8');
    expect(displayBedSize(bedSizeInFeet('30.5', 'inches'), 'inches')).toBe('30.5');
    expect(bedSizeInFeet('', 'inches')).toBe('');
    expect(bedSizeInFeet('4', 'feet')).toBe('4');
  });
  it('keeps job ticks when switching tasks and closing the pop-up, without saving on close', async () => {
    const save = vi.fn();
    render(<MemoryRouter><Workspace save={save} /></MemoryRouter>);
    fireEvent.click(screen.getByText('Jobs'));
    fireEvent.click(screen.getByRole('checkbox', { name: '1. Check when to plant' }));
    fireEvent.click(screen.getByText('Switch task'));
    expect(screen.getAllByRole('dialog')).toHaveLength(1);
    fireEvent.click(screen.getByText('Switch task'));
    expect(screen.getByRole('checkbox', { name: '1. Check when to plant' })).toBeChecked();
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    fireEvent.click(screen.getByText('Jobs'));
    expect(screen.getByRole('checkbox', { name: '1. Check when to plant' })).toBeChecked();
    expect(save).not.toHaveBeenCalled();
  });
  it('retains bed choices and counts across task switches and saves only when requested', () => {
    const save = vi.fn();
    render(<MemoryRouter><Workspace save={save} /></MemoryRouter>);
    fireEvent.click(screen.getByText('Bed size'));
    fireEvent.click(screen.getByRole('button', { name: '4 × 4 feet' }));
    fireEvent.click(screen.getByRole('button', { name: 'Seeds' }));
    fireEvent.click(screen.getByText('Switch task'));
    fireEvent.click(screen.getByText('Switch task'));
    expect(screen.getByText('Plan for 16 seeds.')).toBeInTheDocument();
    expect(save).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText('Save bed settings'));
    expect(save).toHaveBeenCalledTimes(1);
  });
  it('keeps unrelated address options when opening and closing a task', async () => {
    render(<MemoryRouter initialEntries={['/crop-oracle?garden=family']}><Workspace save={() => {}} /></MemoryRouter>);
    fireEvent.click(screen.getByText('Jobs'));
    expect(screen.getByLabelText('Current address')).toHaveTextContent('?garden=family&task=jobs');
    fireEvent.click(screen.getByText('Close'));
    await waitFor(() => expect(screen.getByLabelText('Current address')).toHaveTextContent('?garden=family'));
    expect(screen.getByLabelText('Current address')).not.toHaveTextContent('task=');
  });
});