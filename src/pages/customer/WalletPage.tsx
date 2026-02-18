import { motion } from 'motion/react';
import { useQuery } from '@tanstack/react-query';
import { Wallet, ArrowUpRight, ArrowDownLeft, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { PageHeader, EmptyState } from '@/components/common';
import { walletService } from '@/api';

const WalletPage = () => {
  const { data: wallet, isLoading } = useQuery({
    queryKey: ['wallet'],
    queryFn: async () => {
      const response = await walletService.getWallet();
      // Handle potential unwrapped response
      return (response.payload || response) as any;
    },
  });

  const { data: transactionsData, isLoading: transactionsLoading } = useQuery({
    queryKey: ['wallet-transactions'],
    queryFn: async () => {
      const response = await walletService.getTransactions();
      // Handle paginated response structure: payload.data contains the array
      // Also handle potential unwrapped response
      const payload = (response.payload || response) as any;
      return {
        transactions: Array.isArray(payload) ? payload : (payload?.data || []),
        pagination: payload?.pagination
      };
    },
  });

  const transactions = transactionsData?.transactions || [];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32" />
        <Skeleton className="h-64" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl py-20 mx-auto">
      <PageHeader
        title="Wallet"
        description="Manage your wallet and transactions"
      >
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Add Money
        </Button>
      </PageHeader>

      {/* Balance Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className="bg-linear-to-br from-primary to-primary/80 text-primary-foreground">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-80">Available Balance</p>
                <p className="text-3xl font-bold">{wallet?.Balance || wallet?.balance || 0} Coins</p>
              </div>
              <Wallet className="h-12 w-12 opacity-80" />
            </div>
            <div className="flex gap-4 mt-4">
              <div>
                <p className="text-xs opacity-60">Coins</p>
                <p className="font-semibold">{wallet?.Coins || wallet?.coins || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Transactions */}
      <Card className='p-4'>
        <CardHeader>
          <CardTitle>Recent Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          {transactionsLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-16" />
              ))}
            </div>
          ) : transactions && transactions.length > 0 ? (
            <div className="space-y-4">
              {transactions.map((tx: any, index: number) => {
                const isCredit = (tx.Type || tx.type || '').toUpperCase() === 'CREDIT';
                const amount = tx.Coins || tx.Amount || tx.amount || 0;
                const date = tx.CreatedDate || tx.createdAt;
                const description = tx.Description || tx.description;
                const id = tx.Id || tx.id;

                return (
                  <motion.div
                    key={id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="flex items-center justify-between p-3 rounded-lg hover:bg-muted transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-full ${isCredit ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                        {isCredit ? (
                          <ArrowDownLeft className="h-4 w-4" />
                        ) : (
                          <ArrowUpRight className="h-4 w-4" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium">{description}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(date).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <p className={`font-semibold ${isCredit ? 'text-green-600' : 'text-red-600'}`}>
                      {isCredit ? '+' : '-'}{amount} Coins
                    </p>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <EmptyState
              icon={<Wallet className="h-8 w-8" />}
              title="No transactions yet"
              description="Your transaction history will appear here"
              size="sm"
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default WalletPage;
