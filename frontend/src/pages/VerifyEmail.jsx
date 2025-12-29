import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { CheckCircle2, XCircle, Loader2, Repeat } from 'lucide-react';
import api from '../lib/api';

const VerifyEmail = () => {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState('loading'); // loading, success, error
  const [message, setMessage] = useState('');
  const token = searchParams.get('token');

  useEffect(() => {
    const verifyEmail = async () => {
      if (!token) {
        setStatus('error');
        setMessage('No verification token provided');
        return;
      }

      try {
        const response = await api.post(`/auth/verify-email?token=${token}`);
        setStatus('success');
        setMessage(response.data.message);
      } catch (error) {
        setStatus('error');
        setMessage(error.response?.data?.detail || 'Verification failed');
      }
    };

    verifyEmail();
  }, [token]);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
            <Repeat className="w-6 h-6 text-white" />
          </div>
          <span className="font-bold text-xl font-['Outfit']">Trade-A-Skill</span>
        </div>

        {status === 'loading' && (
          <div className="space-y-4">
            <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto" />
            <h1 className="text-2xl font-bold font-['Outfit']">Verifying your email...</h1>
            <p className="text-muted-foreground">Please wait while we confirm your account.</p>
          </div>
        )}

        {status === 'success' && (
          <div className="space-y-6">
            <div className="w-16 h-16 rounded-full bg-accent/20 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8 text-accent" />
            </div>
            <h1 className="text-3xl font-bold font-['Outfit']">Email Verified!</h1>
            <p className="text-muted-foreground">{message}</p>
            <Link to="/login">
              <Button className="bg-primary hover:bg-primary/90 rounded-full px-8" data-testid="verify-goto-login">
                Continue to Login
              </Button>
            </Link>
          </div>
        )}

        {status === 'error' && (
          <div className="space-y-6">
            <div className="w-16 h-16 rounded-full bg-destructive/20 flex items-center justify-center mx-auto">
              <XCircle className="w-8 h-8 text-destructive" />
            </div>
            <h1 className="text-3xl font-bold font-['Outfit']">Verification Failed</h1>
            <p className="text-muted-foreground">{message}</p>
            <div className="space-y-3">
              <Link to="/login">
                <Button className="bg-primary hover:bg-primary/90 rounded-full px-8" data-testid="verify-error-login">
                  Go to Login
                </Button>
              </Link>
              <p className="text-sm text-muted-foreground">
                You can request a new verification email from the login page.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VerifyEmail;
