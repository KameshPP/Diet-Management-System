import { useState, useEffect, useCallback } from 'react';
import { mealAPI, foodAPI } from '../services/api';
import { Search, Plus, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import { format, addDays, subDays } from 'date-fns';
import toast from 'react-hot-toast';
import '../components/MealLog/MealLog.css';

const mealTypes = ['breakfast', 'lunch', 'dinner', 'snack'];
const mealTypeColors = { breakfast: '#f7c355', lunch: '#22a078', dinner: '#7c6fcd', snack: '#f4845f' };

export default function MealLogPage() {
  const [date, setDate] = useState(new Date());
  const [stats, setStats] = useState(null);
  const [foods, setFoods] = useState([]);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(null);
  const [mealType, setMealType] = useState('breakfast');
  const [quantity, setQuantity] = useState('100');
  const [loading, setLoading] = useState(false);

  const fetchStats = useCallback(() => {
    mealAPI.getByDate(format(date, 'yyyy-MM-dd')).then(r => setStats(r.data));
  }, [date]);

  useEffect(() => { fetchStats(); }, [fetchStats]);

  useEffect(() => {
    const timer = setTimeout(() => {
      foodAPI.search(query).then(r => setFoods(r.data));
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  const handleLog = async () => {
    if (!selected) return toast.error('Select a food item');
    if (!quantity || isNaN(quantity) || Number(quantity) <= 0) return toast.error('Enter a valid quantity');
    setLoading(true);
    try {
      await mealAPI.log({
        foodItemId: selected.id,
        mealType,
        quantity: Number(quantity),
        logDate: format(date, 'yyyy-MM-dd'),
      });
      toast.success(`${selected.name} logged!`);
      setSelected(null);
      setQuantity('100');
      fetchStats();
    } catch {
      toast.error('Failed to log meal');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await mealAPI.delete(id);
      toast.success('Entry removed');
      fetchStats();
    } catch {
      toast.error('Could not delete entry');
    }
  };

  const groupedMeals = mealTypes.reduce((acc, type) => {
    const items = (stats?.logs || []).filter(l => l.mealType === type);
    if (items.length) acc[type] = items;
    return acc;
  }, {});

  const estimatedCalories = selected
    ? Math.round((selected.caloriesPer100g * Number(quantity || 0)) / 100)
    : 0;

  return (
    <div className="meal-page">
      <div className="meal-log-section">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div className="date-nav">
            <button className="date-nav-btn" onClick={() => setDate(d => subDays(d, 1))}>
              <ChevronLeft size={16} />
            </button>
            <span className="date-display">{format(date, 'EEEE, MMMM d')}</span>
            <button className="date-nav-btn" onClick={() => setDate(d => addDays(d, 1))}>
              <ChevronRight size={16} />
            </button>
          </div>
          {stats && (
            <div style={{ fontSize: 14, color: 'var(--text-muted)' }}>
              Total: <strong style={{ color: 'var(--brand-400)' }}>{Math.round(stats.totalCalories || 0)} kcal</strong>
            </div>
          )}
        </div>

        <div className="day-section">
          <div className="day-header">
            <span className="day-header-title">Meal Entries</span>
            <span className="day-total-badge">{Math.round(stats?.totalCalories || 0)} kcal</span>
          </div>

          {Object.keys(groupedMeals).length === 0 ? (
            <div className="empty-state" style={{ padding: '48px 20px' }}>
              <Plus size={32} style={{ opacity: 0.2 }} />
              <p>No meals logged for this day</p>
              <p style={{ fontSize: 13, color: 'var(--text-light)' }}>Search and add food items using the panel →</p>
            </div>
          ) : (
            Object.entries(groupedMeals).map(([type, items]) => (
              <div className="meal-group" key={type}>
                <div className="meal-group-header">
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: mealTypeColors[type] }} />
                  <span className="meal-group-name">{type}</span>
                  <span className="meal-group-cal">
                    {Math.round(items.reduce((s, i) => s + (i.calories || 0), 0))} kcal
                  </span>
                </div>
                {items.map(log => (
                  <div className="meal-row" key={log.id}>
                    <div className="meal-row-info">
                      <div className="meal-row-name">{log.foodItem?.name}</div>
                      <div className="meal-row-macros">
                        {log.quantity}g · P: {Math.round(log.protein || 0)}g · C: {Math.round(log.carbs || 0)}g · F: {Math.round(log.fat || 0)}g
                      </div>
                    </div>
                    <div className="meal-row-cal">{Math.round(log.calories || 0)} kcal</div>
                    <button className="del-btn" onClick={() => handleDelete(log.id)}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            ))
          )}
        </div>
      </div>

      <div className="meal-add-panel">
        <div className="panel-title">Log Food</div>

        <div className="search-box">
          <Search size={15} className="search-icon" />
          <input
            className="search-input"
            placeholder="Search food items..."
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
        </div>

        {foods.length > 0 && !selected && (
          <div className="food-results">
            {foods.slice(0, 12).map(food => (
              <div key={food.id}
                className={`food-result-item ${selected?.id === food.id ? 'selected' : ''}`}
                onClick={() => { setSelected(food); setQuery(''); }}>
                <div>
                  <div className="food-item-name">{food.name}</div>
                  <div className="food-item-cat">{food.category}</div>
                </div>
                <div className="food-item-cal">{food.caloriesPer100g} kcal/100g</div>
              </div>
            ))}
          </div>
        )}

        {selected && (
          <div className="selected-food-card">
            <div className="selected-food-name">{selected.name}</div>
            <div className="selected-food-macros">
              <span>P: {selected.proteinPer100g}g</span>
              <span>C: {selected.carbsPer100g}g</span>
              <span>F: {selected.fatPer100g}g</span>
              <span>per 100g</span>
            </div>
          </div>
        )}

        <div className="add-meal-form">
          <div className="form-group">
            <label className="form-label">Meal Type</label>
            <div className="meal-type-tabs">
              {mealTypes.map(t => (
                <button key={t} className={`meal-type-tab ${mealType === t ? 'active' : ''}`}
                  onClick={() => setMealType(t)}>
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Quantity (grams)</label>
            <input
              className="form-input"
              type="number"
              placeholder="100"
              value={quantity}
              onChange={e => setQuantity(e.target.value)}
              min={1}
              max={2000}
            />
          </div>

          {selected && Number(quantity) > 0 && (
            <div style={{ background: 'var(--surface-2)', borderRadius: 'var(--radius-md)', padding: '10px 14px', fontSize: 13 }}>
              <span style={{ color: 'var(--text-muted)' }}>Estimated: </span>
              <strong style={{ color: 'var(--brand-400)' }}>{estimatedCalories} kcal</strong>
              <span style={{ color: 'var(--text-muted)' }}> for {quantity}g</span>
            </div>
          )}

          <button className="log-btn" onClick={handleLog} disabled={loading || !selected}>
            {loading ? 'Logging...' : 'Log Meal'}
          </button>

          {selected && (
            <button onClick={() => setSelected(null)}
              style={{ fontSize: 13, color: 'var(--text-muted)', cursor: 'pointer', textAlign: 'center', background: 'none', border: 'none' }}>
              Clear selection
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
