export const modalities = ['Vision', 'Plan', 'Action', 'Experience'] as const;
type Modality = typeof modalities[number];
type RecordInput = readonly [Modality, string, number, number?, number?];
// Normalized inputs are designed examples, not embedding measurements or episode logs.
const examples: RecordInput[] = [
  ['Vision', 'Dock marker', .96, .88], ['Plan', 'Use the east aisle', .91, .64, .7],
  ['Action', 'Alignment failed', .9, .98], ['Experience', 'Retry from the side', .84],
  ['Vision', 'Repeated aisle view', .4, .08], ['Action', 'Small pose correction', .19, .12],
  ['Plan', 'Continue forward', .45, .09, .12], ['Experience', 'Generic approach', .22],
  ['Vision', 'Gauge state changed', .93, .95], ['Action', 'Latch confirmed', .87, .94],
  ['Plan', 'Verify the latch', .87, .53, .74], ['Vision', 'Repeated gauge view', .55, .06],
  ['Experience', 'Check before moving', .72], ['Action', 'Hold position', .18, .09],
  ['Plan', 'Read the current state', .68, .15, .11], ['Vision', 'Final confirmation', .73, .66],
];
export const requests = [
  { end: 6, label: 'Navigate to the dock' }, { end: 8, label: 'Recover from misalignment' },
  { end: 11, label: 'Verify the equipment state' }, { end: 14, label: 'Confirm the latch' },
  { end: 16, label: 'Decide what to do next' },
];
export function score([modality, , a, b = 0, c = 0]: RecordInput) {
  if (modality === 'Vision' || modality === 'Action') return (a + b) / 2;
  return modality === 'Plan' ? (a + b + a * c) / 3 : a;
}
export const records = examples.map((input, id) => ({ id, modality: input[0], title: input[1], value: score(input) }));
export const rho = .6;
export function selectSKIM(history: typeof records, threshold = rho) {
  const retained = new Set<number>();
  for (const modality of modalities) {
    const items = history.filter(item => item.modality === modality).sort((a, b) => b.value - a.value || b.id - a.id);
    const total = items.reduce((sum, item) => sum + item.value, 0);
    let covered = 0;
    for (const item of items) {
      retained.add(item.id);
      covered += item.value;
      if (threshold < 1 && total > 0 && covered >= total * threshold) break;
    }
  }
  return retained;
}
