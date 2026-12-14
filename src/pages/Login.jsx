import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react';
import { authService } from '../services/authService';
import { useAuth } from '../context/AuthContext';
import AuthShell from '../components/auth/AuthShell';
import Button from '../components/ui/Button';
import Field from '../components/ui/Field';
import StatusMessage from '../components/common/StatusMessage';
import { authErrorMessage, validateLogin } from '../utils/authValidation';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const updateField = (name, value) => {
    setForm((current) => ({ ...current, [name]: value }));
    setFieldErrors((errors) => ({ ...errors, [name]: undefined }));
  };

  const safeDestination = (value) => {
    if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//')) {
      return '/dashboard';
    }
    return value;
  };

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    const errors = validateLogin(form);
    setFieldErrors(errors);
    if (Object.keys(errors).length) return;
    setSubmitting(true);
    try {
      const { data } = await authService.login(form);
      login(data.accessToken || data.token, data.user, data.refreshToken);
      const returnTo = sessionStorage.getItem('digital_shadow_return_to');
      sessionStorage.removeItem('digital_shadow_return_to');
      const from = location.state?.from;
      const destination = safeDestination(from
        ? `${from.pathname}${from.search || ''}${from.hash || ''}`
        : returnTo || '/dashboard');
      navigate(destination, { replace: true });
    } catch (err) {
      setError(authErrorMessage(err, 'Login failed.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Sign in to your workspace"
      description="Continue your privacy review with a secure session."
    >
      <form onSubmit={submit} className="space-y-5" noValidate>
        <Field
          id="login-email"
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          required
          value={form.email}
          error={fieldErrors.email}
          leading={<Mail size={18} />}
          onChange={(e) => updateField('email', e.target.value)}
        />
        <Field
          id="login-password"
          label="Password"
          type={showPassword ? 'text' : 'password'}
          autoComplete="current-password"
          placeholder="Enter your password"
          required
          value={form.password}
          error={fieldErrors.password}
          leading={<LockKeyhole size={18} />}
          trailing={
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              className="grid h-8 w-8 place-items-center rounded-lg hover:bg-slate-100 hover:text-ink-950"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          }
          onChange={(e) => updateField('password', e.target.value)}
        />
        <StatusMessage message={error} type="error" />
        <Button type="submit" variant="brand" size="lg" loading={submitting} className="w-full">
          Sign in <ArrowRight size={17} />
        </Button>
      </form>
      <p className="mt-7 text-center text-sm text-slate-500">
        New to Digital Shadow?{' '}
        <Link to="/register" className="font-semibold text-brand-600 hover:text-brand-500">
          Create your account
        </Link>
      </p>
    </AuthShell>
  );
}
