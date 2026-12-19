import { describe, it, expect } from 'vitest';
import { careJobs, careZone } from '@/lib/careJobs';

const plants = new Map([['a', { name: 'Basil', harvestDays: 60 }], ['b', { name: 'Mint', harvestDays: null }]]);
const spots = [{ key: 'a1', plantId: 'a' }, { key: 'a2', plantId: 'a' }, { key: 'b1', plantId: 'b' }];
const today = new Date('2026-06-21T12:00:00Z');

describe('care jobs', () => {
  it('uses the chosen growing zone and only falls back to Zone 8 when none is saved', () => {
    expect(careZone(5)).toEqual({ zone: 5, chosen: true });
    expect(careZone(null)).toEqual({ zone: 8, chosen: false });
  });
  it('asks to plant the spots that are not planted yet', () => {
    const jobs = careJobs(spots, [], plants, today);
    expect(jobs).toHaveLength(1);
    expect(jobs[0].title).toBe('Plant 3 more spots');
  });
  it('gives a watering check and a ready estimate from the planted date', () => {
    const jobs = careJobs(spots, [{ spot_key: 'a1', planted: true, planted_at: '2026-06-01T12:00:00Z' }, { spot_key: 'b1', planted: true, planted_at: '2026-06-01T12:00:00Z' }], plants, today);
    expect(jobs.map(job => job.title)).toEqual(['Plant 1 more spot', 'Check the soil for Basil', 'Basil may be ready in about 40 days', 'Check the soil for Mint', 'Check when Mint may be ready']);
  });
  it('asks for missing dates rather than inventing a harvest estimate', () => {
    const jobs = careJobs([{ key: 'a1', plantId: 'a' }], [{ spot_key: 'a1', planted: true, planted_at: null }], plants, today);
    expect(jobs.some(job => job.title === 'Check when Basil may be ready')).toBe(true);
    expect(jobs.some(job => job.title.includes('about'))).toBe(false);
  });
  it('says a plant may be ready once its days have passed', () => {
    const jobs = careJobs(spots, [{ spot_key: 'a1', planted: true, planted_at: '2026-03-01T12:00:00Z' }], plants, today);
    expect(jobs.some(job => job.title === 'Basil may be ready to pick')).toBe(true);
  });
  it('ignores planted records for spots that are not in the saved garden', () => {
    expect(careJobs([], [{ spot_key: 'gone', planted: true, planted_at: '2026-06-01T12:00:00Z' }], plants, today)).toEqual([]);
  });
});
