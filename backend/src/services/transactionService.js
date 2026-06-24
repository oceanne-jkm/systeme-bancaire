import { Transaction } from '../models/Transaction.js';
import { Account } from '../models/Account.js';
import { all } from '../config/database.js';

export class TransactionService {
  static async getRecentTransactions(userId, limit = 20) {
    return Transaction.findByUser(userId, limit);
  }

  static async getAccountTransactions(accountId) {
    return Transaction.findByAccount(accountId);
  }

  static async getTransactionStats(userId) {
    const stats = await all(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN type = 'depot' THEN amount ELSE 0 END) as totalDeposits,
        SUM(CASE WHEN type = 'retrait' THEN amount ELSE 0 END) as totalWithdrawals,
        SUM(CASE WHEN type = 'transfert' THEN amount ELSE 0 END) as totalTransfers
      FROM transactions t
      JOIN accounts a ON t.account_id = a.id
      WHERE a.user_id = ?
    `, [userId]);
    return stats[0];
  }
}