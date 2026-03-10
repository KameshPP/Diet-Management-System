import { useState, useEffect } from 'react';
import { healthAPI } from '../services/api';
import { Droplets } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import '../components/WaterTracker/WaterTracker.css';

const GOAL = 2500;
const quickAmounts = [150, 250, 350, 500];

export default function WaterPage() {
  const [data, setData] = useState(null);
  const [custom, setCustom] = useState('');
  const [loading, setLoading] = useState(false);

  const fetch = () => healthAPI.getWaterToday().then(r => setData(r.data));
  useEffect(() => { fetch(); }, []);

  const add = async (amount) => {
    setLoading(true);
    try {
      await healthAPI.logWater({ amount });
      toast.success(`+${amount}ml logged!`);
      fetch();
    } catch {
      toast.error('Failed to log water');
    } finally {
      setLoading(false);
    }
  };

  const total = data?.totalAmount || 0;
  const pct = Math.min((total / GOAL) * 100, 100);
  const fillHeight = Math.min(pct, 100);

  return (
    <div className="water-page">
      <div className="water-main">
        <div className="water-visual-card">
          <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
            Today's Hydration
          </div>

          <div className="water-bottle-container">
            <div className="water-bottle-bg">
              <div className="water-fill" style={{ height: `${fillHeight}%` }} />
            </div>
          </div>

          <div className="water-amount-display">{total}<span className="water-amount-unit">ml</span></div>
          <div className="water-goal-text">{Math.round(pct)}% of {GOAL}ml daily goal</div>

          <div className="water-progress-bar">
            <div className="water-progress-fill" style={{ width: `${pct}%` }} />
          </div>

          <div style={{ marginTop: 16, fontSize: 13, color: '#3b82f6', fontWeight: 600 }}>
            {GOAL - total > 0 ? `${GOAL - Math.round(total)}ml remaining` : '🎉 Goal reached!'}
          </div>

          <div className="quick-add-btns">
            {quickAmounts.map(a => (
              <button key={a} className="quick-btn" onClick={() => add(a)} disabled={loading}>
                +{a}ml
              </button>
            ))}
          </div>
        </div>

        <div className="water-log-list">
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-light)', background: 'var(--surface-2)' }}>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: 15, fontWeight: 700 }}>Today's Log</span>
          </div>
          {data?.logs?.length > 0 ? data.logs.map((log, i) => (
            <div className="water-log-item" key={i}>
              <div className="water-log-icon"><Droplets size={16} /></div>
              <div>
                <div className="water-log-amount">{log.amount} ml</div>
                <div className="water-log-time">
                  {log.loggedAt ? format(new Date(log.loggedAt), 'h:mm a') : 'Today'}
                </div>
              </div>
            </div>
          )) : (
            <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 14 }}>
              <Droplets size={32} style={{ opacity: 0.2, margin: '0 auto 8px' }} />
              <p>No water logged today</p>
            </div>
          )}
        </div>
      </div>

      <div className="water-side-panel">
        <div className="panel-title">Custom Amount</div>
        <div className="form-group" style={{ marginBottom: 12 }}>
          <label className="form-label">Amount (ml)</label>
          <input
            className="form-input"
            type="number"
            placeholder="e.g. 400"
            value={custom}
            onChange={e => setCustom(e.target.value)}
            min={50}
            max={2000}
          />
        </div>
        <button
          className="log-btn"
          style={{ width: '100%', padding: 12, background: '#3b82f6', color: 'white', border: 'none', borderRadius: 'var(--radius-md)', fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 14, cursor: 'pointer', boxShadow: '0 4px 14px rgba(59,130,246,0.25)', transition: 'all 0.2s' }}
          onClick={() => { if (custom && Number(custom) > 0) { add(Number(custom)); setCustom(''); } }}
          disabled={loading || !custom}>
          Log Water
        </button>

        <div style={{ marginTop: 28 }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 14, fontWeight: 700, marginBottom: 14 }}>Hydration Tips</div>
          {[
            ['Start your day', 'Drink 250ml right after waking up'],
            ['Before meals', 'Have 200ml before each meal'],
            ['Stay consistent', 'Set hourly reminders to drink'],
            ['Track symptoms', 'Dark urine = drink more water'],
          ].map(([t, d]) => (
            <div key={t} style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#3b82f6', marginTop: 5, flexShrink: 0 }} />
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{t}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{d}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
