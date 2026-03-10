import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Leaf, Mail, Lock, User, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import '../components/Auth/Auth.css';

const activityLevels = [
  { value: 'sedentary', label: 'Sedentary (little exercise)' },
  { value: 'light', label: 'Light (1-3 days/week)' },
  { value: 'moderate', label: 'Moderate (3-5 days/week)' },
  { value: 'active', label: 'Active (6-7 days/week)' },
  { value: 'very_active', label: 'Very Active (hard exercise)' },
];

const goals = [
  { value: 'lose', label: 'Lose Weight' },
  { value: 'maintain', label: 'Maintain Weight' },
  { value: 'gain', label: 'Gain Muscle' },
];

export default function RegisterPage() {
  const [form, setForm] = useState({
    name: '', email: '', password: '', age: '', weight: '', height: '',
    gender: 'male', activityLevel: 'moderate', goal: 'maintain',
  });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const upd = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register({
        ...form,
        age: form.age ? Number(form.age) : null,
        weight: form.weight ? Number(form.weight) : null,
        height: form.height ? Number(form.height) : null,
      });
      toast.success('Account created! Welcome to NutriTrack 🎉');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-panel-left">
        <div className="auth-brand">
          <div className="auth-brand-icon"><Leaf size={22} /></div>
          <span className="auth-brand-name">NutriTrack</span>
        </div>
        <div className="auth-headline">
          <h2>Start your<br /><span>health journey</span><br />today</h2>
          <p>We'll calculate your personalized daily calorie goal based on your body metrics and activity level.</p>
        </div>
        <div className="auth-features">
          {['Personalized calorie targets', 'BMR & TDEE calculation', 'Macro nutrient tracking', 'Progress visualization'].map(f => (
            <div className="auth-feature" key={f}>
              <div className="auth-feature-dot"><CheckCircle size={16} /></div>
              <span className="auth-feature-text">{f}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="auth-panel-right">
        <div className="auth-form-container" style={{ maxWidth: 460 }}>
          <div className="auth-form-header">
            <h3>Create account</h3>
            <p>Fill in your details to get started</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="auth-form-row">
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <div className="input-wrapper">
                  <User size={16} className="input-icon" />
                  <input className="form-input input-with-icon" placeholder="John Doe" value={form.name}
                    onChange={e => upd('name', e.target.value)} required />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <div className="input-wrapper">
                  <Mail size={16} className="input-icon" />
                  <input className="form-input input-with-icon" type="email" placeholder="you@mail.com" value={form.email}
                    onChange={e => upd('email', e.target.value)} required />
                </div>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div className="input-wrapper">
                <Lock size={16} className="input-icon" />
                <input className="form-input input-with-icon" type="password" placeholder="Min. 6 characters" value={form.password}
                  onChange={e => upd('password', e.target.value)} required minLength={6} />
              </div>
            </div>

            <div className="auth-form-row">
              <div className="form-group">
                <label className="form-label">Age</label>
                <input className="form-input" type="number" placeholder="25" value={form.age}
                  onChange={e => upd('age', e.target.value)} min={10} max={120} />
              </div>
              <div className="form-group">
                <label className="form-label">Gender</label>
                <select className="form-select" value={form.gender} onChange={e => upd('gender', e.target.value)}>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </div>
            </div>

            <div className="auth-form-row">
              <div className="form-group">
                <label className="form-label">Weight (kg)</label>
                <input className="form-input" type="number" placeholder="70" value={form.weight}
                  onChange={e => upd('weight', e.target.value)} min={20} max={300} step={0.1} />
              </div>
              <div className="form-group">
                <label className="form-label">Height (cm)</label>
                <input className="form-input" type="number" placeholder="175" value={form.height}
                  onChange={e => upd('height', e.target.value)} min={100} max={250} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Activity Level</label>
              <select className="form-select" value={form.activityLevel} onChange={e => upd('activityLevel', e.target.value)}>
                {activityLevels.map(a => <option key={a.value} value={a.value}>{a.label}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Your Goal</label>
              <div style={{ display: 'flex', gap: 8 }}>
                {goals.map(g => (
                  <button key={g.value} type="button"
                    style={{
                      flex: 1, padding: '10px 8px', borderRadius: 'var(--radius-md)', fontSize: 13,
                      fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s',
                      background: form.goal === g.value ? 'var(--brand-400)' : 'var(--surface-3)',
                      color: form.goal === g.value ? 'white' : 'var(--text-secondary)',
                      border: form.goal === g.value ? '1.5px solid var(--brand-400)' : '1.5px solid var(--border-light)',
                    }}
                    onClick={() => upd('goal', g.value)}>
                    {g.label}
                  </button>
                ))}
              </div>
            </div>

            <button type="submit" className="auth-submit-btn" disabled={loading}>
              {loading ? 'Creating account...' : 'Create Account'}
            </button>

            <div className="auth-link-row">
              Already have an account?{' '}
              <Link to="/login" className="auth-link">Sign in</Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
