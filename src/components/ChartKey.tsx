export const ChartKey = ({ flagged, gaps }: { flagged: number[]; gaps: boolean }) => (
  <ul className="chart-key">
    {flagged.length > 0 && <li><span className="key review" />Needs verification</li>}
    {gaps && <li><span className="key gap" />No figure</li>}
    <li>Select a year to see its details</li>
  </ul>
);
