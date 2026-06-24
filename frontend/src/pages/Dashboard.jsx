import { useState, useEffect } from 'react';
import { 
  Zap, 
  Plus, 
  ArrowDown, 
  ArrowUp, 
  ArrowLeftRight, 
  UserPlus, 
  Settings,
  Users  // ← AJOUTÉ ICI !
} from 'lucide-react';
import StatCard from '../components/dashboard/StatCard.jsx';
import AccountList from '../components/dashboard/AccountList.jsx';
import RecentTransactions from '../components/dashboard/RecentTransactions.jsx';
import api from '../services/api.js';
import { useCurrency } from '../context/CurrencyContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const [stats, setStats] = useState({ totalBalance: 0, activeAccounts: 0, totalTransactions: 0 });
  const { formatAmount } = useCurrency();
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const accounts = await api.get('/comptes');
      const totalBalance = accounts.data.reduce((sum, a) => sum + a.balance, 0);
      
      let totalTrans = 0;
      if (accounts.data[0]) {
        const trans = await api.get(`/transactions/${accounts.data[0].id}/historique`);
        totalTrans = trans.data.length;
      }

      setStats({
        totalBalance,
        activeAccounts: accounts.data.filter(a => a.status === 'actif').length,
        totalTransactions: totalTrans
      });
    } catch (err) {
      console.error('Erreur stats:', err);
    }
  };

  const quickActions = [
    { icon: ArrowDown, label: 'Dépôt', action: () => navigate('/app/transactions') },
    { icon: ArrowUp, label: 'Retrait', action: () => navigate('/app/transactions') },
    { icon: ArrowLeftRight, label: 'Transfert', action: () => navigate('/app/transferts') },
    { icon: Users, label: 'Virement', action: () => navigate('/app/transferts') }, // ← Users est maintenant importé !
    { icon: Plus, label: 'Nouveau compte', action: () => navigate('/app/comptes') },
    { icon: Settings, label: 'Paramètres', action: () => navigate('/app/parametres') },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-text-primary mb-1">
          Bienvenue, <span className="text-primary">{user?.full_name || user?.username || 'Utilisateur'}</span>
        </h1>
        <p className="text-text-secondary">Voici votre résumé financier du jour</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card bg-primary text-white">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <Zap className="w-6 h-6 text-white" />
            </div>
          </div>
          <h3 className="text-white/80 text-sm mb-1">Solde total</h3>
          <p className="text-3xl font-bold">{formatAmount(stats.totalBalance)}</p>
        </div>
        <StatCard 
          title="Comptes actifs" 
          amount={stats.activeAccounts.toString()} 
          type="income"
        />
        <StatCard 
          title="Transactions" 
          amount={stats.totalTransactions.toString()} 
          type="transactions"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AccountList />
        <RecentTransactions />
      </div>

      <div className="card">
        <h3 className="text-lg font-bold text-text-primary mb-6 flex items-center gap-2">
          <Zap className="w-5 h-5 text-primary" />
          Actions Rapides
        </h3>
        <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
          {quickActions.map((action, idx) => (
            <button
              key={idx}
              onClick={action.action}
              className="flex flex-col items-center gap-3 p-4 rounded-xl hover:bg-gray-50 transition-colors group"
            >
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
                <action.icon className="w-5 h-5 text-primary group-hover:text-white" />
              </div>
              <span className="text-sm font-medium text-text-secondary group-hover:text-primary">
                {action.label}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}