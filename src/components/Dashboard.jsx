import { useState, useMemo } from 'react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';
import { TrendingUp, TrendingDown, Target, Lightbulb, Edit2, Check, ArrowRightLeft, Tag, Calendar, Trash2, Crosshair } from 'lucide-react';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

const CATEGORY_COLORS = { Food: '#e60023', Travel: '#ffb5a7', Shopping: '#fcc419', Bills: '#339af0', Entertainment: '#20c997', Other: '#adb5bd' };
const NON_ESSENTIALS = ['Shopping', 'Entertainment', 'Travel'];

const Dashboard = ({ expenses, deleteExpense, budget, setBudget, debts, deleteDebt, loans, deleteLoan, savingsGoal, setSavingsGoal, addDebt, addLoan }) => {
  const [isEditingBudget, setIsEditingBudget] = useState(false);
  const [tempBudget, setTempBudget] = useState(budget);
  
  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [tempGoal, setTempGoal] = useState(savingsGoal);

  const handleGoalSave = () => { setSavingsGoal(tempGoal); setIsEditingGoal(false); };
  
  const handleBudgetSave = () => { setBudget(tempBudget); setIsEditingBudget(false); };

  const totalSpent = expenses.reduce((sum, item) => sum + item.amount, 0);

  // Chart Logic
  const categoryTotals = expenses.reduce((acc, curr) => { acc[curr.category] = (acc[curr.category] || 0) + curr.amount; return acc; }, {});
  const doughnutData = {
    labels: Object.keys(categoryTotals),
    datasets: [{ data: Object.values(categoryTotals), backgroundColor: Object.keys(categoryTotals).map(cat => CATEGORY_COLORS[cat] || CATEGORY_COLORS.Other), borderWidth: 0, hoverOffset: 4 }]
  };
  const doughnutOptions = { cutout: '75%', plugins: { legend: { position: 'right', labels: { color: '#495057', font: { family: 'Outfit', size: 13 } } } } };

  const dateTotals = expenses.reduce((acc, curr) => { acc[curr.date] = (acc[curr.date] || 0) + curr.amount; return acc; }, {});
  const sortedDates = Object.keys(dateTotals).sort();
  const barData = {
    labels: sortedDates.slice(-7), // last 7 days
    datasets: [{ label: 'Daily Outflow', data: sortedDates.slice(-7).map(d => dateTotals[d]), backgroundColor: 'rgba(230, 0, 35, 0.7)', borderRadius: 6 }]
  };
  const barOptions = { responsive: true, scales: { y: { ticks: { color: '#868e96' }, grid: { color: 'rgba(0,0,0,0.03)' } }, x: { ticks: { color: '#868e96' }, grid: { display: false } } }, plugins: { legend: { display: false } } };

  // Advanced suggestion calculations
  let topCategory = { name: 'None', amount: 0 };
  let highestNonEssential = { name: 'None', amount: 0 };
  for (const [cat, amt] of Object.entries(categoryTotals)) {
    if (amt > topCategory.amount) topCategory = { name: cat, amount: amt };
    if (NON_ESSENTIALS.includes(cat) && amt > highestNonEssential.amount) highestNonEssential = { name: cat, amount: amt };
  }

  const generateSuggestion = () => {
    const pctOfBudget = (totalSpent / budget) * 100;
    if (pctOfBudget > 95) return `Critical: You're at capacity. Pause all non-essential spending immediately.`;
    if (highestNonEssential.amount > 0) return `Try cutting ${highestNonEssential.name} down. Redirecting 30% of that drops outflow by ₹${(highestNonEssential.amount * 0.3).toFixed(0)}, saving it!`;
    if (pctOfBudget < 70 && totalSpent > 0) return `Excellent discipline! You are cleanly under budget. Move ₹${((budget - totalSpent) * 0.5).toFixed(0)} into an index fund / FD directly.`;
    return `You're tracking well automatically. Continue monitoring week over week.`;
  };

  // Unify Ledgers into net statuses
  const netBalances = useMemo(() => {
    const map = {};
    debts.forEach(d => { const k = d.person.toLowerCase(); map[k] = { display: d.person, amount: (map[k]?.amount || 0) - d.amount }; });
    loans.forEach(l => { const k = l.person.toLowerCase(); map[k] = { display: l.person, amount: (map[k]?.amount || 0) + l.amount }; });
    return Object.values(map).filter(m => Math.abs(m.amount) > 0.01).sort((a,b) => Math.abs(b.amount) - Math.abs(a.amount));
  }, [debts, loans]);

  const settleUp = (person, amount) => {
    if (amount > 0) {
      addDebt({ amount: amount, person: person, description: "Settings: Settled via Transfer", date: new Date().toISOString().split('T')[0] });
    } else {
      addLoan({ amount: Math.abs(amount), person: person, description: "Settings: Settled via Transfer", date: new Date().toISOString().split('T')[0] });
    }
  };

  // Unified Chronology Feed
  const allFeed = useMemo(() => {
    return [
      ...expenses.map(e => ({...e, type: 'Expense', feedDesc: e.description, rawAmt: e.amount, icon: <Tag size={18}/>})),
      ...debts.map(e => ({...e, type: 'Debt', feedDesc: `You owe ${e.person}`, rawAmt: e.amount, icon: <TrendingDown size={18}/>})),
      ...loans.map(e => ({...e, type: 'Loan', feedDesc: `You lent ${e.person}`, rawAmt: e.amount, icon: <TrendingUp size={18}/>}))
    ].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 15);
  }, [expenses, debts, loans]);

  return (
    <div className="bento-grid">
       {/* ROW 1 */}
       <div className="bento-card span-4" style={{background: 'linear-gradient(135deg, rgba(230, 0, 35, 0.03), rgba(255, 181, 167, 0.08))'}}>
          <div style={{display: 'flex', justifyContent: 'space-between'}}>
            <h3>Total Usage</h3>
            <TrendingDown size={20} className="trend down" />
          </div>
          <div className="amount">₹{totalSpent.toFixed(2)}</div>
          
          <div className="trend" style={{color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginTop: '0.4rem'}}>
             {isEditingBudget ? (
                <div className="edit-budget-form">
                   <input type="number" className="edit-budget-input" value={tempBudget} onChange={(e) => setTempBudget(Number(e.target.value))} min="0" autoFocus />
                   <button onClick={handleBudgetSave} className="btn-icon" style={{background: 'var(--success-bg)', color: 'var(--success)', padding: '6px'}}><Check size={16}/></button>
                </div>
             ) : (
                <span style={{fontWeight: '600', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '4px'}}>
                  out of ₹{budget} 
                  <button onClick={() => setIsEditingBudget(true)} style={{color: 'var(--primary)', opacity: '0.6', cursor: 'pointer', background: 'transparent', border:'none'}}><Edit2 size={14}/></button>
                </span>
             )}
          </div>
          <img src="/cute_piggy.png" alt="Piggy Bank" style={{position: 'absolute', right: '-15px', bottom: '-15px', height: '100px', opacity: '0.8', zIndex: 0}} />
       </div>

       <div className="bento-card span-4">
          <h3>Top Spend Hub</h3>
          <div className="amount" style={{fontSize: '1.8rem'}}>{topCategory.name}</div>
          <div style={{color: 'var(--text-muted)', fontWeight: 600, marginTop: '0.5rem'}}>
             ₹{topCategory.amount.toFixed(2)} total
          </div>
       </div>

       <div className="bento-card span-4" style={{display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
           {isEditingGoal ? (
             <div style={{display:'flex', flexDirection:'column', gap:'0.5rem', zIndex:10}}>
                <input type="text" className="edit-budget-input" style={{width:'100%', fontSize:'1.1rem'}} value={tempGoal.name} onChange={e => setTempGoal({...tempGoal, name: e.target.value})} placeholder="Goal Name"/>
                <div style={{display:'flex', gap:'0.5rem'}}>
                  <input type="number" className="edit-budget-input" style={{width:'50%', fontSize:'1rem'}} value={tempGoal.current} onChange={e => setTempGoal({...tempGoal, current: Number(e.target.value)})} placeholder="Current"/>
                  <input type="number" className="edit-budget-input" style={{width:'50%', fontSize:'1rem'}} value={tempGoal.target} onChange={e => setTempGoal({...tempGoal, target: Number(e.target.value)})} placeholder="Target"/>
                </div>
                <button onClick={handleGoalSave} className="btn-primary" style={{padding:'0.5rem'}}>Save Goal</button>
             </div>
           ) : (
             <>
               <div style={{display: 'flex', justifyContent: 'space-between'}}>
                  <h3>Goal: {savingsGoal.name}</h3>
                  <button onClick={() => {setTempGoal(savingsGoal); setIsEditingGoal(true);}} style={{color: 'var(--primary)', opacity: '0.6', cursor: 'pointer', background: 'transparent', border:'none'}}><Edit2 size={16}/></button>
               </div>
               <div style={{marginTop: '0.5rem', fontWeight: 600}}>
                  <span style={{fontSize: '1.4rem'}}>₹{(savingsGoal.current / 1000).toFixed(1)}k</span> <span style={{color: 'var(--text-muted)'}}>/ ₹{(savingsGoal.target / 1000).toFixed(1)}k</span>
               </div>
               <div className="progress-container" style={{marginTop: '0.8rem'}}>
                 <div className="progress-fill" style={{width: `${Math.min(100, (savingsGoal.current / savingsGoal.target) * 100)}%`}}></div>
               </div>
             </>
           )}
       </div>

       {/* ROW 2 */}
       <div className="bento-card span-4 row-span-2" style={{display: 'flex', flexDirection: 'column'}}>
          <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '1rem'}}>
            <h3 style={{color: 'var(--primary)', fontWeight: 700}}>Smart Strategy</h3>
            <Lightbulb size={20} style={{color: 'var(--warning)'}} />
          </div>
          <p style={{fontSize: '1.05rem', lineHeight: '1.5', color: 'var(--text-main)', fontWeight: '500'}}>
             {generateSuggestion()}
          </p>
          <div style={{marginTop: 'auto', textAlign: 'center'}}>
             <img src="/cute_wallet.png" alt="Wallet" style={{height: '140px', opacity: '0.9', mixBlendMode: 'multiply'}} />
          </div>
       </div>

       <div className="bento-card span-8">
          <h3>Daily Outflow (7 Days)</h3>
          {expenses.length > 0 ? (
             <div style={{height: '220px'}}><Bar data={barData} options={barOptions} /></div>
          ) : <p style={{color: 'var(--text-muted)'}}>Record an expense to see analytics.</p>}
       </div>

       {/* ROW 3 */}
       <div className="bento-card span-4">
          <h3>Category Breakdown</h3>
          {expenses.length > 0 ? (
            <div style={{height: '180px', display: 'flex', justifyContent: 'center'}}><Doughnut data={doughnutData} options={doughnutOptions} /></div>
          ) : <p style={{color: 'var(--text-muted)'}}>No data available.</p>}
       </div>

       <div className="bento-card span-4" style={{overflowY: 'auto', maxHeight: '250px'}}>
          <div style={{display: 'flex', alignItems: 'center', gap: '0.8rem', marginBottom: '1rem'}}>
            <ArrowRightLeft size={18} color="var(--primary)"/>
            <h3>Friend Net Balances</h3>
          </div>
          {netBalances.length === 0 ? <p style={{color: 'var(--text-muted)', fontSize: '0.9rem'}}>All settled up!</p> : (
             <div style={{display: 'flex', flexDirection: 'column', gap: '0.8rem'}}>
                {netBalances.map((n, i) => {
                  const isOwedToMe = n.amount > 0;
                  return (
                    <div key={i} style={{background: isOwedToMe ? 'var(--success-bg)' : 'var(--danger-bg)', padding: '0.8rem 1rem', borderRadius: 'var(--radius-sm)', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                       <div>
                         <div style={{fontWeight: 600, color: 'var(--text-main)'}}>{n.display}</div>
                         <button onClick={() => settleUp(n.display, n.amount)} style={{fontSize: '0.75rem', fontWeight: 'bold', background: 'var(--surface)', color: 'var(--text-main)', border:'1px solid var(--surface-border)', padding:'2px 8px', borderRadius:'12px', marginTop:'4px', cursor:'pointer', transition: 'filter 0.2s', filter: 'brightness(0.95)'}}>Settle Up</button>
                       </div>
                       <span style={{fontWeight: 700, color: isOwedToMe ? 'var(--success)' : 'var(--danger)'}}>{isOwedToMe ? '+' : '-'}₹{Math.abs(n.amount).toFixed(2)}</span>
                    </div>
                  );
                })}
             </div>
          )}
       </div>

       {/* ROW 4 */}
       <div className="bento-card span-12">
          <h3 style={{marginBottom: '1rem', fontSize: '1.2rem', color: 'var(--text-main)', fontWeight: 700}}>Timeline Feed</h3>
          {allFeed.length === 0 ? <p style={{color: 'var(--text-muted)'}}>Your feed is empty.</p> : (
             <div className="feed-list">
               {allFeed.map(act => (
                 <div key={act.id + act.type} className="feed-item">
                    <div className="feed-icon" style={{background: act.type === 'Expense' ? 'rgba(230,0,35,0.1)' : act.type === 'Debt' ? 'var(--danger-bg)' : 'var(--success-bg)', color: act.type === 'Expense' ? 'var(--primary)' : act.type === 'Debt' ? 'var(--danger)' : 'var(--success)'}}>
                       {act.icon}
                    </div>
                    <div className="feed-details">
                       <div className="feed-title">{act.type === 'Expense' ? act.category : act.type}</div>
                       <div className="feed-sub">
                          <span>{act.feedDesc}</span>
                          • <span><Calendar size={12} style={{display:'inline', marginBottom:'-2px'}}/> {act.date}</span>
                       </div>
                    </div>
                    <div style={{display: 'flex', alignItems: 'center', gap: '1.5rem'}}>
                       <div className={`feed-amount ${act.type === 'Expense' ? 'amount-out' : act.type === 'Debt' ? 'amount-debt' : 'amount-in'}`}>
                         {act.type === 'Expense' ? '-' : act.type === 'Debt' ? '+' : '-'}₹{act.rawAmt.toFixed(2)}
                       </div>
                       <button className="btn-icon" style={{background:'transparent', padding:'0'}} onClick={() => {
                          if (act.type === 'Expense') deleteExpense(act.id);
                          if (act.type === 'Debt') deleteDebt(act.id);
                          if (act.type === 'Loan') deleteLoan(act.id);
                       }}>
                         <Trash2 size={16} />
                       </button>
                    </div>
                 </div>
               ))}
             </div>
          )}
       </div>

    </div>
  );
};

export default Dashboard;
