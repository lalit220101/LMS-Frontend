import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Phone, CheckCircle2, Mail, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { authService } from '@/api';
import { ROUTES } from '@/routes';
import { toast } from 'sonner';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

// Loose schema — per-field validation happens in onSubmit
const loginSchema = z.object({
  phone: z.string().optional(),
  email: z.string().optional(),
  acceptTerms: z.boolean().refine(val => val === true, 'Please accept the Terms & Conditions'),
});

type LoginFormData = z.infer<typeof loginSchema>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[5-9][0-9]{9}$/;

const LoginPage = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  // Always show both tabs — no env dependency
  const [authMethod, setAuthMethod] = useState<'phone' | 'email'>('phone');

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
    reset,
    clearErrors,
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      phone: '',
      email: '',
      acceptTerms: false,
    },
  });

  const acceptTerms = watch('acceptTerms');

  const handleTabChange = (value: string) => {
    setAuthMethod(value as 'phone' | 'email');
    reset({ phone: '', email: '', acceptTerms: acceptTerms });
    clearErrors();
  };

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);

    try {
      if (authMethod === 'phone') {
        const phone = data.phone?.trim() || '';
        if (!PHONE_REGEX.test(phone)) {
          toast.error('Please enter a valid 10-digit Indian phone number');
          setIsLoading(false);
          return;
        }

        const response = await authService.sendOTP('91', phone);
        if (response.success) {
          toast.success('OTP sent to your WhatsApp!');
          const requestId = response.payload?.requestId;
          const params: Record<string, string> = { m: btoa(phone), cd: btoa('91') };
          if (requestId) params.rid = btoa(requestId);
          navigate(`${ROUTES.AUTH.OTP}?${new URLSearchParams(params)}`);
        } else {
          toast.error(response.errorMessage || 'Failed to send OTP');
        }
      } else {
        const email = data.email?.trim() || '';
        if (!EMAIL_REGEX.test(email)) {
          toast.error('Please enter a valid email address');
          setIsLoading(false);
          return;
        }

        const response = await authService.sendEmailOTP(email);
        if (!response.success) {
          toast.error(response.errorMessage || 'Failed to send OTP to email');
          setIsLoading(false);
          return;
        }

        toast.success(`OTP sent to ${email}`);
        navigate(`${ROUTES.AUTH.OTP}?${new URLSearchParams({ e: btoa(email) })}`);
      }
    } catch (error) {
      console.error('🔐 Login: Error sending OTP', error);
      toast.error('An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Mobile logo */}
      <div className="lg:hidden text-center mb-8">
        <h1 className="text-3xl font-bold text-primary">AcceleratorX</h1>
        <p className="text-muted-foreground mt-1">Learning Management System</p>
      </div>

      <Card className="border-0 shadow-none bg-transparent py-6">
        <CardHeader className="space-y-1 px-0">
          <CardTitle className="text-3xl font-bold text-white">Sign In</CardTitle>
          <CardDescription className="text-gray-400">
            {authMethod === 'phone'
              ? 'Enter your phone number to receive an OTP on WhatsApp'
              : 'Enter your email address to receive a login OTP'}
          </CardDescription>
        </CardHeader>

        <CardContent className="px-0 space-y-6">
          {/* Auth Method Tabs — always shown */}
          <Tabs value={authMethod} onValueChange={handleTabChange} className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-white/10 p-1 rounded-xl">
              <TabsTrigger
                value="phone"
                className="flex items-center gap-2 rounded-lg data-[state=active]:bg-white/20 data-[state=active]:text-white text-gray-400 transition-all"
              >
                <Phone className="h-4 w-4" />
                Phone
              </TabsTrigger>
              <TabsTrigger
                value="email"
                className="flex items-center gap-2 rounded-lg data-[state=active]:bg-white/20 data-[state=active]:text-white text-gray-400 transition-all"
              >
                <Mail className="h-4 w-4" />
                Email
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {authMethod === 'phone' ? (
              <div className="space-y-2">
                <Label htmlFor="phone" className="text-gray-300 text-sm font-medium">
                  Phone Number
                </Label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center gap-1.5 text-gray-400 border-r border-white/10 pr-3">
                    <Phone className="h-4 w-4" />
                    <span className="text-sm font-medium">+91</span>
                  </div>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="9876543210"
                    className="pl-24 bg-white/5 border-white/10 text-white placeholder:text-gray-500 rounded-xl h-12 focus-visible:ring-primary/50 focus-visible:border-primary"
                    maxLength={10}
                    {...register('phone')}
                  />
                </div>
                {errors.phone && <p className="text-sm text-red-400">{errors.phone.message}</p>}
              </div>
            ) : (
              <div className="space-y-2">
                <Label htmlFor="email" className="text-gray-300 text-sm font-medium">
                  Email Address
                </Label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                    <Mail className="h-4 w-4" />
                  </div>
                  <Input
                    id="email"
                    type="email"
                    placeholder="johndoe@gmail.com"
                    className="pl-11 bg-white/5 border-white/10 text-white placeholder:text-gray-500 rounded-xl h-12 focus-visible:ring-primary/50 focus-visible:border-primary"
                    {...register('email')}
                  />
                </div>
                {errors.email && <p className="text-sm text-red-400">{errors.email.message}</p>}
              </div>
            )}

            {/* Terms & Conditions */}
            <div className="flex items-start space-x-2">
              <Checkbox
                id="acceptTerms"
                checked={acceptTerms}
                onCheckedChange={(checked) => setValue('acceptTerms', checked as boolean)}
                className="border-white/30 data-[state=checked]:bg-primary data-[state=checked]:border-primary mt-0.5"
              />
              <div className="grid gap-1.5 leading-none">
                <label
                  htmlFor="acceptTerms"
                  className="text-sm font-medium leading-none cursor-pointer text-gray-400"
                >
                  I accept the Terms & Conditions
                </label>
                <p className="text-xs text-gray-500">
                  By continuing, you agree to our{' '}
                  <Link to="/terms" className="text-primary hover:underline">Terms of Service</Link>
                  {' '}and{' '}
                  <Link to="/privacy" className="text-primary hover:underline">Privacy Policy</Link>
                </p>
              </div>
            </div>
            {errors.acceptTerms && (
              <p className="text-sm text-red-400">{errors.acceptTerms.message}</p>
            )}

            <Button
              type="submit"
              className="w-full h-12 rounded-xl text-base font-semibold"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Sending OTP...
                </>
              ) : (
                <>
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                  {authMethod === 'phone' ? 'Send OTP via WhatsApp' : 'Send OTP to Email'}
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default LoginPage;
