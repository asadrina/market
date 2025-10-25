import React, { useState, useEffect } from 'react'
import './Metal.css'

export default function Metal() {
    const [data, setData] = useState(null);
    const [silver, setSilver] = useState(null);
    const [platinum, setPlatinum] = useState(null);
    const [paladium, setPaladium] = useState(null);
    const [error, setError] = useState(null);
    const current = new Date();
    const date = `${current.getDate()}/${current.getMonth()+1}/${current.getFullYear()} ${current.getHours()}:${current.getMinutes()}:${current.getSeconds()}`;

    const formatNumber = (value, decimals = 0) => {
      if (value === null || value === undefined || Number.isNaN(Number(value))) return '-';
      const num = Number(value);
      const factor = Math.pow(10, decimals);
      const rounded = Math.round(num * factor) / factor;
      return new Intl.NumberFormat('en-IN', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
      }).format(rounded);
    };

    useEffect(() => {
      const base = 'https://www.goldapi.io/api';
      const apiKey = process.env.REACT_APP_GOLDAPI_KEY || 'goldapi-ec83smh6g9yig-io';
      const options = {
        method: 'GET',
        headers: {
          'x-access-token': apiKey,
          'Content-Type': 'application/json'
        }
      };

      // mapping: code appended before /INR -> setter
      const mapping = [
        { code: 'XAU', setter: setData },
        { code: 'XAG', setter: setSilver },
        { code: 'XPT', setter: setPlatinum },
        { code: 'XPD', setter: setPaladium }
      ];

      Promise.allSettled(
        mapping.map(m =>
          fetch(`${base}/${m.code}/INR`, options)
            .then(res => {
              if (!res.ok) throw new Error(`${m.code} ${res.status} ${res.statusText}`);
              return res.json();
            })
        )
      ).then(results => {
        let firstError = null;
        results.forEach((r, i) => {
          if (r.status === 'fulfilled') {
            mapping[i].setter(r.value);
          } else {
            // capture first error to show in UI
            if (!firstError) firstError = new Error(`${mapping[i].code} fetch failed: ${r.reason?.message || r.reason}`);
          }
        });
        if (firstError) setError(firstError);
      }).catch(err => setError(err));
    }, []);

  if (error) return <div>Error: {error.message}</div>;
  if (!data) return <div>Loading...</div>;

  return (
    <div className="container">
    <header>
      <div>
        <h1>Metal Price — Gold / Silver / Platinum</h1>
        {/* <p>Enter base prices (per gram) below. Karat gold prices auto-calc from 24K base.</p> */}
      </div>
      <div className="actions">
        <button id="downloadCsv">Download CSV</button>
        <button id="printBtn">Print</button>
      </div>
    </header>

    <div className="grid">
      {/* <div className="card">
        <h3>Base Prices (per gram)</h3>
        <div className="inputs" style={{ marginTop: 12 }}>
          <div className="field">
            <label htmlFor="gold24">Gold 24K (₹/g)</label>
            <input id="gold24" type="number" step="0.01" value="6500" />
          </div>
          <div className="field">
            <label htmlFor="silver">Silver (₹/g)</label>
            <input id="silver" type="number" step="0.01" value="78" />
          </div>
          <div className="field">
            <label htmlFor="platinum">Platinum (₹/g)</label>
            <input id="platinum" type="number" step="0.01" value="2200" />
          </div>
          <div className="field">
            <label htmlFor="palladium">Palladium (₹/g)</label>
            <input id="palladium" type="number" step="0.01" value="4800" />
          </div>
          <div className="field">
            <label htmlFor="making">Making charges (₹/g) — optional</label>
            <input id="making" type="number" step="0.01" value="0" />
          </div>
          <div className="field">
            <label htmlFor="gst">GST %</label>
            <input id="gst" type="number" step="0.01" value="3" />
          </div>
        </div>
        <p style={{ marginTop: 12, color: 'var(--muted)', fontSize: 13 }}>Tip: change the 24K price and other metal prices to match live market data, then copy or download the table.</p>
      </div> */}

      <div className='card'>
        <h3>Prices for Silver</h3>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div className="k-tags" aria-hidden>
            <span className="tag">24K</span>
            <span className="tag">22K</span>
            <span className="tag">18K</span>
            <span className="tag">14K</span>
            <span className="tag">10K</span>
          </div>
          <div style={{ textAlign: 'right', color: 'var(--muted)', fontSize: 13 }}>Prices shown per gram (incl. GST & making)</div>
        </div>

        <div className="table-wrap">
          <table id="pricesTable">
            <thead>
              <tr>
                <th>Metal / Karat</th>
                <th>Price (₹/g)</th>
                <th>Price (₹/10g)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
              <td>Silver 24K <br/><small></small></td>
              <td className="price">₹ {formatNumber(silver.price_gram_24k, 0)}</td>
              <td className="price">₹ {formatNumber(silver.price_gram_24k * 10, 0)}</td>
              </tr>
              <tr>
              <td>Silver 22K <br/><small></small></td>
              <td className="price">₹ {formatNumber(silver.price_gram_22k, 0)}</td>
              <td className="price">₹ {formatNumber(silver.price_gram_22k * 10, 0)}</td>
              </tr>
              <tr>
              <td>Silver 18K <br/><small></small></td>
              <td className="price">₹ {formatNumber(silver.price_gram_18k, 0)}</td>
              <td className="price">₹ {formatNumber(silver.price_gram_18k * 10, 0) }</td>
              </tr>
              <tr>
              <td>Silver 14K <br/><small></small></td>
              <td className="price">₹ {formatNumber(silver.price_gram_14k, 0)}</td>
              <td className="price">₹ {formatNumber(silver.price_gram_14k * 10, 0)}</td>
              </tr>
              <tr>
              <td>Silver 10K <br/><small></small></td>
              <td className="price">₹ {formatNumber(silver.price_gram_10k, 0)}</td>
              <td className="price">₹ {formatNumber(silver.price_gram_10k * 10, 0)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <h3>Prices for Gold</h3>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div className="k-tags" aria-hidden>
            <span className="tag">24K</span>
            <span className="tag">22K</span>
            <span className="tag">18K</span>
            <span className="tag">14K</span>
            <span className="tag">10K</span>
          </div>
          <div style={{ textAlign: 'right', color: 'var(--muted)', fontSize: 13 }}>Prices shown per gram (incl. GST & making)</div>
        </div>

        <div className="table-wrap">
          <table id="pricesTable">
            <thead>
              <tr>
                <th>Metal / Karat</th>
                <th>Price (₹/g)</th>
                <th>Price (₹/10g)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
              <td>Gold 24K <br/><small></small></td>
              <td className="price">₹ {formatNumber(data.price_gram_24k, 0)}</td>
              <td className="price">₹ {formatNumber(data.price_gram_24k * 10, 0)}</td>
              </tr>
              <tr>
              <td>Gold 22K <br/><small></small></td>
              <td className="price">₹ {formatNumber(data.price_gram_22k, 0)}</td>
              <td className="price">₹ {formatNumber(data.price_gram_22k * 10, 0)}</td>
              </tr>
              <tr>
              <td>Gold 18K <br/><small></small></td>
              <td className="price">₹ {formatNumber(data.price_gram_18k, 0)}</td>
              <td className="price">₹ {formatNumber(data.price_gram_18k * 10, 0) }</td>
              </tr>
              <tr>
              <td>Gold 14K <br/><small></small></td>
              <td className="price">₹ {formatNumber(data.price_gram_14k, 0)}</td>
              <td className="price">₹ {formatNumber(data.price_gram_14k * 10, 0)}</td>
              </tr>
              <tr>
              <td>Gold 10K <br/><small></small></td>
              <td className="price">₹ {formatNumber(data.price_gram_10k, 0)}</td>
              <td className="price">₹ {formatNumber(data.price_gram_10k * 10, 0)}</td>
              </tr>
            </tbody>
          </table>
        </div>

      </div>

      <div className='card'>
        <h3>Prices for Platinum</h3>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div className="k-tags" aria-hidden>
            <span className="tag">24K</span>
            <span className="tag">22K</span>
            <span className="tag">18K</span>
            <span className="tag">14K</span>
            <span className="tag">10K</span>
          </div>
          <div style={{ textAlign: 'right', color: 'var(--muted)', fontSize: 13 }}>Prices shown per gram (incl. GST & making)</div>
        </div>

        <div className="table-wrap">
          <table id="pricesTable">
            <thead>
              <tr>
                <th>Metal / Karat</th>
                <th>Price (₹/g)</th>
                <th>Price (₹/10g)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
              <td>Platinum 24K <br/><small></small></td>
              <td className="price">₹ {formatNumber(platinum.price_gram_24k, 0)}</td>
              <td className="price">₹ {formatNumber(platinum.price_gram_24k * 10, 0)}</td>
              </tr>
              <tr>
              <td>Platinum 22K <br/><small></small></td>
              <td className="price">₹ {formatNumber(platinum.price_gram_22k, 0)}</td>
              <td className="price">₹ {formatNumber(platinum.price_gram_22k * 10, 0)}</td>
              </tr>
              <tr>
              <td>Platinum 18K <br/><small></small></td>
              <td className="price">₹ {formatNumber(platinum.price_gram_18k, 0)}</td>
              <td className="price">₹ {formatNumber(platinum.price_gram_18k * 10, 0) }</td>
              </tr>
              <tr>
              <td>Platinum 14K <br/><small></small></td>
              <td className="price">₹ {formatNumber(platinum.price_gram_14k, 0)}</td>
              <td className="price">₹ {formatNumber(platinum.price_gram_14k * 10, 0)}</td>
              </tr>
              <tr>
              <td>Platinum 10K <br/><small></small></td>
              <td className="price">₹ {formatNumber(platinum.price_gram_10k, 0)}</td>
              <td className="price">₹ {formatNumber(platinum.price_gram_10k * 10, 0)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className='card'>
        <h3>Prices for Palladium</h3>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div className="k-tags" aria-hidden>
            <span className="tag">24K</span>
            <span className="tag">22K</span>
            <span className="tag">18K</span>
            <span className="tag">14K</span>
            <span className="tag">10K</span>
          </div>
          <div style={{ textAlign: 'right', color: 'var(--muted)', fontSize: 13 }}>Prices shown per gram (incl. GST & making)</div>
        </div>

        <div className="table-wrap">
          <table id="pricesTable">
            <thead>
              <tr>
                <th>Metal / Karat</th>
                <th>Price (₹/g)</th>
                <th>Price (₹/10g)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
              <td>Palladium 24K <br/><small></small></td>
              <td className="price">₹ {formatNumber(paladium.price_gram_24k, 0)}</td>
              <td className="price">₹ {formatNumber(paladium.price_gram_24k * 10, 0)}</td>
              </tr>
              <tr>
              <td>Palladium 22K <br/><small></small></td>
              <td className="price">₹ {formatNumber(paladium.price_gram_22k, 0)}</td>
              <td className="price">₹ {formatNumber(paladium.price_gram_22k * 10, 0)}</td>
              </tr>
              <tr>
              <td>Palladium 18K <br/><small></small></td>
              <td className="price">₹ {formatNumber(paladium.price_gram_18k, 0)}</td>
              <td className="price">₹ {formatNumber(paladium.price_gram_18k * 10, 0) }</td>
              </tr>
              <tr>
              <td>Palladium 14K <br/><small></small></td>
              <td className="price">₹ {formatNumber(paladium.price_gram_14k, 0)}</td>
              <td className="price">₹ {formatNumber(paladium.price_gram_14k * 10, 0)}</td>
              </tr>
              <tr>
              <td>Palladium 10K <br/><small></small></td>
              <td className="price">₹ {formatNumber(paladium.price_gram_10k, 0)}</td>
              <td className="price">₹ {formatNumber(paladium.price_gram_10k * 10, 0)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* <div className="card" style={{ gridColumn: '1 / -1' }}>
        <h3>Notes & Quick Calculation</h3>
        <ul style={{ color: 'var(--muted)', lineHeight: 1.6 }}>
          <li>Gold karat price = 24K price × (karat / 24).</li>
          <li>GST and making charges are applied on top of the metal value.</li>
          <li>All values are per gram. Use the 10g column for quick reference.</li>
        </ul>
      </div> */}
    </div>

    <footer>
      Last updated: <span id="updatedAt">{date}</span>
    </footer>
  </div>
  )
}
