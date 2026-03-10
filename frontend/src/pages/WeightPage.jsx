import { useState, useEffect } from 'react';
import { healthAPI } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine
} from 'recharts';
import { format } from 'date-fns';
import { Scale } from 'lucide-react';
import toast from 'react-hot-toast';
import '../components/WeightTracker/WeightTracker.css';

function calcBMI(weight, height) {
  if (!weight || !height) return null;
  return (weight / ((height / 100) ** 2)).toFixed(1);
}

function bmiCategory(bmi) {
  if (bmi < 18.5) return { label: 'Underweight', cls: 'bmi-underweight' };
  if (bmi < 25) return { label: 'Normal weight', cls: 'bmi-normal' };
  if (bmi < 30) return { label: 'Overweight', cls: 'bmi-overweight' };
  return { label: 'Obese', cls: 'bmi-obese' };
}

export default function WeightPage() {
  const { user } = useAuth();
  const [history, setHistory] = useState([]);
  const [weight, setWeight] = useState('');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);

  const load = () => healthAPI.getWeightHistory().then(r => setHistory(r.data));
  useEffect(() => { load(); }, []);

  const handleLog = async () => {
    if (!weight || isNaN(weight)) return toast.error('Enter a valid weight');
    setLoading(true);
    try {
      await healthAPI.logWeight({ weight: Number(weight), note });
      toast.success('Weight logged!');
      setWeight('');
      setNote('');
      load();
    } catch {
      toast.error('Failed to log weight');
    } finally {
      setLoading(false);
    }
  };

  const sorted = [...history].sort((a, b) => new Date(a.logDate) - new Date(b.logDate));
  const chartData = sorted.slice(-30).map(h => ({
    date: format(new Date(h.logDate), 'MMM d'),
    weight: h.weight,
  }));

  const latest = history[0];
  const prev = history[1];
  const change = latest && prev ? (latest.weight - prev.weight).toFixed(1) : null;
  const startWeight = sorted[0]?.weight;
  const totalChange = latest && startWeight ? (latest.weight - startWeight).toFixed(1) : null;

  const bmi = calcBMI(latest?.weight, user?.height);
  const bmiInfo = bmi ? bmiCategory(Number(bmi)) : null;

  const minW = Math.min(...sorted.map(d => d.weight)) - 2;
  const maxW = Math.max(...sorted.map(d => d.weight)) + 2;

  return (
    <div className="weight-page">
      <div className="weight-main">
        <div className="weight-stats-row">
          <div className="weight-stat">
            <div className="weight-stat-label">Current Weight</div>
            <div className="weight-stat-val">{latest?.weight || '--'}<span className="weight-stat-unit">kg</span></div>
            {change !== null && (
              <div className={`weight-stat-change ${Number(change) <= 0 ? 'change-neg' : 'change-pos'}`}>
                {Number(change) <= 0 ? '↓' : '↑'} {Math.abs(change)}kg since last log
              </div>
            )}
          </div>

          <div className="weight-stat">
            <div className="weight-stat-label">Starting Weight</div>
            <div className="weight-stat-val">{startWeight || '--'}<span className="weight-stat-unit">kg</span></div>
            {totalChange !== null && (
              <div className={`weight-stat-change ${Number(totalChange) <= 0 ? 'change-neg' : 'change-pos'}`}>
                Total: {Number(totalChange) <= 0 ? '-' : '+'}{Math.abs(totalChange)}kg
              </div>
            )}
          </div>

          <div className="weight-stat">
            <div className="weight-stat-label">BMI</div>
            <div className="weight-stat-val" style={{ color: bmiInfo ? undefined : 'var(--text-muted)' }}>
              {bmi || '--'}
            </div>
            {bmiInfo && <div className={`weight-stat-change ${bmiInfo.cls}`}>{bmiInfo.label}</div>}
          </div>
        </div>

        <div className="weight-chart-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700 }}>Weight Progress</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>Last 30 entries</div>
            </div>
          </div>
          {chartData.length > 1 ? (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-light)" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                <YAxis domain={[minW, maxW]} tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ borderRadius: 10, border: '1px solid var(--border-light)', fontSize: 13 }}
                  formatter={(v) => [`${v} kg`, 'Weight']}
                />
                {user?.weight && (
                  <ReferenceLine y={user.weight} stroke="var(--accent-warm)" strokeDasharray="4 4"
                    label={{ value: 'Target', fontSize: 11, fill: 'var(--accent-warm)' }} />
                )}
                <Line type="monotone" dataKey="weight" stroke="var(--brand-400)" strokeWidth={2.5}
                  dot={{ fill: 'var(--brand-400)', r: 3 }} activeDot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-state" style={{ padding: '40px 0' }}>
              <Scale size={32} style={{ opacity: 0.2 }} />
              <p>Log at least 2 entries to see your chart</p>
            </div>
          )}
        </div>

        <div className="weight-history-card">
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-light)', background: 'var(--surface-2)' }}>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: 15, fontWeight: 700 }}>History</span>
          </div>
          {history.slice(0, 15).map((h, i) => (
            <div className="weight-history-item" key={i}>
              <div>
                <div className="weight-history-date">{format(new Date(h.logDate), 'EEEE, MMM d yyyy')}</div>
                {h.note && <div className="weight-history-note">{h.note}</div>}
              </div>
              <div className="weight-history-val">{h.weight} kg</div>
            </div>
          ))}
          {history.length === 0 && (
            <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 14 }}>
              No weight entries yet
            </div>
          )}
        </div>
      </div>

      <div className="weight-log-panel">
        <div className="panel-title">Log Weight</div>

        <div className="form-group" style={{ marginBottom: 14 }}>
          <label className="form-label">Weight (kg)</label>
          <input className="form-input" type="number" placeholder="e.g. 72.5" value={weight}
            onChange={e => setWeight(e.target.value)} min={20} max={300} step={0.1} />
        </div>

        <div className="form-group" style={{ marginBottom: 16 }}>
          <label className="form-label">Note (optional)</label>
          <input className="form-input" type="text" placeholder="After workout, morning..." value={note}
            onChange={e => setNote(e.target.value)} />
        </div>

        <button className="log-weight-btn" onClick={handleLog} disabled={loading}>
          {loading ? 'Saving...' : 'Log Weight'}
        </button>

        {bmi && bmiInfo && (
          <div className="bmi-display">
            <div className="bmi-label">Your BMI</div>
            <div className={`bmi-value ${bmiInfo.cls}`}>{bmi}</div>
            <div className={`bmi-cat ${bmiInfo.cls}`}>{bmiInfo.label}</div>
            <div style={{ marginTop: 8, fontSize: 11, color: 'var(--text-muted)' }}>
              Based on {latest?.weight}kg / {user?.height}cm
            </div>
          </div>
        )}

        <div style={{ marginTop: 24 }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 14, fontWeight: 700, marginBottom: 12 }}>Tips</div>
          {[
            'Weigh yourself at the same time daily',
            'Morning, before eating, gives best consistency',
            'Weight fluctuates ±2kg day-to-day — focus on trends',
          ].map(t => (
            <div key={t} style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--brand-400)', marginTop: 6, flexShrink: 0 }} />
              <span style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5 }}>{t}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
