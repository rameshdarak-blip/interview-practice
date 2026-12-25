export default function ScoreTrendChart({ points, isSample = false }) {
  if (!points || points.length === 0) {
    return (
      <div className="card-muted" style={{ marginBottom: 0 }}>
        <p style={{ marginBottom: 0 }}>
          Submit answers in a practice session to see your score trend chart appear here.
        </p>
      </div>
    )
  }

  const width = 680
  const height = 220
  const padLeft = 38
  const padRight = 22
  const padTop = 20
  const padBottom = 38
  const plotW = width - padLeft - padRight
  const plotH = height - padTop - padBottom

  const minY = 1
  const maxY = 5

  const getX = (idx) => {
    if (points.length === 1) return padLeft + plotW / 2
    return padLeft + (idx / (points.length - 1)) * plotW
  }

  const getY = (score) => {
    const clamped = Math.max(minY, Math.min(maxY, score))
    return padTop + ((maxY - clamped) / (maxY - minY)) * plotH
  }

  const coords = points.map((pt, idx) => ({
    ...pt,
    x: getX(idx),
    y: getY(pt.score),
  }))

  const linePath = coords
    .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ')

  const areaPath =
    coords.length > 1
      ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`
      : ''

  const latest = points[points.length - 1]
  const first = points[0]
  const delta = points.length >= 2 ? latest.score - first.score : 0

  return (
    <div>
      <div className="space-between" style={{ marginBottom: '0.65rem' }}>
        <div>
          <h2 style={{ marginBottom: '0.15rem' }}>
            Score trend {isSample ? '(sample)' : ''}
          </h2>
          <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
            Average score (1 to 5) across your scored answers over time.
          </p>
        </div>
        {points.length >= 2 && (
          <span
            className={`badge ${
              delta > 0 ? 'badge-success' : delta < 0 ? '' : 'badge-primary'
            }`}
          >
            {delta > 0
              ? `▲ +${delta.toFixed(1)} since start`
              : delta < 0
                ? `▼ ${delta.toFixed(1)} since start`
                : 'Steady progress'}
          </span>
        )}
      </div>

      <div style={{ width: '100%', overflowX: 'auto' }}>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          style={{ width: '100%', minWidth: '300px', height: 'auto', display: 'block' }}
          role="img"
          aria-label={`Score trend chart showing ${points.length} scored answers`}
        >
          <defs>
            <linearGradient id="trendAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#0d9488" stopOpacity="0.02" />
            </linearGradient>
            <linearGradient id="trendLineGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#4f46e5" />
              <stop offset="100%" stopColor="#0d9488" />
            </linearGradient>
          </defs>

          {[1, 2, 3, 4, 5].map((tick) => {
            const y = getY(tick)
            return (
              <g key={tick}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="#e5e9f4"
                  strokeWidth="1"
                />
                <text
                  x={padLeft - 10}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="11"
                  fill="#64748b"
                  fontWeight="600"
                >
                  {tick}
                </text>
              </g>
            )
          })}

          {areaPath && <path d={areaPath} fill="url(#trendAreaGrad)" />}
          {coords.length > 1 && (
            <path
              d={linePath}
              fill="none"
              stroke="url(#trendLineGrad)"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {coords.map((c, idx) => (
            <g key={`${c.label}-${idx}`}>
              <circle
                cx={c.x}
                cy={c.y}
                r="5.5"
                fill="#ffffff"
                stroke="#4f46e5"
                strokeWidth="2.8"
              >
                <title>{`${c.label}: ${c.score.toFixed(1)} / 5`}</title>
              </circle>
              {(idx === 0 ||
                idx === coords.length - 1 ||
                coords.length <= 6 ||
                idx % Math.ceil(coords.length / 5) === 0) && (
                <text
                  x={c.x}
                  y={height - 12}
                  textAnchor="middle"
                  fontSize="11"
                  fill="#64748b"
                >
                  {c.label}
                </text>
              )}
            </g>
          ))}
        </svg>
      </div>
    </div>
  )
}
