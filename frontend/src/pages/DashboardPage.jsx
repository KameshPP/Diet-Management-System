import { useState, useEffect } from 'react';
import { mealAPI, healthAPI } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts';
import { Flame, Droplets, Scale, TrendingUp, Utensils } from 'lucide-react';
import { format } from 'date-fns';
import '../components/Dashboard/Dashboard.css';

const mealColors = {
  breakfast: 'dot-breakfast',
  lunch: 'dot-lunch',
  dinner: 'dot-dinner',
  snack: 'dot-snack',
};

function MacroRing({ value, max, color, label, unit }) {
  const pct = Math.min(value / (max || 1), 1);
  const r = 28, circ = 2 * Math.PI * r;
  return (
    <div className="macro-item">
      <div className="macro-ring">
        <svg width="72" height="72" viewBox="0 0 72 72">
          <circle cx="36" cy="36" r={r} fill="none" stroke="var(--surface-3)" strokeWidth="5" />
          <circle cx="36" cy="36" r={r} fill="none" stroke={color} strokeWidth="5"
            strokeDasharray={circ} strokeDashoffset={circ * (1 - pct)}
            strokeLinecap="round" style={{ transition: 'stroke-dashoffset 1s cubic-bezier(.4,0,.2,1)' }} />
        </svg>
        <div className="macro-ring-label" style={{ color }}>{Math.round(value)}</div>
      </div>
      <div className="macro-name">{label}</div>
      <div className="macro-value">{unit}</div>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [weekly, setWeekly] = useState([]);
  const [water, setWater] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      mealAPI.getToday().then(r => setStats(r.data)),
      mealAPI.getWeekly().then(r => setWeekly(r.data)),
      healthAPI.getWaterToday().then(r => setWater(r.data)),
    ]).finally(() => setLoading(false));
  }, []);

  const calories = stats?.totalCalories || 0;
  const goal = user?.dailyCalorieGoal || 2000;
  const calPct = Math.min((calories / goal) * 100, 100);
  const remaining = Math.max(goal - calories, 0);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const latestWeight = null;

  const chartData = weekly.map(d => ({
    day: format(new Date(d.date), 'EEE'),
    calories: d.calories,
  }));

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 300 }}>
        <div className="spinner" style={{ width: 36, height: 36 }}></div>
      </div>
    );
  }

  return (
    <div className="dashboard-grid">
      <div className="greeting-bar">
        <div className="greeting-text">
          <h2>{greeting}, {user?.name?.split(' ')[0]} 👋</h2>
          <p>Here's your nutrition summary for {format(new Date(), 'EEEE, MMMM do')}</p>
        </div>
        <div className="greeting-calorie-pill">
          Goal: <strong>{goal} kcal</strong>
        </div>
      </div>

      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-card-header">
            <div>
              <div className="stat-card-label">Calories Today</div>
              <div className="stat-card-value">
                {Math.round(calories)}
                <span className="stat-card-unit">kcal</span>
              </div>
            </div>
            <div className="stat-card-icon icon-green"><Flame size={20} /></div>
          </div>
          <div className="stat-card-sub">{Math.round(remaining)} kcal remaining</div>
          <div className="stat-card-progress">
            <div className={`stat-progress-fill ${calPct >= 100 ? 'progress-over' : ''}`}
              style={{ width: `${calPct}%` }} />
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <div>
              <div className="stat-card-label">Protein</div>
              <div className="stat-card-value">
                {Math.round(stats?.totalProtein || 0)}
                <span className="stat-card-unit">g</span>
              </div>
            </div>
            <div className="stat-card-icon icon-blue"><TrendingUp size={20} /></div>
          </div>
          <div className="stat-card-sub">Goal: ~{Math.round(goal * 0.075)}g</div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <div>
              <div className="stat-card-label">Water Intake</div>
              <div className="stat-card-value">
                {water?.totalAmount || 0}
                <span className="stat-card-unit">ml</span>
              </div>
            </div>
            <div className="stat-card-icon icon-blue"><Droplets size={20} /></div>
          </div>
          <div className="stat-card-sub">Target: 2500 ml/day</div>
          <div className="stat-card-progress">
            <div className="stat-progress-fill"
              style={{ width: `${Math.min(((water?.totalAmount || 0) / 2500) * 100, 100)}%`, background: 'linear-gradient(90deg, #3b82f6, #60a5fa)' }} />
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <div>
              <div className="stat-card-label">Meals Logged</div>
              <div className="stat-card-value">
                {stats?.logs?.length || 0}
              </div>
            </div>
            <div className="stat-card-icon icon-orange"><Utensils size={20} /></div>
          </div>
          <div className="stat-card-sub">
            {stats?.byMealType ? Object.keys(stats.byMealType).join(', ') || 'No meals yet' : 'No meals yet'}
          </div>
        </div>
      </div>

      <div className="dashboard-bottom">
        <div className="chart-card">
          <div className="chart-card-header">
            <div>
              <div className="chart-card-title">Weekly Calories</div>
              <div className="chart-card-sub">Last 7 days overview</div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="calGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22a078" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#22a078" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-light)" />
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ borderRadius: 10, border: '1px solid var(--border-light)', boxShadow: 'var(--shadow-md)', fontSize: 13 }}
                formatter={(v) => [`${v} kcal`, 'Calories']}
              />
              <Area type="monotone" dataKey="calories" stroke="#22a078" strokeWidth={2.5}
                fill="url(#calGrad)" dot={{ fill: '#22a078', r: 3 }} activeDot={{ r: 5 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <div className="chart-card-header">
            <div>
              <div className="chart-card-title">Today's Macros</div>
              <div className="chart-card-sub">Protein · Carbs · Fat</div>
            </div>
          </div>
          <div className="macro-rings">
            <MacroRing value={stats?.totalProtein || 0} max={Math.round(goal * 0.075)}
              color="#3b82f6" label="Protein" unit={`/ ${Math.round(goal * 0.075)}g`} />
            <MacroRing value={stats?.totalCarbs || 0} max={Math.round(goal * 0.125)}
              color="#f7c355" label="Carbs" unit={`/ ${Math.round(goal * 0.125)}g`} />
            <MacroRing value={stats?.totalFat || 0} max={Math.round(goal * 0.033)}
              color="#f4845f" label="Fat" unit={`/ ${Math.round(goal * 0.033)}g`} />
          </div>

          <div style={{ marginTop: 16 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>
              Today's Meals
            </div>
            <div className="meals-today">
              {stats?.logs?.length > 0 ? stats.logs.slice(0, 5).map(log => (
                <div className="meal-entry" key={log.id}>
                  <div className={`meal-type-dot ${mealColors[log.mealType] || 'dot-snack'}`} />
                  <div className="meal-entry-name">{log.foodItem?.name}</div>
                  <div className="meal-entry-meta">
                    <div className="meal-entry-cal">{Math.round(log.calories)} kcal</div>
                    <div style={{ fontSize: 11, color: 'var(--text-light)' }}>{log.quantity}g</div>
                  </div>
                </div>
              )) : (
                <div className="empty-state">
                  <Utensils size={32} className="empty-state-icon" />
                  <p>No meals logged today</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
