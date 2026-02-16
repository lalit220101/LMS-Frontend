import { useState } from 'react';
import { MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FeedbackForm } from './FeedbackForm';
import { FeedbackList } from './FeedbackList';
import { FeedbackThreadView } from './FeedbackThreadView';

export const FeedbackCenterSheet = () => {
    const [open, setOpen] = useState(false);
    const [activeTab, setActiveTab] = useState('new');
    const [selectedFeedbackId, setSelectedFeedbackId] = useState<string | null>(null);

    const handleFeedbackSuccess = () => {
        // Switch to "My Feedback" tab after successful submission
        setActiveTab('my-feedback');
    };

    const handleSelectFeedback = (feedbackId: string) => {
        setSelectedFeedbackId(feedbackId);
    };

    const handleBackToList = () => {
        setSelectedFeedbackId(null);
    };

    const handleOpenChange = (newOpen: boolean) => {
        setOpen(newOpen);
        // Reset state when closing
        if (!newOpen) {
            setSelectedFeedbackId(null);
            setActiveTab('new');
        }
    };

    return (
        <Sheet open={open} onOpenChange={handleOpenChange} >
            <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                    <MessageSquare className="h-5 w-5" />
                </Button>
            </SheetTrigger>
            <SheetContent className="w-full sm:max-w-xl flex flex-col p-4">
                <SheetHeader>
                    <SheetTitle>Feedback Center</SheetTitle>
                    <SheetDescription>
                        Report issues, request features, or provide general feedback
                    </SheetDescription>
                </SheetHeader>

                {selectedFeedbackId ? (
                    <div className="flex-1 mt-6 overflow-hidden">
                        <FeedbackThreadView
                            feedbackId={selectedFeedbackId}
                            onBack={handleBackToList}
                        />
                    </div>
                ) : (
                    <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 mt-6 flex flex-col overflow-hidden">
                        <TabsList className="grid w-full grid-cols-2">
                            <TabsTrigger value="new">New Feedback</TabsTrigger>
                            <TabsTrigger value="my-feedback">My Feedback</TabsTrigger>
                        </TabsList>

                        <TabsContent value="new" className="flex-1 mt-4 overflow-auto">
                            <FeedbackForm onSuccess={handleFeedbackSuccess} />
                        </TabsContent>

                        <TabsContent value="my-feedback" className="flex-1 mt-4 overflow-hidden">
                            <FeedbackList onSelectFeedback={handleSelectFeedback} />
                        </TabsContent>
                    </Tabs>
                )}
            </SheetContent>
        </Sheet>
    );
};
