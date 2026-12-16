import { useEffect, useState } from 'react'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  CartesianGrid,
} from 'recharts'

let wasOpen = true

function RateChart({ from, to, amount, formatNumber }) {
  const [open, setOpen] = useState(wasOpen)
  const [result, setResult] = useState(null)
  const [picked, setPicked] = useState(null)
  const [hovered, setHovered] = useState(null)
  const pair = `${from}-${to}`

  useEffect(() => {
    if (from === to) return
    let ignore = false
    const key = `${from}-${to}`
    const start = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)

    fetch(`https://api.frankfurter.dev/v2/rates?from=${start}&base=${from}&quotes=${to}`)
      .then((res) => {
        if (!res.ok) throw new Error('Request failed')
        return res.json()
      })
      .then((rows) => {
        if (!ignore) setResult({ pair: key, rows })
      })
      .catch(() => {
        if (!ignore) setResult({ pair: key, rows: [] })
      })

    return () => {
      ignore = true
    }
  }, [from, to])

  if (from === to) {
    return (
      <div className="chart-empty-card">
        <p>Select two different currencies to view the 30-day trend.</p>
      </div>
    )
  }

  const toggle = () => {
    wasOpen = !open
    setOpen(!open)
  }

  const data = result?.pair === pair ? result.rows : null
  const day = picked?.pair === pair ? data?.find((d) => d.date === picked.date) : null
  const hoveredPoint = data?.find((d) => d.date === hovered)
  const latest = data?.length ? data[data.length - 1] : null
  const activePoint = hoveredPoint || day || latest

  let changePct = null
  if (data && data.length >= 2) {
    changePct = ((latest.rate - data[0].rate) / data[0].rate) * 100
  }

  return (
    <div className="chart">
      <button type="button" className="chart-toggle" onClick={toggle} aria-expanded={open}>
        <div className="chart-toggle-left">
          <span>30-day trend</span>
          {changePct !== null && (
            <span className={`trend-badge ${changePct >= 0 ? 'up' : 'down'}`}>
              {changePct >= 0 ? '+' : ''}
              {changePct.toFixed(2)}%
            </span>
          )}
        </div>
        <svg className={`chevron ${open ? 'open' : ''}`} viewBox="0 0 20 20" fill="currentColor">
          <path
            fillRule="evenodd"
            d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
            clipRule="evenodd"
          />
        </svg>
      </button>

      <div className={`chart-collapse ${open ? 'open' : ''}`}>
        <div className="chart-collapse-inner">
          {!data && <p className="chart-note">Loading 30-day chart...</p>}
          {data && data.length < 2 && (
            <p className="chart-note">No chart data available for this pair.</p>
          )}

          {data && data.length >= 2 && (
            <div className="chart-body">
              <div className="chart-readout">
                <div>
                  <span className="readout-label">
                    {hoveredPoint ? 'Hovering' : day ? 'Pinned' : 'Latest'} · {activePoint.date}
                  </span>
                  <strong className="readout-rate">
                    1 {from} = {formatNumber(activePoint.rate)} {to}
                  </strong>
                </div>
                {day && (
                  <button type="button" className="clear-pin" onClick={() => setPicked(null)}>
                    Clear pin
                  </button>
                )}
              </div>

              <ResponsiveContainer width="100%" height={230}>
                <AreaChart
                  data={data}
                  margin={{ top: 10, right: 8, left: 0, bottom: 0 }}
                  onMouseMove={(e) => setHovered(e?.activeLabel ?? null)}
                  onMouseLeave={() => setHovered(null)}
                  onClick={(e) => e?.activeLabel && setPicked({ pair, date: e.activeLabel })}
                >
                  <defs>
                    <linearGradient id="rateFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#2563eb" stopOpacity={0.22} />
                      <stop offset="100%" stopColor="#2563eb" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis
                    dataKey="date"
                    tickFormatter={(d) => d.slice(5)}
                    tickLine={false}
                    axisLine={false}
                    minTickGap={24}
                    fontSize={12}
                    stroke="#64748b"
                  />
                  <YAxis
                    domain={['auto', 'auto']}
                    width={56}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => formatNumber(v)}
                    fontSize={12}
                    stroke="#64748b"
                  />
                  <Tooltip
                    cursor={{ stroke: '#94a3b8', strokeWidth: 1, strokeDasharray: '3 3' }}
                    content={() => null}
                  />
                  {day && <ReferenceLine x={day.date} stroke="#f59e0b" strokeDasharray="3 3" />}
                  <Area
                    type="monotone"
                    dataKey="rate"
                    stroke="#2563eb"
                    strokeWidth={2.25}
                    fill="url(#rateFill)"
                    dot={false}
                    activeDot={{ r: 5, fill: '#2563eb', stroke: '#ffffff', strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>

              {day ? (
                <div className="chart-picked">
                  <span>Converted on {day.date}</span>
                  <strong>
                    {formatNumber(amount)} {from} = {formatNumber(amount * day.rate)} {to}
                  </strong>
                </div>
              ) : (
                <p className="chart-note">Hover to inspect rates · Click a point to pin a date</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default RateChart