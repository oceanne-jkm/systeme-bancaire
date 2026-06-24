import { useState, useEffect } from 'react';
import { Plus, Trash2, Building2 } from 'lucide-react';
import api from '../services/api.js';

export default function Beneficiaries() {
  const [beneficiaries, setBeneficiaries] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', account_number: '', bank_name: '' });

  useEffect(() => {
    fetchBeneficiaries();
  }, []);

  const fetchBeneficiaries = async () => {
    const res = await api.get('/beneficiaires');
    setBeneficiaries(res.data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/beneficiaires', form);
      setForm({ name: '', account_number: '', bank_name: '' });
      setShowForm(false);
      fetchBeneficiaries();
    } catch (err) {
      alert(err.response?.data?.error);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer ce bénéficiaire ?')) return;
    await api.delete(`/beneficiaires/${id}`);
    fetchBeneficiaries();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-text-primary">Bénéficiaires</h2>
        <button onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-2">
          <Plus className="w-5 h-5" /> Ajouter
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {beneficiaries.map((b) => (
          <div key={b.id} className="card group">
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                <Building2 className="w-6 h-6 text-primary" />
              </div>
              <button 
                onClick={() => handleDelete(b.id)}
                className="p-2 text-danger hover:bg-danger/10 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            <h3 className="font-semibold text-text-primary">{b.name}</h3>
            <p className="text-sm text-text-secondary mt-1">{b.account_number}</p>
            {b.bank_name && <p className="text-xs text-text-secondary mt-1">{b.bank_name}</p>}
          </div>
        ))}
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl w-full max-w-md p-6">
            <h3 className="text-xl font-bold text-text-primary mb-6">Nouveau bénéficiaire</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input 
                placeholder="Nom" 
                value={form.name} 
                onChange={e => setForm({...form, name: e.target.value})} 
                className="input-field" 
                required 
              />
              <input 
                placeholder="Numéro de compte" 
                value={form.account_number} 
                onChange={e => setForm({...form, account_number: e.target.value})} 
                className="input-field" 
                required 
              />
              <input 
                placeholder="Banque (optionnel)" 
                value={form.bank_name} 
                onChange={e => setForm({...form, bank_name: e.target.value})} 
                className="input-field" 
              />
              <div className="flex gap-3">
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary flex-1">Annuler</button>
                <button type="submit" className="btn-primary flex-1">Ajouter</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}