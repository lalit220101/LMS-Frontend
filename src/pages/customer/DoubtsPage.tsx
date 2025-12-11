import { useState } from 'react';
import { motion } from 'motion/react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MessageCircle, Plus, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { PageHeader, EmptyState } from '@/components/common';
import { doubtsService } from '@/api';
import { toast } from 'sonner';
import type { Doubt } from '@/types';

type TabValue = 'all' | 'open' | 'resolved';

const DoubtsPage = () => {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<TabValue>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newDoubt, setNewDoubt] = useState({ title: '', description: '' });

  const { data: doubts, isLoading } = useQuery({
    queryKey: ['doubts', activeTab],
    queryFn: async () => {
      const response = await doubtsService.getDoubts(
        activeTab === 'all' ? undefined : { status: activeTab }
      );
      return response.payload || [];
    },
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      const response = await doubtsService.createDoubt(newDoubt);
      return response;
    },
    onSuccess: () => {
      toast.success('Doubt raised successfully!');
      queryClient.invalidateQueries({ queryKey: ['doubts'] });
      setIsDialogOpen(false);
      setNewDoubt({ title: '', description: '' });
    },
    onError: () => {
      toast.error('Failed to raise doubt');
    },
  });

  const filteredDoubts = doubts?.filter((doubt: Doubt) =>
    doubt.title.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const handleSubmit = () => {
    if (!newDoubt.title.trim()) {
      toast.error('Please enter a title');
      return;
    }
    createMutation.mutate();
  };

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Doubts"
        description="Ask questions and get help from mentors"
      >
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Raise Doubt
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Raise a New Doubt</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  placeholder="Enter your doubt title"
                  value={newDoubt.title}
                  onChange={(e) => setNewDoubt({ ...newDoubt, title: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Describe your doubt in detail..."
                  value={newDoubt.description}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => 
                    setNewDoubt({ ...newDoubt, description: e.target.value })
                  }
                  rows={4}
                />
              </div>
              <Button 
                onClick={handleSubmit} 
                disabled={createMutation.isPending}
                className="w-full"
              >
                {createMutation.isPending ? 'Submitting...' : 'Submit Doubt'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </PageHeader>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as TabValue)}>
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="open">Open</TabsTrigger>
            <TabsTrigger value="resolved">Resolved</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="relative w-full sm:w-64">
          <Input
            placeholder="Search doubts..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        </div>
      </div>

      {/* Doubts List */}
      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      ) : filteredDoubts.length > 0 ? (
        <motion.div 
          className="space-y-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          {filteredDoubts.map((doubt: Doubt, index: number) => (
            <motion.div
              key={doubt.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-medium truncate">{doubt.title}</h3>
                        <Badge variant={doubt.status === 'resolved' ? 'default' : 'secondary'}>
                          {doubt.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {doubt.description}
                      </p>
                      <p className="text-xs text-muted-foreground mt-2">
                        Asked on {new Date(doubt.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <MessageCircle className="h-4 w-4 text-muted-foreground" />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      ) : (
        <EmptyState
          icon={<MessageCircle className="h-8 w-8" />}
          title="No doubts found"
          description={
            searchQuery 
              ? "Try adjusting your search query" 
              : "Ask your first doubt and get help from mentors"
          }
          action={
            !searchQuery 
              ? { label: 'Raise a Doubt', onClick: () => setIsDialogOpen(true) }
              : { label: 'Clear search', onClick: () => setSearchQuery('') }
          }
        />
      )}
    </div>
  );
};

export default DoubtsPage;
