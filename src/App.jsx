import { useState, useEffect } from 'react';
import Dashboard from './components/Dashboard';
import QuickAddModal from './components/QuickAddModal';
import { Wallet, Plus } from 'lucide-react';
import './App.css';

function App() {
  const [budget, setBudget] = useState(() => {
    const saved = localStorage.getItem('budget');
    return saved ? JSON.parse(saved) : 50000;
  });

  const [expenses, setExpenses] = useState(() => {
    const saved = localStorage.getItem('expenses');
    if (saved) return JSON.parse(saved);
    return [
      { id: '1', amount: 120, category: 'Food', date: '2026-03-25', description: 'Groceries' },
      { id: '2', amount: 80, category: 'Travel', date: '2026-03-26', description: 'Train Ticket' },
      { id: '3', amount: 350, category: 'Shopping', date: '2026-03-27', description: 'New Shoes' },
      { id: '4', amount: 45, category: 'Food', date: '2026-03-28', description: 'Coffee' },
      { id: '5', amount: 150, category: 'Bills', date: '2026-03-29', description: 'Internet' },
    ];
  });

  const [debts, setDebts] = useState(() => {
    const saved = localStorage.getItem('debts');
    return saved ? JSON.parse(saved) : [];
  });

  const [loans, setLoans] = useState(() => {
    const saved = localStorage.getItem('loans');
    return saved ? JSON.parse(saved) : [];
  });

  const [savingsGoal, setSavingsGoal] = useState(() => {
    const saved = localStorage.getItem('savingsGoal');
    return saved ? JSON.parse(saved) : { name: 'MacBook Pro', target: 200000, current: 40000 };
  });

  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => { localStorage.setItem('budget', JSON.stringify(budget)); }, [budget]);
  useEffect(() => { localStorage.setItem('expenses', JSON.stringify(expenses)); }, [expenses]);
  useEffect(() => { localStorage.setItem('debts', JSON.stringify(debts)); }, [debts]);
  useEffect(() => { localStorage.setItem('loans', JSON.stringify(loans)); }, [loans]);
  useEffect(() => { localStorage.setItem('savingsGoal', JSON.stringify(savingsGoal)); }, [savingsGoal]);

  const addExpense = (newExpense) => {
    setExpenses([{ ...newExpense, id: Date.now().toString(), amount: parseFloat(newExpense.amount) }, ...expenses]);
  };
  
  const addDebt = (newDebt) => {
    setDebts([{ ...newDebt, person: newDebt.person.trim(), id: Date.now().toString(), amount: parseFloat(newDebt.amount) }, ...debts]);
  };

  const addLoan = (newLoan) => {
    setLoans([{ ...newLoan, person: newLoan.person.trim(), id: Date.now().toString(), amount: parseFloat(newLoan.amount) }, ...loans]);
  };

  const deleteExpense = (id) => setExpenses(expenses.filter(e => e.id !== id));
  const deleteDebt = (id) => setDebts(debts.filter(e => e.id !== id));
  const deleteLoan = (id) => setLoans(loans.filter(e => e.id !== id));

  return (
    <div className="app-container">
      <header className="app-header animate-fade-in-up">
        <div className="header-brand">
          <div className="logo-icon">
            <Wallet size={24} color="white" />
          </div>
          <h1>Expense Analyzer</h1>
        </div>
      </header>

      <main className="main-content animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
        <Dashboard 
          expenses={expenses} 
          deleteExpense={deleteExpense}
          budget={budget} 
          setBudget={setBudget} 
          debts={debts} 
          deleteDebt={deleteDebt}
          loans={loans} 
          deleteLoan={deleteLoan}
          savingsGoal={savingsGoal}
          setSavingsGoal={setSavingsGoal}
          addDebt={addDebt}
          addLoan={addLoan}
        />
      </main>

      {/* Floating Action Button */}
      <div className="fab" onClick={() => setIsModalOpen(true)}>
         <Plus size={32} />
      </div>

      {isModalOpen && (
        <QuickAddModal 
           onClose={() => setIsModalOpen(false)}
           onAddExpense={addExpense}
           onAddDebt={addDebt}
           onAddLoan={addLoan}
        />
      )}
    </div>
  );
}

export default App;
