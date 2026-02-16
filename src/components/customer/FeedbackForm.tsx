import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
    Field,
    FieldDescription,
    FieldError,
    FieldGroup,
    FieldLabel,
} from '@/components/ui/field';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useCreateFeedback } from '@/hooks/useFeedback';
import { Loader2 } from 'lucide-react';

const feedbackFormSchema = z.object({
    Title: z.string().min(3, 'Title must be at least 3 characters').max(100, 'Title is too long').optional(),
    Message: z.string().min(10, 'Message must be at least 10 characters').max(1000, 'Message is too long'),
    Category: z.enum(['BUG', 'FEATURE_REQUEST', 'GENERAL', 'COMPLAINT', 'SUGGESTION']),
    Severity: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).optional(),
    Rating: z.number().min(1).max(5).optional(),
});

type FeedbackFormValues = z.infer<typeof feedbackFormSchema>;

interface FeedbackFormProps {
    onSuccess?: () => void;
}

export const FeedbackForm = ({ onSuccess }: FeedbackFormProps) => {
    const createFeedback = useCreateFeedback();

    const {
        register,
        handleSubmit,
        formState: { errors },
        reset,
        setValue,
        watch,
    } = useForm<FeedbackFormValues>({
        resolver: zodResolver(feedbackFormSchema),
        defaultValues: {
            Title: '',
            Message: '',
            Category: 'GENERAL',
        },
    });

    const category = watch('Category');
    const severity = watch('Severity');

    const onSubmit = async (data: FeedbackFormValues) => {
        try {
            // Clean up empty optional fields
            const payload = {
                ...data,
                Title: data.Title || undefined,
                Severity: data.Severity || undefined,
            };
            await createFeedback.mutateAsync(payload);
            reset();
            onSuccess?.();
        } catch (error) {
            // Error is handled by the mutation hook
            console.error('Failed to submit feedback:', error);
        }
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)}>
            <FieldGroup>
                <Field data-invalid={!!errors.Category}>
                    <FieldLabel htmlFor="category">Category *</FieldLabel>
                    <Select
                        value={category}
                        onValueChange={(value) => setValue('Category', value as any)}
                    >
                        <SelectTrigger id="category">
                            <SelectValue placeholder="Select a category" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="BUG">Bug Report</SelectItem>
                            <SelectItem value="FEATURE_REQUEST">Feature Request</SelectItem>
                            <SelectItem value="GENERAL">General Feedback</SelectItem>
                            <SelectItem value="COMPLAINT">Complaint</SelectItem>
                            <SelectItem value="SUGGESTION">Suggestion</SelectItem>
                        </SelectContent>
                    </Select>
                    <FieldError errors={errors.Category ? [errors.Category] : undefined} />
                </Field>

                <Field data-invalid={!!errors.Title}>
                    <FieldLabel htmlFor="title">Title (Optional)</FieldLabel>
                    <Input
                        id="title"
                        placeholder="Brief summary of your feedback"
                        {...register('Title')}
                    />
                    <FieldError errors={errors.Title ? [errors.Title] : undefined} />
                </Field>

                <Field data-invalid={!!errors.Message}>
                    <FieldLabel htmlFor="message">Message *</FieldLabel>
                    <Textarea
                        id="message"
                        placeholder="Describe your feedback in detail..."
                        className="min-h-[120px] resize-none"
                        {...register('Message')}
                    />
                    <FieldDescription>
                        Please provide as much detail as possible to help us understand your feedback.
                    </FieldDescription>
                    <FieldError errors={errors.Message ? [errors.Message] : undefined} />
                </Field>

                <Field data-invalid={!!errors.Severity}>
                    <FieldLabel htmlFor="severity">Severity (Optional)</FieldLabel>
                    <Select
                        value={severity || undefined}
                        onValueChange={(value) => setValue('Severity', value as any)}
                    >
                        <SelectTrigger id="severity">
                            <SelectValue placeholder="Select severity" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="LOW">Low</SelectItem>
                            <SelectItem value="MEDIUM">Medium</SelectItem>
                            <SelectItem value="HIGH">High</SelectItem>
                            <SelectItem value="CRITICAL">Critical</SelectItem>
                        </SelectContent>
                    </Select>
                    <FieldDescription>How urgent is this feedback?</FieldDescription>
                    <FieldError errors={errors.Severity ? [errors.Severity] : undefined} />
                </Field>

                <Button type="submit" className="w-full" disabled={createFeedback.isPending}>
                    {createFeedback.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Submit Feedback
                </Button>
            </FieldGroup>
        </form>
    );
};
