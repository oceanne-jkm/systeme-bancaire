import { useState, useEffect } from 'react';  // ← VÉRIFIEZ que useEffect est importé
import { X } from 'lucide-react';
import api from '../../services/api.js';

export default function WithdrawForm({ accountId, onClose, onSuccess }) {
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Fermer avec Escape
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await api.post(`/transactions/${accountId}/retrait`, {
        amount: Number(amount),
        description: description || 'Retrait'
      });
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.error || 'Erreur lors du retrait');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-text-primary">Effectuer un retrait</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        {error && (
          <div className="bg-danger/10 text-danger px-4 py-3 rounded-lg mb-4 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">Montant (FCFA)</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="input-field"
              placeholder="0"
              min="1"
              required
              autoFocus
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">Description</label>
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="input-field"
              placeholder="Ex: Retrait guichet"
            />
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full bg-danger hover:bg-red-600">
            {loading ? 'Traitement...' : 'Confirmer le retrait'}
          </button>
        </form>
      </div>
    </div>
  );
}