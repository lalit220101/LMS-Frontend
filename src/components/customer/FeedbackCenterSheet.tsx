import { useState, useEffect } from 'react';
import { MessageSquare, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FeedbackForm } from './FeedbackForm';
import { FeedbackList } from './FeedbackList';
import { FeedbackThreadView } from './FeedbackThreadView';

export const FeedbackCenterSheet = () => {
    const [open, setOpen] = useState(false);
    const [showHint, setShowHint] = useState(false);
    const [activeTab, setActiveTab] = useState('new');
    const [selectedFeedbackId, setSelectedFeedbackId] = useState<string | null>(null);

    useEffect(() => {
        // Show hint after 1 second on refresh/mount
        const timer = setTimeout(() => {
            setShowHint(true);
        }, 1000);

        return () => clearTimeout(timer);
    }, []);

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
        if (newOpen) {
            setShowHint(false); // Hide hint if user opens manually
        }
        // Reset state when closing
        if (!newOpen) {
            setSelectedFeedbackId(null);
            setActiveTab('new');
        }
    };

    return (
        <Sheet open={open} onOpenChange={handleOpenChange} >
            <Popover open={showHint} onOpenChange={setShowHint}>
                <PopoverTrigger asChild>
                    <SheetTrigger asChild>
                        <Button variant="ghost" size="icon" className="relative">
                            <MessageSquare className="h-5 w-5" />
                        </Button>
                    </SheetTrigger>
                </PopoverTrigger>
                <PopoverContent
                    side="bottom"
                    align="end"
                    className="w-64 p-3 bg-primary text-primary-foreground border-none shadow-lg animate-in fade-in zoom-in slide-in-from-top-2 duration-300"
                >
                    <div className="flex flex-col gap-1 relative">
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                setShowHint(false);
                            }}
                            className="absolute -right-1 -top-1 p-1 hover:bg-primary-foreground/10 rounded-full transition-colors"
                        >
                            <X className="h-3 w-3" />
                        </button>
                        <p className="text-sm font-semibold pr-4">Have questions or feedback?</p>
                        <p className="text-xs opacity-90">We'd love to hear from you! Click here to share your thoughts.</p>
                    </div>
                </PopoverContent>
            </Popover>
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
