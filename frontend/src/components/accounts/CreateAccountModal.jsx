import { useState } from 'react';
import { X } from 'lucide-react';
import api from '../../services/api.js';

const accountTypes = [
  { value: 'epargne', label: 'Épargne', desc: 'Intérêts avantageux' },
  { value: 'professionnel', label: 'Professionnel', desc: 'Pour entreprises' },
  { value: 'joint', label: 'Joint', desc: 'Compte partagé' },
  { value: 'devise', label: 'Devise Étrangère', desc: 'EUR, USD, GBP' }
];

const currencies = ['XOF', 'EUR', 'USD', 'GBP'];

export default function CreateAccountModal({ onClose, onCreated }) {
  const [type, setType] = useState('epargne');
  const [currency, setCurrency] = useState('XOF');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/comptes', { account_type: type, currency });
      onCreated();
      onClose();
    } catch (err) {
      alert(err.response?.data?.error || 'Erreur');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-text-primary">Nouveau Compte</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">Type de compte</label>
            <div className="grid grid-cols-2 gap-3">
              {accountTypes.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => setType(t.value)}
                  className={`p-4 rounded-xl border-2 text-left transition-all ${
                    type === t.value 
                      ? 'border-primary bg-primary/5' 
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <p className="font-semibold text-text-primary">{t.label}</p>
                  <p className="text-xs text-text-secondary mt-1">{t.desc}</p>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">Devise</label>
            <select 
              value={currency} 
              onChange={(e) => setCurrency(e.target.value)}
              className="input-field"
            >
              {currencies.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="btn-primary w-full"
          >
            {loading ? 'Création...' : 'Créer le compte'}
          </button>
        </form>
      </div>
    </div>
  );
}