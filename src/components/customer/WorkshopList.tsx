import { useEffect, useState } from 'react';
import { WorkshopService } from '@/api/services/workshop.service';

import { WorkshopCard } from '@/components/cards/WorkshopCard';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import type { Workshop } from '@/types';

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function WorkshopList() {
    const [workshops, setWorkshops] = useState<Workshop[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);
    const [activeTab, setActiveTab] = useState<'UPCOMING' | 'COMPLETED'>('UPCOMING');

    const fetchWorkshops = async (pageNum: number, status: 'UPCOMING' | 'COMPLETED') => {
        try {
            setLoading(true);
            const sortDir = status === 'UPCOMING' ? 'ASC' : 'DESC';
            const data = await WorkshopService.getWorkshops(pageNum, 9, status, 'liveDate', sortDir);

            if (pageNum === 1) {
                setWorkshops(data.workshops);
            } else {
                setWorkshops(prev => [...prev, ...data.workshops]);
            }

            setHasMore(data.pagination.hasNext);
        } catch (error) {
            console.error('Failed to fetch workshops:', error);
            toast.error('Failed to load workshops');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchWorkshops(1, activeTab);
    }, [activeTab]);

    const handleTabChange = (value: string) => {
        const newStatus = value as 'UPCOMING' | 'COMPLETED';
        setActiveTab(newStatus);
        setPage(1);
        setWorkshops([]); // Clear current list before fetching new
    };

    const handleLoadMore = () => {
        const nextPage = page + 1;
        setPage(nextPage);
        fetchWorkshops(nextPage, activeTab);
    };

    return (
        <div className="space-y-8">
            <Tabs defaultValue="UPCOMING" className="w-full" onValueChange={handleTabChange}>
                <div className="flex items-start justify-start mb-8">
                    <TabsList className="grid w-full max-w-[400px] grid-cols-2">
                        <TabsTrigger value="UPCOMING">Upcoming Workshops</TabsTrigger>
                        <TabsTrigger value="COMPLETED">Past Workshops</TabsTrigger>
                    </TabsList>
                </div>

                {loading && page === 1 ? (
                    <div className="flex justify-center items-center min-h-[400px]">
                        <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    </div>
                ) : workshops.length === 0 ? (
                    <div className="text-center py-12">
                        <h3 className="text-xl font-semibold text-muted-foreground">
                            {activeTab === 'UPCOMING' ? 'No upcoming workshops found' : 'No past workshops found'}
                        </h3>
                        <p className="text-muted-foreground mt-2">
                            {activeTab === 'UPCOMING' ? 'Check back later for new events!' : 'You have not attended any workshops yet.'}
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {workshops.map((workshop) => (
                            <WorkshopCard key={workshop.Id} workshop={workshop} />
                        ))}
                    </div>
                )}

                {hasMore && !loading && (
                    <div className="flex justify-center pt-4">
                        <Button
                            onClick={handleLoadMore}
                            variant="outline"
                            size="lg"
                        >
                            Load More
                        </Button>
                    </div>
                )}
                {loading && page > 1 && (
                    <div className="flex justify-center pt-4">
                        <Loader2 className="w-6 h-6 animate-spin text-primary" />
                    </div>
                )}
            </Tabs>
        </div>
    );
}
