import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { userAPI } from '../services/api';
import toast from 'react-hot-toast';
import '../components/Profile/Profile.css';

const activityLevels = [
  { value: 'sedentary', label: 'Sedentary' },
  { value: 'light', label: 'Light (1-3 days/week)' },
  { value: 'moderate', label: 'Moderate (3-5 days/week)' },
  { value: 'active', label: 'Active (6-7 days/week)' },
  { value: 'very_active', label: 'Very Active' },
];

const goals = [
  { value: 'lose', label: 'Lose Weight' },
  { value: 'maintain', label: 'Maintain Weight' },
  { value: 'gain', label: 'Gain Muscle' },
];

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    age: user?.age || '',
    weight: user?.weight || '',
    height: user?.height || '',
    gender: user?.gender || 'male',
    activityLevel: user?.activityLevel || 'moderate',
    goal: user?.goal || 'maintain',
    dailyCalorieGoal: user?.dailyCalorieGoal || '',
  });
  const [loading, setLoading] = useState(false);

  const upd = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSave = async () => {
    setLoading(true);
    try {
      await userAPI.updateProfile(user.id, {
        ...form,
        age: form.age ? Number(form.age) : null,
        weight: form.weight ? Number(form.weight) : null,
        height: form.height ? Number(form.height) : null,
        dailyCalorieGoal: form.dailyCalorieGoal ? Number(form.dailyCalorieGoal) : null,
      });
      await refreshUser();
      toast.success('Profile updated successfully!');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : 'U';

  const bmi = user?.weight && user?.height
    ? (user.weight / ((user.height / 100) ** 2)).toFixed(1)
    : null;

  return (
    <div className="profile-page">
      <div className="profile-card">
        <div className="profile-avatar-large">{initials}</div>
        <div className="profile-name-large">{user?.name}</div>
        <div className="profile-email">{user?.email}</div>

        <div style={{ padding: '8px 12px', background: 'var(--brand-50)', borderRadius: 'var(--radius-md)', fontSize: 13, fontWeight: 600, color: 'var(--brand-500)', display: 'inline-block' }}>
          {user?.goal ? goals.find(g => g.value === user.goal)?.label || user.goal : 'No goal set'}
        </div>

        <div className="profile-quick-stats">
          <div className="profile-qs">
            <div className="profile-qs-val">{user?.weight || '--'}</div>
            <div className="profile-qs-label">Weight (kg)</div>
          </div>
          <div className="profile-qs">
            <div className="profile-qs-val">{user?.height || '--'}</div>
            <div className="profile-qs-label">Height (cm)</div>
          </div>
          <div className="profile-qs">
            <div className="profile-qs-val">{user?.age || '--'}</div>
            <div className="profile-qs-label">Age</div>
          </div>
          <div className="profile-qs">
            <div className="profile-qs-val">{bmi || '--'}</div>
            <div className="profile-qs-label">BMI</div>
          </div>
        </div>

        <div className="calorie-info-card">
          <div className="calorie-info-label">Daily Calorie Goal</div>
          <div className="calorie-info-val">{user?.dailyCalorieGoal || '–'}</div>
          <div className="calorie-info-sub">kcal per day</div>
        </div>
      </div>

      <div className="profile-edit-form">
        <div className="form-section-title">Personal Information</div>
        <div className="profile-form-grid">
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input className="form-input" value={form.name} onChange={e => upd('name', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Gender</label>
            <select className="form-select" value={form.gender} onChange={e => upd('gender', e.target.value)}>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Age</label>
            <input className="form-input" type="number" value={form.age} onChange={e => upd('age', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Weight (kg)</label>
            <input className="form-input" type="number" step="0.1" value={form.weight} onChange={e => upd('weight', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Height (cm)</label>
            <input className="form-input" type="number" value={form.height} onChange={e => upd('height', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Daily Calorie Goal (kcal)</label>
            <input className="form-input" type="number" value={form.dailyCalorieGoal} onChange={e => upd('dailyCalorieGoal', e.target.value)} />
          </div>
        </div>

        <div className="form-section-title" style={{ marginTop: 8 }}>Fitness Goals</div>
        <div className="profile-form-grid">
          <div className="form-group">
            <label className="form-label">Activity Level</label>
            <select className="form-select" value={form.activityLevel} onChange={e => upd('activityLevel', e.target.value)}>
              {activityLevels.map(a => <option key={a.value} value={a.value}>{a.label}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Goal</label>
            <select className="form-select" value={form.goal} onChange={e => upd('goal', e.target.value)}>
              {goals.map(g => <option key={g.value} value={g.value}>{g.label}</option>)}
            </select>
          </div>
        </div>

        <div style={{ marginTop: 8 }}>
          <button className="save-btn" onClick={handleSave} disabled={loading}>
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </div>

        <div style={{ marginTop: 28, padding: '16px 20px', background: 'var(--surface-2)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>Account Information</div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            Email: <strong style={{ color: 'var(--text-primary)' }}>{user?.email}</strong>
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-light)', marginTop: 4 }}>
            Member since {user?.createdAt ? new Date(user.createdAt).getFullYear() : '2024'}
          </div>
        </div>
      </div>
    </div>
  );
}
