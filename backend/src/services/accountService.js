import { Account } from '../models/Account.js';
import { Transaction } from '../models/Transaction.js';

export class AccountService {
  static async createAccount(userId, accountType, currency = 'XOF') {
    const validTypes = ['courant', 'epargne', 'professionnel', 'joint', 'devise'];
    if (!validTypes.includes(accountType)) {
      throw new Error('Type de compte invalide');
    }
    return Account.create({ user_id: userId, account_type: accountType, currency });
  }

  static async deposit(accountId, amount, description = 'Dépôt') {
    if (amount <= 0) throw new Error('Le montant doit être supérieur à 0');
    const account = await Account.findById(accountId);
    if (!account) throw new Error('Compte non trouvé');
    if (account.status !== 'actif') throw new Error('Compte inactif');
    
    await Account.updateBalance(accountId, amount);
    return Transaction.create({
      account_id: accountId,
      type: 'depot',
      amount,
      description
    });
  }

  static async withdraw(accountId, amount, description = 'Retrait') {
    if (amount <= 0) throw new Error('Le montant doit être supérieur à 0');
    const account = await Account.findById(accountId);
    if (!account) throw new Error('Compte non trouvé');
    if (account.balance < amount) throw new Error('Solde insuffisant');
    
    await Account.updateBalance(accountId, -amount);
    return Transaction.create({
      account_id: accountId,
      type: 'retrait',
      amount,
      description
    });
  }

  static async transfer(fromAccountId, toAccountId, amount, description = 'Transfert') {
    if (amount <= 0) throw new Error('Le montant doit être supérieur à 0');
    if (fromAccountId === toAccountId) throw new Error('Transfert impossible sur le même compte');
    
    const from = await Account.findById(fromAccountId);
    const to = await Account.findById(toAccountId);
    
    if (!from || !to) throw new Error('Compte non trouvé');
    if (from.balance < amount) throw new Error('Solde insuffisant');
    
    await Account.updateBalance(fromAccountId, -amount);
    await Account.updateBalance(toAccountId, amount);
    
    return Transaction.create({
      account_id: fromAccountId,
      type: 'transfert',
      amount,
      description,
      beneficiary_account_id: toAccountId
    });
  }
}