import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowLeft, Edit2, Loader2 } from 'lucide-react';
import { authService } from '@/api';
import { useAuthStore } from '@/store';
import { ROUTES } from '@/routes';
import { toast } from 'sonner';

const OTP_LENGTH = 6;
const RESEND_TIMER_SECONDS = 30;

const OtpPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login } = useAuthStore();
  
  // Decode phone and country code from URL params
  const encodedPhone = searchParams.get('m');
  const encodedCountryCode = searchParams.get('cd');
  const phone = encodedPhone ? atob(encodedPhone) : '';
  const countryCode = encodedCountryCode ? atob(encodedCountryCode) : '91';
  
  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [isLoading, setIsLoading] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [resendTimer, setResendTimer] = useState(RESEND_TIMER_SECONDS);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Redirect if no phone number in URL
  useEffect(() => {
    if (!phone || !countryCode) {
      console.log('📋 OTP Page: No phone/countryCode found, redirecting to login');
      navigate(ROUTES.AUTH.LOGIN);
    }
  }, [phone, countryCode, navigate]);

  // Resend timer countdown
  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer]);

  // Mask phone number for display (e.g., 98XXXXXX10)
  const maskPhoneNumber = useCallback(() => {
    if (!phone || phone.length < 10) return phone;
    return phone.substring(0, 2) + 'XXXXXX' + phone.substring(8, 10);
  }, [phone]);

  const handleChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);

    // Move to next input
    if (value && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-submit when all fields are filled
    if (newOtp.every((digit) => digit) && newOtp.join('').length === OTP_LENGTH) {
      handleVerifyOTP(newOtp.join(''));
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').slice(0, OTP_LENGTH);
    if (/^\d+$/.test(pastedData)) {
      const newOtp = pastedData.split('').concat(Array(OTP_LENGTH - pastedData.length).fill(''));
      setOtp(newOtp);
      if (pastedData.length === OTP_LENGTH) {
        handleVerifyOTP(pastedData);
      }
    }
  };

  const handleVerifyOTP = async (otpValue: string) => {
    if (!otpValue || otpValue.length !== OTP_LENGTH) {
      toast.error('Please enter a valid 6-digit OTP');
      return;
    }

    setIsVerifying(true);
    console.log('🔐 OTP Page: Starting verification process', { phone, otp: '******' });

    try {
      // For development mode, skip OTP verification
      if (import.meta.env.DEV && import.meta.env.VITE_SKIP_OTP === 'true') {
        console.log('🔐 OTP Page: Dev mode - skipping OTP verification');
        await fetchAuthTokens();
        return;
      }

      // Step 1: Verify OTP with external service
      console.log('🔐 OTP Page: Step 1 - Verifying OTP');
      const verifyResponse = await authService.verifyOTP(countryCode, phone, otpValue);
      console.log('🔐 OTP Page: OTP verification response', verifyResponse);

      if (verifyResponse.success) {
        // Step 2: After OTP verified, authenticate with backend
        await fetchAuthTokens();
      } else {
        toast.error(verifyResponse.errorMessage || 'OTP verification failed');
        setOtp(Array(OTP_LENGTH).fill(''));
        inputRefs.current[0]?.focus();
      }
    } catch (error) {
      console.error('🔐 OTP Page: Error during verification', error);
      toast.error('Something went wrong while verifying OTP');
      setOtp(Array(OTP_LENGTH).fill(''));
      inputRefs.current[0]?.focus();
    } finally {
      setIsVerifying(false);
    }
  };

  const fetchAuthTokens = async () => {
    console.log('🎫 OTP Page: Step 2 - Authenticating with backend');
    setIsLoading(true);

    try {
      // Call backend /auth/customer with Mobile and CallingCode
      const authResponse = await authService.authenticateCustomer(countryCode, phone);
      console.log('🎫 OTP Page: Auth response', authResponse);

      if (!authResponse.success || !authResponse.payload) {
        toast.error(authResponse.errorMessage || 'Authentication failed');
        setIsLoading(false);
        return;
      }

      const { CustId, Bearer } = authResponse.payload;
      console.log('🎫 OTP Page: Got CustId and Bearer', { CustId, hasBearer: !!Bearer });

      // Step 3: Fetch customer details and login
      await fetchUserDetailsAndLogin(CustId, Bearer);
    } catch (error) {
      console.error('🎫 OTP Page: Error authenticating', error);
      toast.error('Authentication failed. Please try again.');
      setIsLoading(false);
    }
  };

  const fetchUserDetailsAndLogin = async (custId: number, bearer: string) => {
    console.log('👤 OTP Page: Step 3 - Fetching customer details and logging in', { custId });

    try {
      const customerResponse = await authService.getCustomerDetails(custId);
      console.log('👤 OTP Page: Customer details response', customerResponse);

      if (!customerResponse.success || !customerResponse.payload) {
        toast.error(customerResponse.errorMessage || 'Failed to fetch user details');
        setIsLoading(false);
        return;
      }

      const customerInfo = customerResponse.payload;

      // Create user and customer objects
      const user = {
        id: custId,
        custId: custId,
        name: customerInfo.name,
        email: customerInfo.email,
        phone: customerInfo.phone,
        profilePicture: customerInfo.profileImageSrc || undefined,
        role: 'Customer' as const,
        isActive: customerInfo.isActive,
        createdAt: '',
        updatedAt: '',
      };

      const customer = {
        id: custId,
        custId: custId,
        name: customerInfo.name,
        email: customerInfo.email,
        phone: customerInfo.phone,
        profilePicture: customerInfo.profileImageSrc || undefined,
        isActive: customerInfo.isActive,
        createdAt: '',
        updatedAt: '',
      };

      // Login using auth store (this will store in cookies)
      await login({
        user,
        customer,
        accessToken: bearer,
        refreshToken: '',
        role: 'Customer',
      });

      console.log('✅ OTP Page: Login complete, cookies set');
      
      // Verify cookies were set
      const { getAuthCookie } = await import('@/utils/cookies');
      const storedToken = await getAuthCookie('AUTH_TOKEN');
      console.log('🔍 OTP Page: Verifying stored token', { hasToken: !!storedToken });

      toast.success('Login successful!');
      console.log('✅ OTP Page: Redirecting to dashboard');
      navigate(ROUTES.CUSTOMER.DASHBOARD);
    } catch (error) {
      console.error('👤 OTP Page: Error fetching user details', error);
      toast.error('Failed to fetch user details');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOTP = async () => {
    console.log('🔄 OTP Page: Resending OTP');
    
    try {
      const response = await authService.sendOTP(countryCode, phone);
      
      if (response.success) {
        toast.success('OTP sent successfully!');
        setResendTimer(RESEND_TIMER_SECONDS);
        setOtp(Array(OTP_LENGTH).fill(''));
        inputRefs.current[0]?.focus();
      } else {
        toast.error(response.errorMessage || 'Failed to resend OTP');
      }
    } catch (error) {
      console.error('🔄 OTP Page: Error resending OTP', error);
      toast.error('Failed to resend OTP');
    }
  };

  // Don't render if no phone
  if (!phone) return null;

  return (
    <div className="space-y-6">
      {/* Mobile logo */}
      <div className="lg:hidden text-center mb-8">
        <h1 className="text-3xl font-bold text-primary">AcceleratorX</h1>
        <p className="text-muted-foreground mt-1">Learning Management System</p>
      </div>

      <Card className="border-0 shadow-none lg:border lg:shadow-sm">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl">Enter OTP</CardTitle>
          <CardDescription className="space-y-1">
            <span className="block">OTP has been sent to you on WhatsApp.</span>
            <span className="flex items-center gap-2">
              <span className="font-medium tracking-wider">{maskPhoneNumber()}</span>
              <Link 
                to={ROUTES.AUTH.LOGIN}
                className="text-primary hover:underline inline-flex items-center gap-1 text-xs"
              >
                Edit <Edit2 className="h-3 w-3" />
              </Link>
            </span>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {/* OTP Input */}
            <div className="flex justify-center gap-2" onPaste={handlePaste}>
              {otp.map((digit, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Input
                    ref={(el) => { inputRefs.current[index] = el; }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    className="w-12 h-12 text-center text-xl font-bold"
                    disabled={isVerifying || isLoading}
                    autoFocus={index === 0}
                  />
                </motion.div>
              ))}
            </div>

            {/* Verify Button */}
            <Button
              onClick={() => handleVerifyOTP(otp.join(''))}
              className="w-full"
              disabled={isVerifying || isLoading || otp.some((d) => !d)}
            >
              {isVerifying || isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {isVerifying ? 'Verifying...' : 'Logging in...'}
                </>
              ) : (
                'Verify OTP'
              )}
            </Button>

            {/* Resend OTP */}
            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-2">
                Didn't receive the OTP?
              </p>
              {resendTimer > 0 ? (
                <p className="text-sm text-muted-foreground">
                  Resend OTP in <span className="font-medium text-primary">{resendTimer}s</span>
                </p>
              ) : (
                <Button
                  variant="link"
                  onClick={handleResendOTP}
                  className="text-sm p-0 h-auto"
                  disabled={isVerifying || isLoading}
                >
                  Resend OTP
                </Button>
              )}
            </div>

            {/* Back to login */}
            <Button
              variant="ghost"
              onClick={() => navigate(ROUTES.AUTH.LOGIN)}
              className="w-full"
              disabled={isVerifying || isLoading}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Login
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Loading Overlay */}
      {isLoading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-50"
        >
          <div className="text-center space-y-4">
            <h2 className="text-2xl font-bold text-primary">AcceleratorX</h2>
            <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
            <p className="text-muted-foreground">Setting up your account...</p>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default OtpPage;
