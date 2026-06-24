import { useState, useEffect } from 'react';
import { Eye, ArrowRight } from 'lucide-react';
import api from '../../services/api.js';
import { useCurrency } from '../../context/CurrencyContext.jsx';

const accountTypeLabels = {
  courant: 'Courant',
  epargne: 'Épargne',
  professionnel: 'Professionnel',
  joint: 'Joint',
  devise: 'Devise Étrangère'
};

const accountTypeColors = {
  courant: 'bg-blue-50 text-blue-600',
  epargne: 'bg-green-50 text-green-600',
  professionnel: 'bg-purple-50 text-purple-600',
  joint: 'bg-orange-50 text-orange-600',
  devise: 'bg-yellow-50 text-yellow-600'
};

export default function AccountList() {
  const [accounts, setAccounts] = useState([]);
  const { formatAmount } = useCurrency();

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    try {
      const res = await api.get('/comptes');
      setAccounts(res.data);
    } catch (err) {
      console.error(err);
    }  // ← CORRIGÉ : enlevé le "v"
  };

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-text-primary flex items-center gap-2">
          <div className="w-1 h-6 bg-primary rounded-full"></div>
          Mes Comptes
        </h3>
        <button className="text-primary text-sm font-medium hover:underline flex items-center gap-1">
          Voir tout <ArrowRight className="w-4 h-4" />
        </button>
      </div>
      
      <div className="space-y-4">
        {accounts.map((account) => (
          <div key={account.id} className="flex items-center justify-between p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors">
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${accountTypeColors[account.account_type]}`}>
                <span className="font-bold text-sm">
                  {accountTypeLabels[account.account_type].charAt(0)}
                </span>
              </div>
              <div>
                <p className="font-semibold text-text-primary">
                  {accountTypeLabels[account.account_type]}
                </p>
                <p className="text-sm text-text-secondary">**** {account.account_number.slice(-4)}</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                account.status === 'actif' ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-600'
              }`}>
                {account.status.toUpperCase()}
              </span>
            </div>
            <div className="text-right">
              <p className="text-xl font-bold text-text-primary">
                {formatAmount(account.balance)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}