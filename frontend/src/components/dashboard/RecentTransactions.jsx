import { useState, useEffect } from 'react';
import { ArrowDownLeft, ArrowUpRight, ArrowLeftRight, Clock, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api.js';
import { useCurrency } from '../../context/CurrencyContext.jsx';
import { formatDate } from '../../utils/formatters.js';

const typeConfig = {
  depot: { icon: ArrowDownLeft, color: 'text-success', bg: 'bg-success/10', sign: '+' },
  retrait: { icon: ArrowUpRight, color: 'text-danger', bg: 'bg-danger/10', sign: '-' },
  transfert: { icon: ArrowLeftRight, color: 'text-primary', bg: 'bg-primary/10', sign: '-' },
  frais: { icon: Clock, color: 'text-warning', bg: 'bg-warning/10', sign: '-' }
};

export default function RecentTransactions() {
  const [transactions, setTransactions] = useState([]);
  const { formatAmount } = useCurrency();
  const navigate = useNavigate();

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const res = await api.get('/comptes');
      if (res.data[0]) {
        const trans = await api.get(`/transactions/${res.data[0].id}/historique`);
        setTransactions(trans.data.slice(0, 5));
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-text-primary flex items-center gap-2">
          <div className="w-1 h-6 bg-primary rounded-full"></div>
          Transactions Récentes
        </h3>
        <button 
          onClick={() => navigate('/app/transactions')}  // ← AJOUTÉ: lien vers transactions
          className="text-primary text-sm font-medium hover:underline flex items-center gap-1"
        >
          Voir tout <ArrowRight className="w-4 h-4" />
        </button>
      </div>
      
      <div className="space-y-4">
        {transactions.length === 0 ? (  // ← AJOUTÉ: message si vide
          <p className="text-text-secondary text-center py-8">Aucune transaction récente</p>
        ) : (
          transactions.map((t) => {
            const config = typeConfig[t.type] || typeConfig.depot;
            const Icon = config.icon;
            
            return (
              <div key={t.id} className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${config.bg}`}>
                    <Icon className={`w-5 h-5 ${config.color}`} />
                  </div>
                  <div>
                    <p className="font-medium text-text-primary capitalize">{t.description || t.type}</p>
                    <p className="text-sm text-text-secondary">{formatDate(t.created_at)}</p>
                  </div>
                </div>
                <p className={`font-bold ${config.color}`}>
                  {config.sign}{formatAmount(t.amount)}
                </p>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}