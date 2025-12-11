import { PageHeader, EmptyState } from '@/components/common';
import { CreditCard } from 'lucide-react';

const CheckoutPage = () => {
  return (
    <div className="space-y-6">
      <PageHeader 
        title="Checkout"
        description="Complete your purchase"
      />
      <EmptyState
        icon={<CreditCard className="h-8 w-8" />}
        title="Checkout"
        description="Payment integration coming soon"
      />
    </div>
  );
};

export default CheckoutPage;
