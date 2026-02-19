import { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Phone, CheckCircle2, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { authService } from '@/api';
import { ROUTES } from '@/routes';
import { toast } from 'sonner';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getAuthConfig } from '@/config/auth.config';

const loginSchema = z.object({
  phone: z.string().optional(),
  email: z.string().email('Please enter a valid email address').optional(),
  acceptTerms: z.boolean().refine(val => val === true, 'Please accept the Terms & Conditions'),
}).superRefine((data, ctx) => {
  if (!data.phone && !data.email) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Phone or Email is required",
      path: ["phone"]
    });
  }
});

type LoginFormData = z.infer<typeof loginSchema>;

const LoginPage = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  // Get auth configuration from environment
  const authConfig = useMemo(() => getAuthConfig(), []);
  const showTabs = authConfig.enablePhone && authConfig.enableEmail;

  const [authMethod, setAuthMethod] = useState<'phone' | 'email'>(authConfig.defaultMethod);

  // Synchronize authMethod if config forces a change or if current method is disabled
  useEffect(() => {
    if (authMethod === 'phone' && !authConfig.enablePhone) {
      setAuthMethod('email');
    } else if (authMethod === 'email' && !authConfig.enableEmail) {
      setAuthMethod('phone');
    }
  }, [authConfig, authMethod]);
  const countryCode = '91'; // India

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
    reset({
      phone: '',
      email: '',
      acceptTerms: acceptTerms
    });
    clearErrors();
  };

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);

    try {
      if (authMethod === 'phone') {
        // Validate phone number
        const phoneRegex = /^[5-9][0-9]{9}$/;
        if (!data.phone || !phoneRegex.test(data.phone)) {
          toast.error('Please enter a valid phone number');
          setIsLoading(false);
          return;
        }

        // For development mode, skip OTP API and redirect directly
        if (import.meta.env.DEV && import.meta.env.VITE_SKIP_OTP === 'true') {
          const searchQuery = new URLSearchParams({
            m: btoa(data.phone),
            cd: btoa(countryCode),
          });
          navigate(`${ROUTES.AUTH.OTP}?${searchQuery}`);
          return;
        }

        // Send OTP
        const response = await authService.sendOTP(countryCode, data.phone);
        if (response.success) {
          toast.success('OTP sent successfully to your WhatsApp!');

          // Navigate to OTP page with encoded phone and country code
          const searchQuery = new URLSearchParams({
            m: btoa(data.phone),
            cd: btoa(countryCode),
          });
          navigate(`${ROUTES.AUTH.OTP}?${searchQuery}`);
        } else {
          toast.error(response.errorMessage || 'Failed to send OTP');
        }
      } else {
        // Email Auth Flow
        if (!data.email) {
          toast.error('Please enter a valid email');
          setIsLoading(false);
          return;
        }

        // For development mode, skip OTP API and redirect directly
        // if (import.meta.env.DEV && import.meta.env.VITE_SKIP_OTP === 'true') {
        //   const searchQuery = new URLSearchParams({
        //     e: btoa(data.email),
        //   });
        //   navigate(`${ROUTES.AUTH.OTP}?${searchQuery}`);
        //   return;
        // }

        // Send OTP to email
        const response = await authService.sendEmailOTP(data.email);

        if (!response.success) {
          toast.error(response.errorMessage || 'Failed to send OTP');
          setIsLoading(false);
          return;
        }

        toast.success(`OTP sent to ${data.email}`);
        const searchQuery = new URLSearchParams({
          e: btoa(data.email),
        });
        navigate(`${ROUTES.AUTH.OTP}?${searchQuery}`);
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
              : 'Login to your LMS to access exclusive content that industry leaders has to offer.'}
          </CardDescription>
        </CardHeader>
        <CardContent className="px-0">
          {/* Only show tabs if both methods are enabled */}
          {showTabs && (
            <Tabs defaultValue={authConfig.defaultMethod} value={authMethod} onValueChange={handleTabChange} className="w-full mb-6">
              <TabsList className="grid w-full grid-cols-2 bg-white/10 text-gray-400">
                {authConfig.enablePhone &&
                  <TabsTrigger value="phone" className="data-[state=active]:bg-white/20 data-[state=active]:text-white">Phone</TabsTrigger>
                }
                {authConfig.enableEmail &&
                  <TabsTrigger value="email" className="data-[state=active]:bg-white/20 data-[state=active]:text-white">Email</TabsTrigger>
                }
              </TabsList>
            </Tabs>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {authMethod === 'phone' ? (
              /* Phone */
              <div className="space-y-2">
                <Label htmlFor="phone" className="text-gray-300">Phone Number</Label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center gap-1 text-gray-400">
                    <Phone className="h-4 w-4" />
                    <span className="text-sm font-medium">+91</span>
                  </div>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="9876543210"
                    className="pl-20 bg-white/5 border-white/10 text-white placeholder:text-gray-500 focus-visible:ring-primary/50 focus-visible:border-primary"
                    maxLength={10}
                    {...register('phone')}
                  />
                </div>
                {errors.phone && (
                  <p className="text-sm text-red-400">{errors.phone.message}</p>
                )}
              </div>
            ) : (
              /* Email */
              <div className="space-y-2">
                <Label htmlFor="email" className="text-gray-300">Email Address</Label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center gap-1 text-gray-400">
                    <Mail className="h-4 w-4" />
                  </div>
                  <Input
                    id="email"
                    type="email"
                    placeholder="johndoe@gmail.com"
                    className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-gray-500 rounded-full h-12 focus-visible:ring-primary/50 focus-visible:border-primary"
                    {...register('email')}
                  />
                </div>
                {errors.email && (
                  <p className="text-sm text-red-400">{errors.email.message}</p>
                )}
              </div>
            )}
            {/* Password Field Placeholder (if needed based on screenshot, but logic uses OTP) */}
            {/* Note: Screenshot showed Password field, but logic is all OTP based. Staying with OTP logic as per code. */}

            {/* Terms & Conditions */}
            <div className="flex items-start space-x-2">
              <Checkbox
                id="acceptTerms"
                checked={acceptTerms}
                onCheckedChange={(checked) => setValue('acceptTerms', checked as boolean)}
                className="border-white/30 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
              />
              <div className="grid gap-1.5 leading-none">
                <label
                  htmlFor="acceptTerms"
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer text-gray-400"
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

            {/* Submit */}
            <Button type="submit" className="w-full" disabled={isLoading}>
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
          {/* <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">
                Or
              </span>
            </div>
          </div> */}

          {/* Mentor login link */}
          {/* <p className="text-center text-sm text-muted-foreground">
            Are you a mentor?{' '}
            <Link
              to="/mentor/login"
              className="font-medium text-primary hover:underline"
            >
              Login here
            </Link>
          </p> */}

          {/* University login link */}
          {/* <p className="text-center text-sm text-muted-foreground mt-2">
            University Student?{' '}
            <Link
              to={ROUTES.AUTH.UNIVERSITY_LOGIN}
              className="font-medium text-primary hover:underline"
            >
              Login with your university
            </Link>
          </p> */}
        </CardContent>
      </Card>
    </div>
  );
};

export default LoginPage;
