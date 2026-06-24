import { useState, useEffect } from 'react';
import { ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import DepositForm from '../components/transactions/DepositForm.jsx';
import WithdrawForm from '../components/transactions/WithdrawForm.jsx';
import api from '../services/api.js';
import { useCurrency } from '../context/CurrencyContext.jsx';
import { formatDate } from '../utils/formatters.js';

export default function Transactions() {
  const [accounts, setAccounts] = useState([]);
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [showDeposit, setShowDeposit] = useState(false);
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [loading, setLoading] = useState(true);
  const { formatAmount } = useCurrency();

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    try {
      setLoading(true);
      const res = await api.get('/comptes');
      setAccounts(res.data);
      if (res.data.length > 0) {
        setSelectedAccount(res.data[0].id);
      }
    } catch (err) {
      console.error('Erreur chargement comptes:', err);
      alert('Erreur lors du chargement des comptes');
    } finally {
      setLoading(false);
    }
  };

  const fetchTransactions = async () => {
    if (!selectedAccount) return;
    try {
      const res = await api.get(`/transactions/${selectedAccount}/historique`);
      setTransactions(res.data);
    } catch (err) {
      console.error('Erreur chargement transactions:', err);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [selectedAccount]);

  const handleDepositSuccess = () => {
    setShowDeposit(false);
    fetchTransactions();
    fetchAccounts(); // ← Met à jour le solde aussi
  };

  const handleWithdrawSuccess = () => {
    setShowWithdraw(false);
    fetchTransactions();
    fetchAccounts();
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64">Chargement...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-text-primary">Transactions</h2>
        <div className="flex gap-3">
          <button 
            onClick={() => {
              console.log('Clic Dépôt - selectedAccount:', selectedAccount); // ← DEBUG
              setShowDeposit(true);
            }} 
            className="btn-primary flex items-center gap-2"
          >
            <ArrowDownLeft className="w-5 h-5" /> Dépôt
          </button>
          <button 
            onClick={() => setShowWithdraw(true)} 
            className="btn-secondary flex items-center gap-2"
          >
            <ArrowUpRight className="w-5 h-5" /> Retrait
          </button>
        </div>
      </div>

      <div className="card">
        <select 
          value={selectedAccount || ''} 
          onChange={(e) => setSelectedAccount(Number(e.target.value))}
          className="input-field mb-6 w-64"
        >
          {accounts.map(a => (
            <option key={a.id} value={a.id}>{a.account_number} - {formatAmount(a.balance)}</option>
          ))}
        </select>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left py-3 px-4 text-sm font-medium text-text-secondary">Type</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-text-secondary">Description</th>
                <th className="text-right py-3 px-4 text-sm font-medium text-text-secondary">Montant</th>
                <th className="text-right py-3 px-4 text-sm font-medium text-text-secondary">Date</th>
                <th className="text-right py-3 px-4 text-sm font-medium text-text-secondary">Statut</th>
              </tr>
            </thead>
            <tbody>
              {transactions.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-8 text-center text-text-secondary">
                    Aucune transaction pour ce compte. Effectuez un dépôt pour commencer !
                  </td>
                </tr>
              ) : (
                transactions.map((t) => (
                  <tr key={t.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        t.type === 'depot' ? 'bg-green-100 text-green-600' :
                        t.type === 'retrait' ? 'bg-red-100 text-red-600' :
                        'bg-blue-100 text-blue-600'
                      }`}>
                        {t.type}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-text-primary">{t.description || '-'}</td>
                    <td className={`py-3 px-4 text-right font-medium ${
                      t.type === 'depot' ? 'text-success' : 'text-danger'
                    }`}>
                      {t.type === 'depot' ? '+' : '-'}{formatAmount(t.amount)}
                    </td>
                    <td className="py-3 px-4 text-right text-text-secondary text-sm">{formatDate(t.created_at)}</td>
                    <td className="py-3 px-4 text-right">
                      <span className="text-success text-sm">{t.status}</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Dépôt - s'affiche quand showDeposit = true */}
      {showDeposit && (
        <DepositForm 
          accountId={selectedAccount} 
          onClose={() => setShowDeposit(false)} 
          onSuccess={handleDepositSuccess}
        />
      )}

      {/* Modal Retrait */}
      {showWithdraw && (
        <WithdrawForm 
          accountId={selectedAccount} 
          onClose={() => setShowWithdraw(false)} 
          onSuccess={handleWithdrawSuccess}
        />
      )}
    </div>
  );
}