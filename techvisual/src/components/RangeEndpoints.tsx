/** Visual limits for a native slider, which already exposes min and max to assistive technology. */
export function RangeEndpoints({ min, max }: { min: number | string; max: number | string }) {
  return (
    <span className="range-endpoints" aria-hidden="true">
      <span>{min}</span>
      <span>{max}</span>
    </span>
  );
}
