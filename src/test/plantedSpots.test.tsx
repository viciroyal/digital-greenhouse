import { savedPlantingSpots, isOwnSpotPhoto, spotPhotoPrefix, type SpotPlan } from '../../supabase/functions/garden-bed-settings/plantedSpots';
import { buildBedDiagram, buildGardenLayout } from '@/components/crop-oracle/bedDiagram';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import PlantedPlantsList from '@/components/crop-oracle/PlantedPlantsList';
import { readSavedBedPlan } from '@/components/crop-oracle/savedBedPlan';
const id = '12345678-1234-4234-8234-123456789012';
const other = '87654321-4321-4321-8321-210987654321';
const plants = [{id, name:'Lettuce', spacing_inches:'12'}, {id:other, name:'Kale', spacing_inches:'12'}];
const plan = () => ({bed:{width:'4',length:'4',custom:false,choices:{[id]:{included:true,spacing:'12',start:'seeds'},[other]:{included:true,spacing:'12',start:'seeds'}}},slots:[id,other],proMode:false,marks:{[id]:[[1,1],[1,2]], [other]:[[4,2]]},environment:'raised-bed',zoneHz:[639],hardinessZone:null,hardinessSubZone:null,selectedState:null});
describe('Planted spot identity', () => {
  it('creates one job for each saved marked spot at its measured position, not every estimated spot', () => {
    const p = plan();
    const spots = savedPlantingSpots(p as SpotPlan);
    const layout = buildGardenLayout(buildBedDiagram(p.bed as any, plants).strips, p.marks as any);
    expect(spots.map(s => [s.plantId,s.row,s.column,s.x,s.y])).toEqual(layout.groups.flatMap(g => g.spots.map(s => [g.strip.plant.id,s.row,s.column,s.x,s.y])));
    expect(spots).toHaveLength(3);
  });
  it('does not transfer a planted tick or photo to a moved spot or different plant', () => {
    const p = plan(), original = savedPlantingSpots(p as SpotPlan)[0].key;
    p.bed.width = '6'; expect(savedPlantingSpots(p as SpotPlan)[0].key).not.toBe(original);
    p.bed.width = '4'; p.slots.reverse(); expect(savedPlantingSpots(p as SpotPlan).find(s => s.plantId === id)!.key).not.toBe(original);
    p.slots.reverse(); expect(savedPlantingSpots(p as SpotPlan)[0].key).toBe(original);
  });
  it('ignores duplicate, out-of-range, unmarked and excluded spots', () => {
    const p = plan(); p.marks[id] = [[1,1],[1,1],[0,1],[5,1],[1,3]]; p.bed.choices[other].included = false;
    const spots = savedPlantingSpots(p as SpotPlan); expect(spots.map(s => [s.row,s.column])).toEqual([[1,1],[1,3]]);
    p.marks = {} as any; expect(savedPlantingSpots(p as SpotPlan)).toEqual([]);
  });
});
describe('Planted list saves', () => {
  it('keeps planned marks separate and only saves the selected spot with its tick and notes', async () => {
    const p = readSavedBedPlan(plan())!, spot = savedPlantingSpots(p as SpotPlan)[0];
    const save = vi.fn().mockResolvedValue(undefined), change = vi.fn();
    const journal = {owner:'cloud:person',load:{data:[],isLoading:false,isError:false},save:{isPending:false,mutateAsync:save}} as any;
    const drafts = {[spot.key]:{planted:true,notes:'Watered with Dad',photoPath:null}};
    render(<PlantedPlantsList plan={p} plants={plants} journal={journal} drafts={drafts} onDraftsChange={change} onMarkSpots={vi.fn()} />);
    fireEvent.click(screen.getByRole('button',{name:'Lettuce · Row 1, column 1 Not planted yet · Unsaved changes'}));
    expect(screen.getByRole('checkbox',{name:'I planted this spot'})).toBeChecked();
    fireEvent.click(screen.getByRole('button',{name:'Save spot'}));
    await waitFor(() => expect(save).toHaveBeenCalledWith({spotKey:spot.key,draft:drafts[spot.key]}));
    expect(p.marks[id]).toEqual([[1,1],[1,2]]);
  });
  it('retains edits and does not report success when saving fails', async () => {
    const p = readSavedBedPlan(plan())!, spot = savedPlantingSpots(p as SpotPlan)[0], change = vi.fn();
    const journal = {owner:'cloud:person',load:{data:[],isLoading:false,isError:false},save:{isPending:false,mutateAsync:vi.fn().mockRejectedValue(new Error('Spot not saved. Please try again.'))}} as any;
    render(<PlantedPlantsList plan={p} plants={plants} journal={journal} drafts={{[spot.key]:{planted:true,notes:'My seed',photoPath:null}}} onDraftsChange={change} onMarkSpots={vi.fn()} />);
    fireEvent.click(screen.getByRole('button',{name:'Lettuce · Row 1, column 1 Not planted yet · Unsaved changes'}));
    fireEvent.click(screen.getByRole('button',{name:'Save spot'}));
    expect(await screen.findByRole('alert')).toHaveTextContent('Spot not saved'); expect(change).not.toHaveBeenCalled();
    expect(screen.getByRole('textbox',{name:'My notes'})).toHaveValue('My seed');
  });
});

describe('Private planting photos', () => {
  it('only accepts the verified owner’s photo for this exact spot', () => {
    const path = spotPhotoPrefix('clerk:person', 'spot:1') + '12345678-1234-4234-8234-123456789012.png';
    expect(isOwnSpotPhoto(path, 'clerk:person', 'spot:1')).toBe(true);
    expect(isOwnSpotPhoto(path, 'clerk:someone-else', 'spot:1')).toBe(false);
    expect(isOwnSpotPhoto(path, 'clerk:person', 'spot:2')).toBe(false);
    expect(isOwnSpotPhoto(spotPhotoPrefix('clerk:person', 'spot:1') + '../other.png', 'clerk:person', 'spot:1')).toBe(false);
    expect(isOwnSpotPhoto(spotPhotoPrefix('clerk:person', 'spot:1') + '1234.html', 'clerk:person', 'spot:1')).toBe(false);
  });
});
