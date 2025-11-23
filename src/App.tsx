import {useEffect, useState, type FormEvent, JSX} from 'react';
import './App.css';

const API_URL = 'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json';

type Rates = Record<string, number>;

export default function App(): JSX.Element {
  const [rates, setRates] = useState<Rates>({});
  const [date, setDate] = useState<string>('');
  const [amount, setAmount] = useState<string>('1');
  const [target, setTarget] = useState<string>('');
  const [result, setResult] = useState<number | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [err, setErr] = useState<string>('');

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setErr('');
      try {
        const res = await fetch(API_URL);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        // find the key that contains rates (not 'date')
        const ratesKey = Object.keys(data).find(k => k !== 'date') as string | undefined;
        const fetchedRates: Rates = (ratesKey && (data as any)[ratesKey]) || {};
        if (!cancelled) {
          setRates(fetchedRates);
          setDate((data && data.date) || '');
          const first = Object.keys(fetchedRates)[0];
          setTarget(first || '');
        }
      } catch (e) {
        if (!cancelled) setErr('Failed to load rates. Check network.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  function handleConvert(e: FormEvent) {
    e.preventDefault();
    setErr('');
    setResult(null);

    if (!target) {
      setErr('Please select a currency.');
      return;
    }

    const amt = parseFloat(amount);
    if (Number.isNaN(amt) || amt < 0) {
      setErr('Enter a valid non-negative amount.');
      return;
    }

    const rate = rates[target];
    if (rate == null) {
      setErr('Selected rate not available.');
      return;
    }

    setResult(amt * rate);
  }

  const options = Object.keys(rates).sort();

  return (
    <div style={{ maxWidth: 420, margin: '2rem auto', fontFamily: 'Segoe UI, Roboto, Arial' }}>
      <h2>USD → Currency Converter</h2>

      {loading ? (
        <p>Loading rates...</p>
      ) : err ? (
        <p style={{ color: 'red' }}>{err}</p>
      ) : (
        <form onSubmit={handleConvert} style={{ display: 'grid', gap: 12 }}>
          <label>
            Amount (USD)
            <input
              type="number"
              step="any"
              min="0"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              style={{ width: '100%', padding: 8, boxSizing: 'border-box' }}
            />
          </label>

          <label>
            Target currency
            <select value={target} onChange={e => setTarget(e.target.value)} style={{ width: '100%', padding: 8 }}>
              <option value="">-- choose --</option>
              {options.map(code => (
                <option key={code} value={code}>
                  {code.toUpperCase()}
                </option>
              ))}
            </select>
          </label>

          <div style={{ display: 'flex', gap: 8 }}>
            <button type="submit" style={{ padding: '8px 12px' }}>Convert</button>
            <button
              type="button"
              onClick={() => {
                setAmount('1'); setResult(null); setErr('');
              }}
              style={{ padding: '8px 12px' }}
            >
              Reset
            </button>
          </div>

          {result != null && (
            <div>
              <strong>Result:</strong>
              <div style={{ marginTop: 8 }}>
                {Number(amount)} USD = {Number(result).toLocaleString(undefined, { maximumFractionDigits: 6 })} {target.toUpperCase()}
              </div>
            </div>
          )}

          {date && (
            <div style={{ marginTop: 8, fontSize: 12, color: '#555' }}>
              Rates date: {date}
            </div>
          )}
        </form>
      )}
    </div>
  );
}

// Added: bookkeeping comment — no runtime or type changes. Prepare to commit & push to GitHub.
