import { useId } from "react";

export default function Sparkline({ values = [], color = "#c8102e", width = 88, height = 34, fill = true }) {
  const gradientId = useId();
  const series = values.length >= 2 ? values : [1, 2, 1.5, 2.8, 2.2, 3.1];
  const min = Math.min(...series);
  const max = Math.max(...series);
  const span = max - min || 1;
  const padX = 2;
  const padTop = 4;
  const padBottom = 4;
  const coords = series.map((value, index) => {
    const x = padX + (index / (series.length - 1)) * (width - padX * 2);
    const y = height - padBottom - ((value - min) / span) * (height - padTop - padBottom);
    return [x, y];
  });
  const linePoints = coords.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const firstX = coords[0][0].toFixed(1);
  const lastX = coords[coords.length - 1][0].toFixed(1);
  const areaPath = `M ${firstX} ${height} L ${coords.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L ")} L ${lastX} ${height} Z`;

  return (
    <svg className="dash-spark" viewBox={`0 0 ${width} ${height}`} width={width} height={height} aria-hidden="true">
      {fill && (
        <>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.18" />
              <stop offset="100%" stopColor={color} stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={areaPath} fill={`url(#${gradientId})`} />
        </>
      )}
      <polyline points={linePoints} fill="none" stroke={color} strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}
