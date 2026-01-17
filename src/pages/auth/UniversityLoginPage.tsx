import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Phone, CheckCircle2, GraduationCap, Building2, ChevronsUpDown, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from '@/components/ui/command';
import { cn } from '@/lib/utils';
import { authService } from '@/api';
import { ROUTES } from '@/routes';
import { toast } from 'sonner';

// Schema for university login form
const universityLoginSchema = z.object({
    phone: z.string().min(10, 'Please enter a valid phone number').max(10, 'Phone number must be 10 digits'),
    universityCode: z.string().min(1, 'Please select a university'),
    acceptTerms: z.boolean().refine(val => val === true, 'Please accept the Terms & Conditions'),
});

type UniversityLoginFormData = z.infer<typeof universityLoginSchema>;

interface University {
    Id: string;
    Code: string;
    Name: string;
    Logo: string | null;
}

const UniversityLoginPage = () => {
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    const [universities, setUniversities] = useState<University[]>([]);
    const [isLoadingUniversities, setIsLoadingUniversities] = useState(true);
    const [comboboxOpen, setComboboxOpen] = useState(false);
    const countryCode = '91'; // India

    const {
        register,
        handleSubmit,
        setValue,
        watch,
        formState: { errors },
    } = useForm<UniversityLoginFormData>({
        resolver: zodResolver(universityLoginSchema),
        defaultValues: {
            phone: '',
            universityCode: '',
            acceptTerms: false,
        },
    });

    const acceptTerms = watch('acceptTerms');
    const selectedUniversityCode = watch('universityCode');

    // Fetch universities on mount
    useEffect(() => {
        const fetchUniversities = async () => {
            try {
                const response = await authService.getUniversities();
                if (response.success && response.payload) {
                    setUniversities(response.payload);
                } else {
                    toast.error('Failed to load universities');
                }
            } catch (error) {
                console.error('Error fetching universities:', error);
                toast.error('Failed to load universities');
            } finally {
                setIsLoadingUniversities(false);
            }
        };

        fetchUniversities();
    }, []);

    const onSubmit = async (data: UniversityLoginFormData) => {
        // Validate phone number
        const phoneRegex = /^[5-9][0-9]{9}$/;
        if (!phoneRegex.test(data.phone)) {
            toast.error('Please enter a valid phone number');
            return;
        }

        setIsLoading(true);

        try {
            // For development mode, skip OTP API and redirect directly
            if (import.meta.env.DEV && import.meta.env.VITE_SKIP_OTP === 'true') {
                const searchQuery = new URLSearchParams({
                    m: btoa(data.phone),
                    cd: btoa(countryCode),
                    uc: btoa(data.universityCode),
                });
                navigate(`${ROUTES.AUTH.OTP}?${searchQuery}`);
                return;
            }

            // Send OTP
            const response = await authService.sendOTP(countryCode, data.phone);
            if (response.success) {
                toast.success('OTP sent successfully to your WhatsApp!');

                // Navigate to OTP page with encoded phone, country code, and university code
                const searchQuery = new URLSearchParams({
                    m: btoa(data.phone),
                    cd: btoa(countryCode),
                    uc: btoa(data.universityCode), // University code for OTP verification
                });
                navigate(`${ROUTES.AUTH.OTP}?${searchQuery}`);
            } else {
                toast.error(response.errorMessage || 'Failed to send OTP');
            }
        } catch (error) {
            console.error('🎓 University Login: Error sending OTP', error);
            toast.error('An error occurred. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    // Get selected university details for display
    const selectedUniversity = universities.find(u => u.Code === selectedUniversityCode);

    return (
        <div className="space-y-6">
            {/* Mobile logo */}
            <div className="lg:hidden text-center mb-8">
                <h1 className="text-3xl font-bold text-primary">AcceleratorX</h1>
                <p className="text-muted-foreground mt-1">University Portal</p>
            </div>

            <Card className="border-0 shadow-none lg:border lg:shadow-sm">
                <CardHeader className="space-y-1">
                    <div className="flex items-center gap-2">
                        <GraduationCap className="h-6 w-6 text-primary" />
                        <CardTitle className="text-2xl">University Login</CardTitle>
                    </div>
                    <CardDescription>
                        Login with your university credentials to access exclusive courses and resources
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                        {/* University Selection - Combobox */}
                        <div className="space-y-2">
                            <Label htmlFor="university">Select University</Label>
                            <Popover open={comboboxOpen} onOpenChange={setComboboxOpen}>
                                <PopoverTrigger asChild>
                                    <Button
                                        variant="outline"
                                        role="combobox"
                                        aria-expanded={comboboxOpen}
                                        className="w-full justify-between font-normal"
                                        disabled={isLoadingUniversities}
                                    >
                                        {isLoadingUniversities ? (
                                            <span className="text-muted-foreground">Loading universities...</span>
                                        ) : selectedUniversity ? (
                                            <div className="flex items-center gap-2">
                                                {selectedUniversity.Logo ? (
                                                    <img
                                                        src={selectedUniversity.Logo}
                                                        alt=""
                                                        className="h-5 w-5 rounded object-contain"
                                                    />
                                                ) : (
                                                    <Building2 className="h-4 w-4 text-muted-foreground" />
                                                )}
                                                <span className="truncate">{selectedUniversity.Name}</span>
                                            </div>
                                        ) : (
                                            <span className="text-muted-foreground">Search and select your university...</span>
                                        )}
                                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
                                    <Command>
                                        <CommandInput placeholder="Search university..." />
                                        <CommandList>
                                            <CommandEmpty>No university found.</CommandEmpty>
                                            <CommandGroup>
                                                {universities.map((university) => (
                                                    <CommandItem
                                                        key={university.Id}
                                                        value={university.Name}
                                                        onSelect={() => {
                                                            setValue('universityCode', university.Code);
                                                            setComboboxOpen(false);
                                                        }}
                                                    >
                                                        <div className="flex items-center gap-2 flex-1">
                                                            {university.Logo ? (
                                                                <img
                                                                    src={university.Logo}
                                                                    alt=""
                                                                    className="h-5 w-5 rounded object-contain"
                                                                />
                                                            ) : (
                                                                <Building2 className="h-4 w-4 text-muted-foreground" />
                                                            )}
                                                            <span className="truncate">{university.Name}</span>
                                                        </div>
                                                        <Check
                                                            className={cn(
                                                                "ml-auto h-4 w-4",
                                                                selectedUniversityCode === university.Code
                                                                    ? "opacity-100"
                                                                    : "opacity-0"
                                                            )}
                                                        />
                                                    </CommandItem>
                                                ))}
                                            </CommandGroup>
                                        </CommandList>
                                    </Command>
                                </PopoverContent>
                            </Popover>
                            {errors.universityCode && (
                                <p className="text-sm text-destructive">{errors.universityCode.message}</p>
                            )}
                        </div>

                        {/* Phone */}
                        <div className="space-y-2">
                            <Label htmlFor="phone">Phone Number</Label>
                            <div className="relative">
                                <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center gap-1 text-muted-foreground">
                                    <Phone className="h-4 w-4" />
                                    <span className="text-sm font-medium">+91</span>
                                </div>
                                <Input
                                    id="phone"
                                    type="tel"
                                    placeholder="9876543210"
                                    className="pl-20"
                                    maxLength={10}
                                    {...register('phone')}
                                />
                            </div>
                            {errors.phone && (
                                <p className="text-sm text-destructive">{errors.phone.message}</p>
                            )}
                        </div>

                        {/* Terms & Conditions */}
                        <div className="flex items-start space-x-2">
                            <Checkbox
                                id="acceptTerms"
                                checked={acceptTerms}
                                onCheckedChange={(checked) => setValue('acceptTerms', checked as boolean)}
                            />
                            <div className="grid gap-1.5 leading-none">
                                <label
                                    htmlFor="acceptTerms"
                                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                                >
                                    I accept the Terms & Conditions
                                </label>
                                <p className="text-xs text-muted-foreground">
                                    By continuing, you agree to our{' '}
                                    <Link to="/terms" className="text-primary hover:underline">Terms of Service</Link>
                                    {' '}and{' '}
                                    <Link to="/privacy" className="text-primary hover:underline">Privacy Policy</Link>
                                </p>
                            </div>
                        </div>
                        {errors.acceptTerms && (
                            <p className="text-sm text-destructive">{errors.acceptTerms.message}</p>
                        )}

                        {/* Submit */}
                        <Button type="submit" className="w-full" disabled={isLoading || isLoadingUniversities}>
                            {isLoading ? (
                                <motion.div
                                    className="h-5 w-5 rounded-full border-2 border-primary-foreground border-t-transparent"
                                    animate={{ rotate: 360 }}
                                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                                />
                            ) : (
                                <>
                                    <CheckCircle2 className="mr-2 h-4 w-4" />
                                    Send OTP
                                </>
                            )}
                        </Button>
                    </form>

                    {/* Divider */}
                    <div className="relative my-6">
                        <div className="absolute inset-0 flex items-center">
                            <span className="w-full border-t" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-background px-2 text-muted-foreground">
                                Or
                            </span>
                        </div>
                    </div>

                    {/* Regular login link */}
                    <p className="text-center text-sm text-muted-foreground">
                        Not a university student?{' '}
                        <Link
                            to={ROUTES.AUTH.LOGIN}
                            className="font-medium text-primary hover:underline"
                        >
                            Login here
                        </Link>
                    </p>
                </CardContent>
            </Card>
        </div>
    );
};

export default UniversityLoginPage;
