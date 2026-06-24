import { useState, useEffect } from 'react';
import { Plus, Trash2, Eye } from 'lucide-react';
import CreateAccountModal from '../components/accounts/CreateAccountModal.jsx';
import api from '../services/api.js';
import { useCurrency } from '../context/CurrencyContext.jsx';

const accountTypes = [
  { value: 'courant', label: 'Courant', desc: 'Compte courant standard' },
  { value: 'epargne', label: 'Épargne', desc: 'Intérêts avantageux' },
  { value: 'professionnel', label: 'Professionnel', desc: 'Pour entreprises' },
  { value: 'joint', label: 'Joint', desc: 'Compte partagé' },
  { value: 'devise', label: 'Devise Étrangère', desc: 'EUR, USD, GBP' }
];

const accountTypeColors = {
  courant: 'bg-blue-50 text-blue-600',
  epargne: 'bg-green-50 text-green-600',
  professionnel: 'bg-purple-50 text-purple-600',
  joint: 'bg-orange-50 text-orange-600',
  devise: 'bg-yellow-50 text-yellow-600'
};

export default function Accounts() {
  const [accounts, setAccounts] = useState([]);
  const [showModal, setShowModal] = useState(false);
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
    } catch (err) {
      console.error('Erreur chargement comptes:', err);
      alert('Erreur lors du chargement des comptes');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce compte ?')) return;
    try {
      await api.delete(`/comptes/${id}`);
      fetchAccounts();
    } catch (err) {
      alert(err.response?.data?.error || 'Erreur lors de la suppression');
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64">Chargement...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-text-primary">Mes Comptes</h2>
        <button 
          onClick={() => setShowModal(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-5 h-5" /> Nouveau compte
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {accounts.map((account) => (
          <div key={account.id} className="card relative group">
            <div className="flex items-center justify-between mb-4">
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${accountTypeColors[account.account_type]}`}>
                {accountTypes.find(t => t.value === account.account_type)?.label || account.account_type}
              </span>
              {account.account_type !== 'courant' && (
                <button 
                  onClick={() => handleDelete(account.id)}
                  className="p-2 text-danger hover:bg-danger/10 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                  title="Supprimer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
            <p className="text-3xl font-bold text-text-primary mb-2">
              {formatAmount(account.balance)}
            </p>
            <p className="text-sm text-text-secondary mb-4">
              **** {account.account_number?.slice(-4) || '****'}
            </p>
            <div className="flex items-center gap-2 text-sm">
              <span className={`w-2 h-2 rounded-full ${account.status === 'actif' ? 'bg-success' : 'bg-gray-400'}`}></span>
              <span className="text-text-secondary capitalize">{account.status}</span>
            </div>
          </div>
        ))}
      </div>

      {accounts.length === 0 && (
        <div className="text-center py-12 text-text-secondary">
          Aucun compte trouvé. Créez votre premier compte !
        </div>
      )}

      {showModal && (
        <CreateAccountModal 
          onClose={() => setShowModal(false)} 
          onCreated={fetchAccounts}
        />
      )}
    </div>
  );
}