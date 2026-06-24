import { useState, useEffect } from 'react';  // ← AJOUTÉ useEffect ici !
import { X } from 'lucide-react';
import api from '../../services/api.js';

export default function DepositForm({ accountId, onClose, onSuccess }) {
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

    console.log('Envoi dépôt:', { accountId, amount: Number(amount), description });

    try {
      const res = await api.post(`/transactions/${accountId}/depot`, {
        amount: Number(amount),
        description: description || 'Dépôt'
      });
      console.log('Réponse dépôt:', res.data);
      onSuccess();
    } catch (err) {
      console.error('Erreur dépôt:', err);
      setError(err.response?.data?.error || 'Erreur lors du dépôt');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-text-primary">Effectuer un dépôt</h3>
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
              placeholder="Ex: Salaire"
            />
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Traitement...' : 'Confirmer le dépôt'}
          </button>
        </form>
      </div>
    </div>
  );
}