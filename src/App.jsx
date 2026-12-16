import { useEffect, useRef, useState } from 'react'
import RateChart from './RateChart'

function CurrencyPicker({ label, value, currencies, onChange }) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const boxRef = useRef(null)

  useEffect(() => {
    if (!open) return

    const closeOnOutsideClick = (e) => {
      if (!boxRef.current.contains(e.target)) setOpen(false)
    }

    document.addEventListener('pointerdown', closeOnOutsideClick)
    return () => document.removeEventListener('pointerdown', closeOnOutsideClick)
  }, [open])

  const selected = currencies.find((c) => c.iso_code === value)
  const text = search.trim().toLowerCase()
  const matches = currencies.filter((c) =>
    `${c.iso_code} ${c.name}`.toLowerCase().includes(text)
  )

  const toggle = () => {
    setSearch('')
    setOpen(!open)
  }

  const choose = (code) => {
    onChange(code)
    setOpen(false)
  }

  const handleKey = (e) => {
    if (e.key === 'Escape') setOpen(false)
    if (e.key === 'Enter' && e.target.tagName === 'INPUT' && matches.length > 0) {
      choose(matches[0].iso_code)
    }
  }

  return (
    <div className="picker" ref={boxRef} onKeyDown={handleKey}>
      <span className="field-label">{label}</span>

      <button type="button" className="trigger" onClick={toggle} aria-expanded={open}>
        <div className="trigger-text">
          <span className="code-badge">{value}</span>
          <small>{selected?.name || 'Select currency'}</small>
        </div>
        <svg className={`chevron ${open ? 'open' : ''}`} viewBox="0 0 20 20" fill="currentColor">
          <path
            fillRule="evenodd"
            d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
            clipRule="evenodd"
          />
        </svg>
      </button>

      {open && (
        <div className="panel">
          <div className="search-wrap">
            <input
              autoFocus
              placeholder="Search code or name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <ul>
            {matches.map((c) => (
              <li key={c.iso_code}>
                <button
                  type="button"
                  className={c.iso_code === value ? 'option active' : 'option'}
                  onClick={() => choose(c.iso_code)}
                >
                  <strong>{c.iso_code}</strong>
                  <span>{c.name}</span>
                </button>
              </li>
            ))}
          </ul>
          {matches.length === 0 && <p className="empty">No currency found</p>}
        </div>
      )}
    </div>
  )
}

function formatNumber(number) {
  const options =
    Math.abs(number) < 1
      ? { maximumSignificantDigits: 4 }
      : { maximumFractionDigits: 2 }
  return new Intl.NumberFormat('en-IN', options).format(number)
}

function App() {
  const [currencies, setCurrencies] = useState([])
  const [amount, setAmount] = useState('')
  const [from, setFrom] = useState('USD')
  const [to, setTo] = useState('INR')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [swapDeg, setSwapDeg] = useState(0)

  useEffect(() => {
    fetch('https://api.frankfurter.dev/v2/currencies')
      .then((res) => {
        if (!res.ok) throw new Error('Request failed')
        return res.json()
      })
      .then((data) => setCurrencies(data.filter((c) => c.type === 'currency')))
      .catch(() => setError('Could not load currencies'))
  }, [])

  useEffect(() => {
    let ignore = false
    const pair = `${from}-${to}`

    fetch(`https://api.frankfurter.dev/v2/rate/${from}/${to}`)
      .then((res) => {
        if (!res.ok) throw new Error('Request failed')
        return res.json()
      })
      .then((data) => {
        if (!ignore) setResult({ pair, rate: data.rate, date: data.date })
      })
      .catch(() => {
        if (!ignore) setResult({ pair, failed: true })
      })

    return () => {
      ignore = true
    }
  }, [from, to])

  const changeAmount = (e) => {
    const value = e.target.value.replace(/,/g, '')
    if (/^\d*\.?\d*$/.test(value)) setAmount(value)
  }

  const swap = () => {
    setFrom(to)
    setTo(from)
    setSwapDeg((deg) => deg + 180)
  }

  const current = result?.pair === `${from}-${to}` ? result : null
  const number = Number(amount)
  const hasAmount = amount !== '' && amount !== '.'

  return (
    <div className="page">
      <header className="site-banner">
        <div className="brand">
          <div className="brand-logo" aria-hidden="true">
            <svg viewBox="0 0 32 32" fill="none">
              <rect width="32" height="32" rx="9" fill="#2563eb" />
              <path
                d="M9.5 10L16 22.5L22.5 10"
                stroke="#ffffff"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M12 15.5H20"
                stroke="#93c5fd"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div>
            <span className="brand-name">VCash</span>
            <span className="brand-tag">Currency Converter</span>
          </div>
        </div>
        <span className="banner-badge">Reference Exchange Rates</span>
      </header>

      <main className="card">
        <section className="converter-pane">
          <header className="card-header">
            <div>
              <h1>Convert Currency</h1>
              <p className="subtitle">Select currencies and enter an amount</p>
            </div>
            <span className="pair-pill">
              {from} → {to}
            </span>
          </header>

          {error && <p className="error">{error}</p>}

          <div className="row">
            <CurrencyPicker label="From" value={from} currencies={currencies} onChange={setFrom} />

            <button
              type="button"
              className="swap"
              onClick={swap}
              aria-label="Swap currencies"
              style={{ transform: `rotate(${swapDeg}deg)` }}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4"
                />
              </svg>
            </button>

            <CurrencyPicker label="To" value={to} currencies={currencies} onChange={setTo} />
          </div>

          <label className="amount-section">
            <span className="field-label">Amount in {from}</span>
            <div className="amount-input-wrap">
              <span className="amount-currency">{from}</span>
              <input
                inputMode="decimal"
                value={amount}
                onChange={changeAmount}
                placeholder={`Enter amount in ${from} (e.g. 100)`}
              />
            </div>
          </label>

          <section className="result" aria-live="polite">
            {!current && <div className="loading-shimmer">Fetching latest rate...</div>}
            {current?.failed && <p className="error-inline">Rate not available for this pair.</p>}
            {current && !current.failed && (
              <>
                {hasAmount ? (
                  <h2>
                    <span className="muted-amount">
                      {formatNumber(number)} {from} =
                    </span>{' '}
                    <span className="converted-value">
                      {formatNumber(number * current.rate)} {to}
                    </span>
                  </h2>
                ) : (
                  <h2 className="placeholder-heading">Enter an amount above to convert</h2>
                )}
                <div className="rate-meta">
                  {(!hasAmount || number !== 1) && (
                    <span>
                      1 {from} = {current.rate} {to}
                    </span>
                  )}
                  <span className="date-badge">Updated {current.date}</span>
                </div>
              </>
            )}
          </section>
        </section>

        <section className="chart-pane">
          <RateChart
            from={from}
            to={to}
            amount={Number(amount) || 0}
            formatNumber={formatNumber}
          />
        </section>
      </main>

      <footer className="site-footer">
        <span>© {new Date().getFullYear()} Vishnu Vijay</span>
        <span>Data via Frankfurter API</span>
      </footer>
    </div>
  )
}

export default App