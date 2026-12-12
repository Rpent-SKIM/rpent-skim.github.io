import { tabletopBeats } from './tabletop-beats';

export const strategies = ['Full History', 'Sliding Window', 'SKIM'] as const;
export const recallStep = 7;

export const keyframes = tabletopBeats.map((beat, index) => ({
  title: beat.name, detail: beat.memory, focus: [[25,16],[40,70],[68,48],[49,77],[75,61],[57,44],[79,75],[72,61],[63,58]][index],
}));

export function memoryState(strategy: number, step: number, record: number, windowSize = 3) {
  if (record > step) return 'pending';
  if (record === step) return 'current';
  const keep = strategy === 0 || (strategy === 1 && record > step - windowSize)
    || (strategy === 2 && tabletopBeats[record].key);
  return keep ? 'kept' : 'dropped';
}
