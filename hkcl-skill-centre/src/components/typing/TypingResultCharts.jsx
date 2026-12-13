import { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { downsampleHistory, formatTime } from '../../utils/typingUtils.js';

const CHART_W = 560;
const CHART_H = 190;
const PAD = { top: 20, right: 20, bottom: 28, left: 42 };
const PLOT_W = CHART_W - PAD.left - PAD.right;
const PLOT_H = CHART_H - PAD.top - PAD.bottom;

function buildPolyline(points, getX, getY) {
  return points.map((pt, idx) => `${getX(pt, idx).toFixed(1)},${getY(pt, idx).toFixed(1)}`).join(' ');
}

function buildArea(points, getX, getY, baselineY) {
  if (points.length === 0) return '';
  const firstX = getX(points[0], 0).toFixed(1);
  const lastX = getX(points[points.length - 1], points.length - 1).toFixed(1);
  const segs = points
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${getX(pt, idx).toFixed(1)} ${getY(pt, idx).toFixed(1)}`)
    .join(' ');
  return `${segs} L ${lastX} ${baselineY.toFixed(1)} L ${firstX} ${baselineY.toFixed(1)} Z`;
}

function useChartHover(dataLength, svgRef) {
  const [hoverIndex, setHoverIndex] = useState(null);

  const handlePointerMove = (event) => {
    if (dataLength === 0 || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const relX = ((event.clientX - rect.left) / rect.width) * CHART_W;
    const clamped = Math.max(PAD.left, Math.min(PAD.left + PLOT_W, relX));
    const ratio = dataLength <= 1 ? 0 : (clamped - PAD.left) / PLOT_W;
    const idx = Math.round(ratio * (dataLength - 1));
    setHoverIndex(Math.max(0, Math.min(dataLength - 1, idx)));
  };

  return {
    hoverIndex,
    handlePointerMove,
    clearHover: () => setHoverIndex(null),
  };
}

export default function TypingResultCharts({
  stats,
  history = [],
  targetComparison,
  errorAnalysis = { totalErrors: 0, topMistyped: [] },
}) {
  const wpmSvgRef = useRef(null);
  const accSvgRef = useRef(null);

  const chartData = useMemo(() => downsampleHistory(history, 40), [history]);

  const wpmHover = useChartHover(chartData.length, wpmSvgRef);
  const accHover = useChartHover(chartData.length, accSvgRef);

  const targetWpm = targetComparison?.targetWpm ?? 30;

  const maxWpmScale = useMemo(() => {
    const peak = chartData.reduce(
      (max, pt) => Math.max(max, pt.wpm || 0),
      Math.max(stats.wpm || 0, targetWpm)
    );
    return Math.max(40, Math.ceil((peak + 10) / 20) * 20);
  }, [chartData, stats.wpm, targetWpm]);

  const peakWpm = useMemo(
    () => chartData.reduce((max, pt) => Math.max(max, pt.wpm || 0), stats.wpm || 0),
    [chartData, stats.wpm]
  );

  const getX = (pt, idx) => {
    if (chartData.length <= 1) return PAD.left + PLOT_W / 2;
    return PAD.left + (idx / (chartData.length - 1)) * PLOT_W;
  };

  const getWpmY = (val) =>
    PAD.top + PLOT_H - (Math.min(maxWpmScale, Math.max(0, val)) / maxWpmScale) * PLOT_H;
  const getAccY = (val) =>
    PAD.top + PLOT_H - (Math.min(100, Math.max(0, val)) / 100) * PLOT_H;

  const wpmPoints = useMemo(
    () => buildPolyline(chartData, getX, (pt) => getWpmY(pt.wpm)),
    [chartData, maxWpmScale]
  );
  const wpmArea = useMemo(
    () => buildArea(chartData, getX, (pt) => getWpmY(pt.wpm), PAD.top + PLOT_H),
    [chartData, maxWpmScale]
  );

  const accPoints = useMemo(
    () => buildPolyline(chartData, getX, (pt) => getAccY(pt.accuracy)),
    [chartData]
  );
  const accArea = useMemo(
    () => buildArea(chartData, getX, (pt) => getAccY(pt.accuracy), PAD.top + PLOT_H),
    [chartData]
  );

  // Simple 3-tick Y-axis (0, mid, max) for easy reading
  const yTicks = [0, 0.5, 1];

  // Simple 3-tick X-axis (Start, Middle, End)
  const xTickIndices = useMemo(() => {
    if (chartData.length === 0) return [];
    if (chartData.length === 1) return [0];
    if (chartData.length === 2) return [0, 1];
    return [0, Math.floor((chartData.length - 1) / 2), chartData.length - 1];
  }, [chartData]);

  const activeWpmPoint = wpmHover.hoverIndex !== null ? chartData[wpmHover.hoverIndex] : null;
  const activeWpmX =
    wpmHover.hoverIndex !== null && activeWpmPoint ? getX(activeWpmPoint, wpmHover.hoverIndex) : 0;

  const activeAccPoint = accHover.hoverIndex !== null ? chartData[accHover.hoverIndex] : null;
  const activeAccX =
    accHover.hoverIndex !== null && activeAccPoint ? getX(activeAccPoint, accHover.hoverIndex) : 0;

  // Target comparison bar scale
  const comparisonMax = Math.max(targetWpm, stats.wpm, 20);
  const currentBarPct = Math.min(100, Math.round((stats.wpm / comparisonMax) * 100));
  const targetBarPct = Math.min(100, Math.round((targetWpm / comparisonMax) * 100));

  const maxMistypeCount = errorAnalysis.topMistyped.reduce(
    (max, item) => Math.max(max, item.count),
    1
  );

  const emptyTimeline = chartData.length === 0 || stats.totalTyped === 0;

  return (
    <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
      {/* A. Speed Over Time */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-brand-950">Speed Over Time</h3>
            <p className="text-xs text-slate-500">
              How fast you typed (WPM) from start to finish
            </p>
          </div>
          <div className="text-right text-xs">
            <span className="text-slate-500">Peak: </span>
            <span className="font-semibold text-brand-950 tabular-nums">{peakWpm} WPM</span>
          </div>
        </div>

        {emptyTimeline ? (
          <div className="mt-3 flex h-40 items-center justify-center rounded-lg border border-dashed border-slate-200 bg-white px-4 text-center text-xs text-slate-500">
            No keystroke data recorded during this test.
          </div>
        ) : (
          <div className="relative mt-3">
            <svg
              ref={wpmSvgRef}
              viewBox={`0 0 ${CHART_W} ${CHART_H}`}
              className="h-auto w-full select-none overflow-visible"
              role="img"
              aria-label="Speed over time line chart"
              onMouseMove={wpmHover.handlePointerMove}
              onMouseLeave={wpmHover.clearHover}
              onTouchMove={(e) => e.touches[0] && wpmHover.handlePointerMove(e.touches[0])}
              onTouchEnd={wpmHover.clearHover}
            >
              <defs>
                <linearGradient id="simpleWpmGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3a6fbe" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#3a6fbe" stopOpacity="0" />
                </linearGradient>
              </defs>

              {yTicks.map((ratio) => {
                const y = PAD.top + PLOT_H * (1 - ratio);
                return (
                  <g key={ratio}>
                    <line
                      x1={PAD.left}
                      y1={y}
                      x2={PAD.left + PLOT_W}
                      y2={y}
                      stroke="#e2e8f0"
                      strokeDasharray={ratio === 0 ? undefined : '4 4'}
                    />
                    <text
                      x={PAD.left - 8}
                      y={y + 4}
                      textAnchor="end"
                      className="fill-slate-500 text-[11px] tabular-nums"
                    >
                      {Math.round(maxWpmScale * ratio)}
                    </text>
                  </g>
                );
              })}

              {xTickIndices.map((idx) => (
                <text
                  key={chartData[idx].second}
                  x={getX(chartData[idx], idx)}
                  y={CHART_H - 6}
                  textAnchor="middle"
                  className="fill-slate-500 text-[11px] tabular-nums"
                >
                  {formatTime(chartData[idx].second)}
                </text>
              ))}

              {/* Target Goal Reference Line */}
              <line
                x1={PAD.left}
                y1={getWpmY(targetWpm)}
                x2={PAD.left + PLOT_W}
                y2={getWpmY(targetWpm)}
                stroke="#d97706"
                strokeWidth="1.5"
                strokeDasharray="5 4"
              />
              <text
                x={PAD.left + PLOT_W}
                y={Math.max(PAD.top + 10, getWpmY(targetWpm) - 5)}
                textAnchor="end"
                className="fill-amber-700 text-[10px] font-semibold"
              >
                Goal: {targetWpm} WPM
              </text>

              {chartData.length > 1 && <path d={wpmArea} fill="url(#simpleWpmGrad)" />}
              {chartData.length > 1 && (
                <polyline
                  fill="none"
                  stroke="#1a4690"
                  strokeWidth="3"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  points={wpmPoints}
                />
              )}

              {/* End point dot */}
              <circle
                cx={getX(chartData[chartData.length - 1], chartData.length - 1)}
                cy={getWpmY(chartData[chartData.length - 1].wpm)}
                r="4"
                fill="#1a4690"
                stroke="#ffffff"
                strokeWidth="2"
              />

              {activeWpmPoint && (
                <g>
                  <line
                    x1={activeWpmX}
                    y1={PAD.top}
                    x2={activeWpmX}
                    y2={PAD.top + PLOT_H}
                    stroke="#94a3b8"
                    strokeDasharray="3 3"
                  />
                  <circle
                    cx={activeWpmX}
                    cy={getWpmY(activeWpmPoint.wpm)}
                    r="5"
                    fill="#1a4690"
                    stroke="#fff"
                    strokeWidth="2"
                  />
                </g>
              )}
            </svg>

            {activeWpmPoint && (
              <div
                className="pointer-events-none absolute top-1 z-10 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs shadow-sm"
                style={{
                  left: activeWpmX > CHART_W * 0.65 ? 'auto' : `${(activeWpmX / CHART_W) * 100}%`,
                  right:
                    activeWpmX > CHART_W * 0.65
                      ? `${((CHART_W - activeWpmX) / CHART_W) * 100}%`
                      : 'auto',
                }}
              >
                <p className="font-semibold text-brand-950 tabular-nums">
                  {formatTime(activeWpmPoint.second)}: {activeWpmPoint.wpm} WPM
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* B. Accuracy Over Time */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-brand-950">Accuracy Over Time</h3>
            <p className="text-xs text-slate-500">
              Closer to 100% means fewer typing mistakes
            </p>
          </div>
          <div className="text-right text-xs">
            <span className="text-slate-500">Final: </span>
            <span className="font-semibold text-emerald-700 tabular-nums">{stats.accuracy}%</span>
          </div>
        </div>

        {emptyTimeline ? (
          <div className="mt-3 flex h-40 items-center justify-center rounded-lg border border-dashed border-slate-200 bg-white px-4 text-center text-xs text-slate-500">
            No keystroke data recorded during this test.
          </div>
        ) : (
          <div className="relative mt-3">
            <svg
              ref={accSvgRef}
              viewBox={`0 0 ${CHART_W} ${CHART_H}`}
              className="h-auto w-full select-none overflow-visible"
              role="img"
              aria-label="Accuracy over time line chart"
              onMouseMove={accHover.handlePointerMove}
              onMouseLeave={accHover.clearHover}
              onTouchMove={(e) => e.touches[0] && accHover.handlePointerMove(e.touches[0])}
              onTouchEnd={accHover.clearHover}
            >
              <defs>
                <linearGradient id="simpleAccGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#059669" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#059669" stopOpacity="0" />
                </linearGradient>
              </defs>

              {yTicks.map((ratio) => {
                const y = PAD.top + PLOT_H * (1 - ratio);
                return (
                  <g key={ratio}>
                    <line
                      x1={PAD.left}
                      y1={y}
                      x2={PAD.left + PLOT_W}
                      y2={y}
                      stroke="#e2e8f0"
                      strokeDasharray={ratio === 0 ? undefined : '4 4'}
                    />
                    <text
                      x={PAD.left - 8}
                      y={y + 4}
                      textAnchor="end"
                      className="fill-slate-500 text-[11px] tabular-nums"
                    >
                      {Math.round(100 * ratio)}%
                    </text>
                  </g>
                );
              })}

              {xTickIndices.map((idx) => (
                <text
                  key={chartData[idx].second}
                  x={getX(chartData[idx], idx)}
                  y={CHART_H - 6}
                  textAnchor="middle"
                  className="fill-slate-500 text-[11px] tabular-nums"
                >
                  {formatTime(chartData[idx].second)}
                </text>
              ))}

              {chartData.length > 1 && <path d={accArea} fill="url(#simpleAccGrad)" />}
              {chartData.length > 1 && (
                <polyline
                  fill="none"
                  stroke="#059669"
                  strokeWidth="3"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  points={accPoints}
                />
              )}

              {/* End point dot */}
              <circle
                cx={getX(chartData[chartData.length - 1], chartData.length - 1)}
                cy={getAccY(chartData[chartData.length - 1].accuracy)}
                r="4"
                fill="#059669"
                stroke="#ffffff"
                strokeWidth="2"
              />

              {activeAccPoint && (
                <g>
                  <line
                    x1={activeAccX}
                    y1={PAD.top}
                    x2={activeAccX}
                    y2={PAD.top + PLOT_H}
                    stroke="#94a3b8"
                    strokeDasharray="3 3"
                  />
                  <circle
                    cx={activeAccX}
                    cy={getAccY(activeAccPoint.accuracy)}
                    r="5"
                    fill="#059669"
                    stroke="#fff"
                    strokeWidth="2"
                  />
                </g>
              )}
            </svg>

            {activeAccPoint && (
              <div
                className="pointer-events-none absolute top-1 z-10 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs shadow-sm"
                style={{
                  left: activeAccX > CHART_W * 0.65 ? 'auto' : `${(activeAccX / CHART_W) * 100}%`,
                  right:
                    activeAccX > CHART_W * 0.65
                      ? `${((CHART_W - activeAccX) / CHART_W) * 100}%`
                      : 'auto',
                }}
              >
                <p className="font-semibold text-emerald-800 tabular-nums">
                  {formatTime(activeAccPoint.second)}: {activeAccPoint.accuracy}%
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* C. Most Mistyped Keys */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-brand-950">Most Mistyped Keys</h3>
            <p className="text-xs text-slate-500">Keys that caused the most mistakes</p>
          </div>
          <span className="text-xs font-medium text-slate-600 tabular-nums">
            {errorAnalysis.totalErrors} total {errorAnalysis.totalErrors === 1 ? 'mistake' : 'mistakes'}
          </span>
        </div>

        {errorAnalysis.topMistyped.length === 0 ? (
          <div className="mt-4 flex h-28 items-center justify-center rounded-lg border border-dashed border-emerald-200 bg-emerald-50/40 px-4 text-center text-sm font-medium text-emerald-800">
            {stats.totalTyped === 0
              ? 'No characters typed in this session.'
              : 'Zero mistakes — clean typing!'}
          </div>
        ) : (
          <ul className="mt-4 space-y-2.5">
            {errorAnalysis.topMistyped.map((item) => {
              const barPct = Math.max(10, Math.round((item.count / maxMistypeCount) * 100));
              return (
                <li key={item.char} className="flex items-center gap-3 text-xs">
                  <span className="inline-flex h-7 min-w-12 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-slate-50 px-2 font-mono font-semibold text-brand-950">
                    {item.displayChar}
                  </span>
                  <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-100">
                    <motion.div
                      className="h-full rounded-full bg-rose-500"
                      initial={{ width: 0 }}
                      animate={{ width: `${barPct}%` }}
                      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </div>
                  <span className="w-20 shrink-0 text-right font-medium text-slate-700 tabular-nums">
                    {item.count} {item.count === 1 ? 'mistake' : 'mistakes'}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* D. Speed vs Target Goal */}
      <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
        <div>
          <h3 className="text-sm font-semibold text-brand-950">Your Speed vs Goal</h3>
          <p className="text-xs text-slate-500">
            {targetComparison?.wpmAchieved
              ? `You beat your ${targetWpm} WPM goal by ${targetComparison.wpmDelta} WPM.`
              : `You need ${targetComparison?.speedImprovementRequired ?? Math.max(0, targetWpm - stats.wpm)} more WPM to reach your ${targetWpm} WPM goal.`}
          </p>
        </div>

        <div className="mt-4 space-y-3">
          <div>
            <div className="mb-1 flex justify-between text-xs">
              <span className="font-medium text-slate-700">Your Speed</span>
              <span className="font-bold text-brand-950 tabular-nums">{stats.wpm} WPM</span>
            </div>
            <div className="h-4 w-full overflow-hidden rounded-full bg-slate-100">
              <motion.div
                className={`h-full rounded-full ${
                  targetComparison?.wpmAchieved ? 'bg-emerald-600' : 'bg-brand-600'
                }`}
                initial={{ width: 0 }}
                animate={{ width: `${currentBarPct}%` }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
          </div>

          <div>
            <div className="mb-1 flex justify-between text-xs">
              <span className="font-medium text-slate-700">Your Goal</span>
              <span className="font-bold text-amber-700 tabular-nums">{targetWpm} WPM</span>
            </div>
            <div className="h-4 w-full overflow-hidden rounded-full bg-slate-100">
              <motion.div
                className="h-full rounded-full bg-amber-400"
                initial={{ width: 0 }}
                animate={{ width: `${targetBarPct}%` }}
                transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
