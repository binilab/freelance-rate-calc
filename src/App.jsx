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
      곽민서 바보
    </div>
  );
}

export default App;