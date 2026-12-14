import type { Challenge } from '../../domain/entities/portal';
import type { PortalRepository } from '../../domain/ports/PortalRepository';

const STORAGE_KEY = 'movespring-challenges-v1';
// Demo records, matching the scheduled challenges previously shown on Overview.
const initialChallenges: Challenge[] = [
  { id: '1', name: 'Spring Into Motion 2026', challengeType: 'TEAM', registrationDeadline: '2026-11-01', startDate: '2026-11-05', endDate: '2026-12-05' },
  { id: '2', name: '10K Daily Habit Quest', challengeType: 'HABIT', registrationDeadline: '2026-11-30', startDate: '2026-12-01', endDate: '2026-12-31' },
  { id: '3', name: 'New Year Step Marathon', challengeType: 'PERSONAL_GOAL', registrationDeadline: '2027-01-04', startDate: '2027-01-05', endDate: '2027-02-05' },
].map(challenge => ({ ...challenge, description: '', scoringMethod: 'AVERAGE_PER_MEMBER', teamCount: challenge.challengeType === 'TEAM' ? 4 : undefined, stepsPointsRate: 1000, status: 'PUBLISHED' }));

function read(): Challenge[] {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return initialChallenges;
  const records: unknown = JSON.parse(stored);
  if (!Array.isArray(records) || !records.every(record => record && typeof record.id === 'string' && typeof record.name === 'string' && ['DRAFT', 'PUBLISHED'].includes(record.status))) {
    throw new Error('Saved challenges could not be loaded.');
  }
  return records;
}

export const localChallenges: PortalRepository['challenges'] = {
  async list() { return read(); },
  async delete(id) {
    const records = read();
    if (!records.some(record => record.id === id)) throw new Error('This challenge could not be found. Refresh Challenges and try again.');
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(records.filter(record => record.id !== id))); }
    catch { throw new Error('Unable to delete this challenge in your browser. Check available storage and try again.'); }
  },
  async save(values, status, id) {
    const records = read();
    const existing = records.find(record => record.id === id);
    if (id && !existing) throw new Error('This challenge could not be found. Return to Challenges and try again.');
    if (existing?.status === 'PUBLISHED' && status === 'DRAFT') throw new Error('Published challenges cannot be saved as drafts.');
    const challenge: Challenge = { ...values, name: values.name || 'Untitled challenge', id: id ?? crypto.randomUUID(), status };
    const next = existing ? records.map(record => record.id === id ? challenge : record) : [challenge, ...records];
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); }
    catch { throw new Error('Unable to save this challenge in your browser. Check available storage and try again.'); }
    return challenge;
  },
};
