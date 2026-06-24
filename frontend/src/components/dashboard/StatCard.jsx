import { TrendingUp, TrendingDown, Wallet, Activity } from 'lucide-react';

const icons = {
  balance: Wallet,
  income: TrendingUp,
  expense: TrendingDown,
  transactions: Activity
};

export default function StatCard({ title, amount, type, trend }) {
  const Icon = icons[type] || Wallet;
  
  return (
    <div className="card hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
          type === 'income' ? 'bg-success/10' :
          type === 'expense' ? 'bg-danger/10' :
          'bg-primary/10'
        }`}>
          <Icon className={`w-6 h-6 ${
            type === 'income' ? 'text-success' :
            type === 'expense' ? 'text-danger' :
            'text-primary'
          }`} />
        </div>
        {trend && (
          <span className={`text-sm font-medium ${
            trend > 0 ? 'text-success' : 'text-danger'
          }`}>
            {trend > 0 ? '+' : ''}{trend}%
          </span>
        )}
      </div>
      <h3 className="text-text-secondary text-sm mb-1">{title}</h3>
      <p className="text-2xl font-bold text-text-primary">{amount}</p>
    </div>
  );
}