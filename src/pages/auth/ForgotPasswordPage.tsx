import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '@/routes';

/**
 * ForgotPasswordPage - Redirects to LoginPage since the app uses phone-based auth.
 * There are no passwords to reset - users just login with phone + OTP.
 */
const ForgotPasswordPage = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Redirect to login page - phone-based auth doesn't have passwords
    navigate(ROUTES.AUTH.LOGIN, { replace: true });
  }, [navigate]);

  return null;
};

export default ForgotPasswordPage;
