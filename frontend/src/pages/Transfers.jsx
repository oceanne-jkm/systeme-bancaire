import { useState, useEffect } from 'react';
import { ArrowLeftRight, Users } from 'lucide-react';
import api from '../services/api.js';
import { useCurrency } from '../context/CurrencyContext.jsx';

export default function Transfers() {
  const [accounts, setAccounts] = useState([]);
  const [beneficiaries, setBeneficiaries] = useState([]);
  const [transferType, setTransferType] = useState('internal'); // 'internal' ou 'external'
  
  // Transfert interne
  const [fromAccount, setFromAccount] = useState('');
  const [toAccount, setToAccount] = useState('');
  
  // Transfert externe (vers bénéficiaire)
  const [fromAccountExt, setFromAccountExt] = useState('');
  const [beneficiaryId, setBeneficiaryId] = useState('');
  
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const { formatAmount } = useCurrency();

  useEffect(() => {
    fetchAccounts();
    fetchBeneficiaries();
  }, []);

  const fetchAccounts = async () => {
    const res = await api.get('/comptes');
    setAccounts(res.data);
    if (res.data[0]) {
      setFromAccount(res.data[0].id);
      setFromAccountExt(res.data[0].id);
      if (res.data[1]) setToAccount(res.data[1].id);
    }
  };

  const fetchBeneficiaries = async () => {
    const res = await api.get('/beneficiaires');
    setBeneficiaries(res.data);
    if (res.data[0]) setBeneficiaryId(res.data[0].id);
  };

  const handleInternalTransfer = async (e) => {
    e.preventDefault();
    if (fromAccount === toAccount) {
      alert('Sélectionnez des comptes différents');
      return;
    }
    setLoading(true);
    try {
      await api.post('/transferts/internal', {
        from_account_id: Number(fromAccount),
        to_account_id: Number(toAccount),
        amount: Number(amount),
        description: description || 'Transfert interne'
      });
      alert('Transfert effectué avec succès');
      setAmount('');
      setDescription('');
      fetchAccounts();
    } catch (err) {
      alert(err.response?.data?.error);
    } finally {
      setLoading(false);
    }
  };

  const handleExternalTransfer = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/transferts/external', {
        from_account_id: Number(fromAccountExt),
        beneficiary_id: Number(beneficiaryId),
        amount: Number(amount),
        description: description || 'Virement'
      });
      alert('Virement effectué avec succès');
      setAmount('');
      setDescription('');
      fetchAccounts();
    } catch (err) {
      alert(err.response?.data?.error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <h2 className="text-2xl font-bold text-text-primary mb-6">Transferts</h2>
      
      {/* Choix du type de transfert */}
      <div className="flex gap-4 mb-6">
        <button
          onClick={() => setTransferType('internal')}
          className={`flex-1 py-3 px-4 rounded-xl font-medium transition-colors ${
            transferType === 'internal' 
              ? 'bg-primary text-white' 
              : 'bg-white text-text-primary border border-gray-200'
          }`}
        >
          <ArrowLeftRight className="w-5 h-5 inline mr-2" />
          Entre mes comptes
        </button>
        <button
          onClick={() => setTransferType('external')}
          className={`flex-1 py-3 px-4 rounded-xl font-medium transition-colors ${
            transferType === 'external' 
              ? 'bg-primary text-white' 
              : 'bg-white text-text-primary border border-gray-200'
          }`}
        >
          <Users className="w-5 h-5 inline mr-2" />
          Vers un bénéficiaire
        </button>
      </div>

      {/* Transfert interne */}
      {transferType === 'internal' && (
        <div className="card">
          <h3 className="text-lg font-bold text-text-primary mb-4">Transfert entre comptes</h3>
          <form onSubmit={handleInternalTransfer} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-text-primary mb-2">Depuis</label>
              <select value={fromAccount} onChange={e => setFromAccount(e.target.value)} className="input-field">
                {accounts.map(a => (
                  <option key={a.id} value={a.id}>{a.account_number} - {formatAmount(a.balance)}</option>
                ))}
              </select>
            </div>

            <div className="flex justify-center">
              <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                <ArrowLeftRight className="w-5 h-5 text-primary" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-text-primary mb-2">Vers</label>
              <select value={toAccount} onChange={e => setToAccount(e.target.value)} className="input-field">
                {accounts.map(a => (
                  <option key={a.id} value={a.id}>{a.account_number} - {formatAmount(a.balance)}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-text-primary mb-2">Montant</label>
              <input type="number" value={amount} onChange={e => setAmount(e.target.value)} className="input-field" required min="1" />
            </div>

            <div>
              <label className="block text-sm font-medium text-text-primary mb-2">Description</label>
              <input value={description} onChange={e => setDescription(e.target.value)} className="input-field" placeholder="Ex: Épargne mensuelle" />
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? 'Traitement...' : 'Effectuer le transfert'}
            </button>
          </form>
        </div>
      )}

      {/* Transfert externe vers bénéficiaire */}
      {transferType === 'external' && (
        <div className="card">
          <h3 className="text-lg font-bold text-text-primary mb-4">Virement vers bénéficiaire</h3>
          
          {beneficiaries.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-text-secondary mb-4">Aucun bénéficiaire enregistré</p>
              <button 
                onClick={() => window.location.href = '/app/beneficiaires'}
                className="btn-primary"
              >
                Ajouter un bénéficiaire
              </button>
            </div>
          ) : (
            <form onSubmit={handleExternalTransfer} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-text-primary mb-2">Depuis mon compte</label>
                <select value={fromAccountExt} onChange={e => setFromAccountExt(e.target.value)} className="input-field">
                  {accounts.map(a => (
                    <option key={a.id} value={a.id}>{a.account_number} - {formatAmount(a.balance)}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-text-primary mb-2">Vers le bénéficiaire</label>
                <select value={beneficiaryId} onChange={e => setBeneficiaryId(e.target.value)} className="input-field">
                  {beneficiaries.map(b => (
                    <option key={b.id} value={b.id}>
                      {b.name} - {b.account_number} {b.bank_name ? `(${b.bank_name})` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-text-primary mb-2">Montant</label>
                <input type="number" value={amount} onChange={e => setAmount(e.target.value)} className="input-field" required min="1" />
              </div>

              <div>
                <label className="block text-sm font-medium text-text-primary mb-2">Motif (optionnel)</label>
                <input value={description} onChange={e => setDescription(e.target.value)} className="input-field" placeholder="Ex: Loyer, Facture..." />
              </div>

              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? 'Traitement...' : 'Effectuer le virement'}
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}