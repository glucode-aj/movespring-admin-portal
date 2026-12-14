import { useId, useState } from 'react';
import { EmptyState } from '../../ui/EmptyState';
import type { ReportPoint } from '../../../domain/entities/portal';

export function ReportChart({ challenge, points }: { challenge: string; points: ReportPoint[] }) {
  const id = useId();
  const [active, setActive] = useState<number | null>(null);
  const maximum = Math.max(1, ...points.map(point => point.value));
  const step = 10 ** Math.floor(Math.log10(maximum));
  const ceiling = Math.ceil(maximum / step) * step;
  const ticks = Array.from({ length: 5 }, (_, index) => ceiling * (4 - index) / 4);
  const x = (index: number) => points.length === 1 ? 500 : 12 + index / (points.length - 1) * 976;
  const y = (value: number) => 290 - value / ceiling * 278;
  const line = points.map((point, index) => `${x(index)},${y(point.value)}`).join(' ');
  const selected = active === null ? null : points[active];
  const format = (value: number) => value.toLocaleString('en-ZA', { maximumFractionDigits: 1 });

  return <section className="md-insights" aria-label={`${challenge} progress chart`}>
    <div className="md-insights-head">
      <div><h2>Insights</h2><p>{challenge} · Points by reporting period</p></div>
      {points.length > 0 && <div className="md-insights-latest"><span>Latest period</span><strong>{format(points[points.length - 1].value)} <small>pts</small></strong></div>}
    </div>
    {points.length === 0 ? <EmptyState inline title="No report data yet" description="Activity trends will appear here once points have been recorded." /> : <>
      <div className="md-insights-unit">Points</div>
      <div className="md-insights-chart">
        <div className="md-insights-y" aria-hidden="true">{ticks.map(tick => <span key={tick}>{format(tick)}</span>)}</div>
        <div className="md-insights-plot" onMouseLeave={() => setActive(null)}>
          <svg viewBox="0 0 1000 300" preserveAspectRatio="none" role="img" aria-label={`${challenge} points trend across ${points.length} reporting periods`}>
            <defs><linearGradient id={`${id}-fill`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.32" />
              <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.015" />
            </linearGradient></defs>
            {ticks.map(tick => <line key={tick} x1="0" x2="1000" y1={y(tick)} y2={y(tick)} className="md-insights-grid" />)}
            <polygon points={`${x(0)},290 ${line} ${x(points.length - 1)},290`} fill={`url(#${id}-fill)`} />
            <polyline points={line} className="md-insights-line" />
            {active !== null && selected && <>
              <line x1={x(active)} x2={x(active)} y1="0" y2="290" className="md-insights-guide" />
              <circle cx={x(active)} cy={y(selected.value)} r="4" className="md-insights-dot" />
            </>}
          </svg>
          <div className="md-insights-targets">{points.map((point, index) => <button key={index} type="button"
            aria-label={`${point.label}: ${format(point.value)} points`}
            aria-describedby={active === index ? `${id}-tooltip` : undefined}
            onPointerEnter={() => setActive(index)} onClick={() => setActive(index)} onFocus={() => setActive(index)} onBlur={() => setActive(null)}
            onKeyDown={event => {
              if (event.key === 'Escape') setActive(null);
              if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
                event.preventDefault();
                const next = event.key === 'ArrowRight' ? event.currentTarget.nextElementSibling : event.currentTarget.previousElementSibling;
                if (next instanceof HTMLButtonElement) next.focus();
              }
            }} />)}</div>
          {active !== null && selected && <div id={`${id}-tooltip`} role="tooltip" className="md-insights-tooltip"
            style={{ left: `${Math.max(14, Math.min(86, x(active) / 10))}%`, top: `${Math.max(5, y(selected.value) / 3 - 24)}%` }}>
            <span>{selected.label}</span><strong>{format(selected.value)} pts</strong>
          </div>}
        </div>
        <div className="md-insights-x" aria-hidden="true">{points.map((point, index) => <span key={index}>{point.label.replace('Period ', '')}</span>)}</div>
      </div>
      <p className="md-insights-caption">Reporting period <span>Hover, tap, or focus the chart to explore values</span></p>
    </>}
  </section>;
}
