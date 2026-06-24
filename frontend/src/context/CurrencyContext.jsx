import { createContext, useState, useContext } from 'react';

const CurrencyContext = createContext(null);

const CURRENCIES = {
  XOF: { symbol: 'FCFA', rate: 1, name: 'Franc CFA' },
  EUR: { symbol: '€', rate: 0.00152, name: 'Euro' },
  USD: { symbol: '$', rate: 0.00165, name: 'Dollar US' },
  GBP: { symbol: '£', rate: 0.00129, name: 'Livre Sterling' }
};

export function CurrencyProvider({ children }) {
  const [currency, setCurrency] = useState('XOF');

  const formatAmount = (amountXOF) => {
    const curr = CURRENCIES[currency];
    const converted = amountXOF * curr.rate;
    return `${converted.toLocaleString('fr-FR', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} ${curr.symbol}`;
  };

  const formatXOF = (amount) => {
    return `${amount.toLocaleString('fr-FR')} FCFA`;
  };

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, formatAmount, formatXOF, CURRENCIES }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export const useCurrency = () => useContext(CurrencyContext);