import { useState } from 'react';
import { X } from 'lucide-react';

const CATEGORIES = ['Food', 'Travel', 'Shopping', 'Bills', 'Entertainment', 'Other'];

const QuickAddModal = ({ onClose, onAddExpense, onAddDebt, onAddLoan }) => {
  const [activeTab, setActiveTab] = useState('expense'); // 'expense' | 'debt' | 'loan'
  
  const [splitBill, setSplitBill] = useState(false);
  const [splitFriends, setSplitFriends] = useState(['']);
  
  // Unified state for amounts
  const [formData, setFormData] = useState({
    amount: '',
    description: '',
    category: 'Food',
    person: '',
    date: new Date().toISOString().split('T')[0]
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.amount || parseFloat(formData.amount) <= 0) return;

    if (activeTab === 'expense') {
      if (!formData.description) return;
      
      const validFriends = splitBill ? splitFriends.map(f => f.trim()).filter(f => f) : [];
      const totalPeople = splitBill && validFriends.length > 0 ? validFriends.length + 1 : 1;
      const expenseAmount = (parseFloat(formData.amount) / totalPeople).toFixed(2);

      onAddExpense({
        amount: expenseAmount,
        description: formData.description + (splitBill && validFriends.length > 0 ? ` (Split with ${validFriends.join(', ')})` : ''),
        category: formData.category,
        date: formData.date
      });
      
      if (splitBill && validFriends.length > 0) {
        validFriends.forEach(friend => {
          onAddLoan({
            amount: expenseAmount,
            person: friend,
            description: `Split ratio part: ${formData.description}`,
            date: formData.date
          });
        });
      }
    } else if (activeTab === 'debt') {
      if (!formData.person) return;
      onAddDebt({
        amount: formData.amount,
        description: formData.description,
        person: formData.person,
        date: formData.date
      });
    } else if (activeTab === 'loan') {
      if (!formData.person) return;
      onAddLoan({
        amount: formData.amount,
        description: formData.description,
        person: formData.person,
        date: formData.date
      });
    }
    
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
           <h2 style={{color: 'var(--text-main)'}}>Add New Activity</h2>
           <button className="btn-close" onClick={onClose}><X size={20} color="var(--text-muted)"/></button>
        </div>

        <div className="type-toggle">
           <button type="button" className={`type-btn ${activeTab === 'expense' ? 'active' : ''}`} onClick={() => setActiveTab('expense')}>Expense</button>
           <button type="button" className={`type-btn ${activeTab === 'debt' ? 'active' : ''}`} onClick={() => setActiveTab('debt')}>Debt</button>
           <button type="button" className={`type-btn ${activeTab === 'loan' ? 'active' : ''}`} onClick={() => setActiveTab('loan')}>Loan</button>
        </div>

        <form onSubmit={handleSubmit}>
          
          <div className="form-group">
            <label>Amount (₹)</label>
            <input 
              type="number" 
              min="0" step="0.01"
              value={formData.amount}
              onChange={(e) => setFormData({...formData, amount: e.target.value})}
              placeholder="e.g. 500" autoFocus required 
            />
          </div>

          {(activeTab === 'debt' || activeTab === 'loan') && (
            <div className="form-group">
              <label>{activeTab === 'debt' ? 'Who do you owe?' : 'Who did you lend to?'}</label>
              <input 
                type="text" 
                value={formData.person}
                onChange={(e) => setFormData({...formData, person: e.target.value})}
                placeholder="e.g. Alex" required 
              />
            </div>
          )}

          <div className="form-group">
            <label>{activeTab === 'expense' ? 'Description' : 'Reason / Location (Optional)'}</label>
            <input 
              type="text" 
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              placeholder={activeTab === 'expense' ? "e.g. Groceries" : "e.g. Dinner split"} 
              required={activeTab === 'expense'} 
            />
          </div>

          {activeTab === 'expense' && (
            <div className="form-group">
              <label>Category</label>
              <select 
                value={formData.category} 
                onChange={(e) => setFormData({...formData, category: e.target.value})}
              >
                {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>
          )}

          <div className="form-group">
            <label>Date</label>
            <input 
              type="date" 
              value={formData.date}
              onChange={(e) => setFormData({...formData, date: e.target.value})}
              required 
            />
          </div>

          {activeTab === 'expense' && (
            <div className="form-group" style={{flexDirection: 'row', alignItems: 'center', gap: '0.8rem', background: 'var(--surface-hover)', padding: '0.8rem', borderRadius: 'var(--radius-sm)'}}>
              <input type="checkbox" id="splitCheck" checked={splitBill} onChange={(e) => {
                 setSplitBill(e.target.checked);
                 if (!e.target.checked) setSplitFriends(['']); // reset on uncheck
              }} style={{width: 'auto', margin: 0, padding: 0}} />
              <label htmlFor="splitCheck" style={{margin: 0, fontWeight: 500, cursor: 'pointer', flexGrow: 1}}>Split bill with friends?</label>
            </div>
          )}

          {activeTab === 'expense' && splitBill && (
            <div className="form-group animate-fade-in-up" style={{animationDuration: '0.2s'}}>
              <label style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom: '0.5rem'}}>
                 Friends you're splitting with:
                 <button type="button" onClick={() => setSplitFriends([...splitFriends, ''])} style={{fontSize:'0.8rem', background:'var(--primary-bg)', color:'var(--primary)', padding:'4px 10px', borderRadius:'12px', cursor:'pointer', border:'none', fontWeight: 600}}>+ Add Friend</button>
              </label>
              {splitFriends.map((friend, index) => (
                <div key={index} style={{display:'flex', gap:'0.5rem', marginBottom:'0.5rem'}}>
                   <input type="text" value={friend} onChange={(e) => {
                      const newF = [...splitFriends];
                      newF[index] = e.target.value;
                      setSplitFriends(newF);
                   }} placeholder={`Friend ${index + 1}`} required />
                   {splitFriends.length > 1 && (
                     <button type="button" onClick={() => setSplitFriends(splitFriends.filter((_, i) => i !== index))} style={{background:'var(--danger-bg)', color:'var(--danger)', border:'none', borderRadius:'var(--radius-sm)', padding:'0 1rem', cursor:'pointer', fontWeight: 600}}>X</button>
                   )}
                </div>
              ))}
              <div style={{fontSize:'0.85rem', color:'var(--text-muted)', textAlign:'right', marginTop:'0.5rem'}}>Total Split: You + {splitFriends.length} friend(s)</div>
            </div>
          )}

          <button type="submit" className="btn-primary submit-btn" style={{
            background: activeTab === 'expense' ? 'var(--primary)' : activeTab === 'debt' ? 'var(--danger)' : 'var(--success)',
            boxShadow: 'none'
          }}>
            {activeTab === 'expense' ? 'Log Expense' : activeTab === 'debt' ? 'Log Debt' : 'Log Loan'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default QuickAddModal;
