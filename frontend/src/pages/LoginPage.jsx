import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Leaf, Mail, Lock, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import '../components/Auth/Auth.css';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Invalid credentials');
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
          <h2>Track every<br />bite with <span>precision</span></h2>
          <p>Your personal nutrition companion for achieving health goals and building sustainable habits.</p>
        </div>
        <div className="auth-features">
          {['Calorie & macro tracking', 'Smart meal planning', 'Weight progress insights', 'Hydration monitoring'].map(f => (
            <div className="auth-feature" key={f}>
              <div className="auth-feature-dot"><CheckCircle size={16} /></div>
              <span className="auth-feature-text">{f}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="auth-panel-right">
        <div className="auth-form-container">
          <div className="auth-form-header">
            <h3>Welcome back</h3>
            <p>Sign in to continue your nutrition journey</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Email address</label>
              <div className="input-wrapper">
                <Mail size={16} className="input-icon" />
                <input
                  className="form-input input-with-icon"
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div className="input-wrapper">
                <Lock size={16} className="input-icon" />
                <input
                  className="form-input input-with-icon"
                  type="password"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                  required
                />
              </div>
            </div>

            <button type="submit" className="auth-submit-btn" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>

            <div className="auth-link-row">
              Don't have an account?{' '}
              <Link to="/register" className="auth-link">Create account</Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
