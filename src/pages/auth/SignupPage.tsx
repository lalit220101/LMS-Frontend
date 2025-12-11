import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '@/routes';

/**
 * SignupPage - Redirects to LoginPage since login and signup use the same flow.
 * The backend automatically creates a new user on first login attempt.
 */
const SignupPage = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Redirect to login page - same flow handles both login and signup
    navigate(ROUTES.AUTH.LOGIN, { replace: true });
  }, [navigate]);

  return null;
};

export default SignupPage;
