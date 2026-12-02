import { useEffect, useRef } from 'react';
import uPlot from 'uplot';
import 'uplot/dist/uPlot.min.css';

import { formatAxisDay, formatObservationDate } from '../../lib/dateFormatting';
import { formatInr, type ChartPoint } from '../../lib/priceAnalytics';
import styles from './UplotChart.module.css';

/**
 * A small time-series chart.
 *
 * The library is uPlot: about 50 kB minified with no dependencies, which
 * keeps the bundle small next to a charting framework that ships its own
 * state manager. The chart is decorative for a screen reader, so the same
 * numbers are repeated in a table that only screen readers can see, and the
 * figure carries a label that says what is plotted (FR-12).
 */

export type UplotChartProps = {
  /** The heading of the figure. */
  title: string;
  /** One line under the heading, such as the metric and the unit. */
  description: string;
  /** The label of the vertical axis. */
  yLabel: string;
  /** The name of the plotted series. */
  seriesLabel: string;
  /** The points to draw, already ordered oldest first. */
  points: ChartPoint[];
  /** What a screen reader reads for the chart image. */
  ariaLabel: string;
  /** The height of the plot area in pixels. */
  height?: number;
};

/** Formats a value for the vertical axis, without the currency symbol. */
function formatAxisValue(value: number): string {
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(value);
}

export function UplotChart({
  title,
  description,
  yLabel,
  seriesLabel,
  points,
  ariaLabel,
  height = 240,
}: UplotChartProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const tooltipRef = useRef<HTMLOutputElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const tooltip = tooltipRef.current;
    if (!container || !tooltip || points.length === 0) return;

    const theme = getComputedStyle(container);
    const brand = theme.getPropertyValue('--color-brand-600').trim();
    const labels = theme.getPropertyValue('--color-neutral-600').trim();
    const grid = theme.getPropertyValue('--color-neutral-100').trim();
    const ticks = theme.getPropertyValue('--color-neutral-300').trim();
    const font = '12px ' + theme.getPropertyValue('--font-sans').trim();
    const width = Math.max(1, Math.floor(container.getBoundingClientRect().width));

    const options: uPlot.Options = {
      width,
      height,
      legend: { show: false },
      cursor: { drag: { x: false, y: false } },
      scales: { x: { time: true } },
      hooks: {
        setCursor: [(chart) => {
          const index = chart.cursor.idx;
          const point = index == null ? undefined : points[index];
          tooltip.hidden = !point;
          if (point) {
            tooltip.textContent = formatObservationDate(point.observedAt) + ' · ' + formatInr(point.y);
          }
        }],
      },
      series: [
        {},
        {
          label: seriesLabel,
          stroke: brand,
          width: 2.5,
          fill: theme.getPropertyValue('--color-brand-050').trim(),
          points: { show: false },
        },
      ],
      axes: [
        {
          stroke: labels,
          grid: { stroke: grid, width: 1 },
          ticks: { stroke: ticks, width: 1 },
          font,
          size: 54,
          values: (_self, splits) => splits.map(formatAxisDay),
        },
        {
          stroke: labels,
          grid: { stroke: grid, width: 1 },
          ticks: { stroke: ticks, width: 1 },
          font,
          size: 64,
          label: yLabel,
          values: (_self, splits) => splits.map((value) => formatAxisValue(value)),
        },
      ],
    };

    const data: uPlot.AlignedData = [
      points.map((point) => point.x),
      points.map((point) => point.y),
    ];

    const plot = new uPlot(options, data, container);

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const nextWidth = Math.max(1, Math.floor(entry.contentRect.width));
      plot.setSize({ width: nextWidth, height });
    });

    observer.observe(container);

    return () => {
      observer.disconnect();
      tooltip.hidden = true;
      plot.destroy();
    };
  }, [height, points, seriesLabel, yLabel]);

  return (
    <figure className={styles.figure}>
      <figcaption className={styles.caption}>
        <span className={styles.title}>{title}</span>
        <span className={styles.description}>{description}</span>
      </figcaption>

      <div className={styles.chartArea}>
        <div className={styles.plot} ref={containerRef} role="img" aria-label={ariaLabel} />
        <output className={styles.tooltip} ref={tooltipRef} hidden aria-hidden="true" />
      </div>

      <table className="visually-hidden">
        <caption>{ariaLabel}</caption>
        <thead>
          <tr>
            <th scope="col">Observation date</th>
            <th scope="col">{seriesLabel}</th>
          </tr>
        </thead>
        <tbody>
          {points.map((point) => (
            <tr key={point.observedAt}>
              <th scope="row">{formatObservationDate(point.observedAt)}</th>
              <td>{formatInr(point.y)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
