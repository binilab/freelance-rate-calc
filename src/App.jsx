import { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import './styles/App.css';

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

function App() {
  const [values, setValues] = useState({
    salary: 50000000,
    expenses: 1000000,
    weeks: 48,
    hours: 35
  });
  const [rate, setRate] = useState(0);

  // 계산 로직: (희망연봉 + (월지출*12)) / (근무주수 * 주당시간)
  const calculateRate = () => {
    const annualExpenses = values.expenses * 12;
    const totalNeeded = Number(values.salary) + annualExpenses;
    const totalHours = values.weeks * values.hours;
    const hourlyRate = Math.round(totalNeeded / totalHours);
    setRate(hourlyRate);
  };

  useEffect(() => { calculateRate(); }, [values]);

  const handleSave = async () => {
    const { error } = await supabase.from('rate_presets').insert([
      { 
        target_salary: values.salary, 
        monthly_expenses: values.expenses, 
        working_weeks: values.weeks, 
        working_hours: values.hours,
        label: "최근 계산" 
      }
    ]);
    if (error) alert("저장 실패!");
    else alert("Supabase에 저장되었습니다!");
  };

  return (
    <div className="container">
      <h1>프리랜서 단가 산출기</h1>
      
      <div className="input-group">
        <label>희망 연봉 (원)</label>
        <input type="number" value={values.salary} onChange={e => setValues({...values, salary: e.target.value})} />
      </div>

      <div className="input-group">
        <label>월 고정 지출 (임대료, 구독료 등)</label>
        <input type="number" value={values.expenses} onChange={e => setValues({...values, expenses: e.target.value})} />
      </div>

      <div className="input-group">
        <label>연간 근무 주수 (휴가 제외)</label>
        <input type="number" value={values.weeks} onChange={e => setValues({...values, weeks: e.target.value})} />
      </div>

      <div className="input-group">
        <label>주당 실제 작업 시간</label>
        <input type="number" value={values.hours} onChange={e => setValues({...values, hours: e.target.value})} />
      </div>

      <div className="result-card">
        <p>당신의 최소 권장 시급은:</p>
        <div className="result-value">₩ {rate.toLocaleString()}</div>
      </div>

      <button onClick={handleSave} style={{marginTop: '10px'}}>계산 결과 저장하기</button>
    </div>
  );
}

export default App;