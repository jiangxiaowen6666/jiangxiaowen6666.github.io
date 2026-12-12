export const foilSamples = [
  { id: 'pearl', label: 'A 贝母云光' },
  { id: 'frost', label: 'B 碎冰箔' },
  { id: 'ripple', label: 'C 水波光圈' },
] as const;

export type FoilSample = typeof foilSamples[number]['id'];
export type FoilPattern = 'stripe' | FoilSample;

export function readFoilPattern(): FoilPattern | undefined {
  const query = new URLSearchParams(location.search).get('foil');
  if (query === 'stripe') return 'stripe';
  return foilSamples.find(sample => sample.id === query)?.id;
}
