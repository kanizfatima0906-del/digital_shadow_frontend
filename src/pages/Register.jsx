import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, UserRound } from 'lucide-react';
import { authService } from '../services/authService';
import { useAuth } from '../context/AuthContext';
import AuthShell from '../components/auth/AuthShell';
import Button from '../components/ui/Button';
import Field from '../components/ui/Field';
import StatusMessage from '../components/common/StatusMessage';
import PasswordStrength from '../components/auth/PasswordStrength';
import { authErrorMessage, validateRegistration } from '../utils/authValidation';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const { login } = useAuth();
  const navigate = useNavigate();

  const updateField = (name, value) => {
    setForm((current) => ({ ...current, [name]: value }));
    setFieldErrors((errors) => ({ ...errors, [name]: undefined }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    const errors = validateRegistration(form);
    setFieldErrors(errors);
    if (Object.keys(errors).length) return;
    setSubmitting(true);
    try {
      const { data } = await authService.register(form);
      login(data.accessToken || data.token, data.user, data.refreshToken);
      navigate('/dashboard');
    } catch (err) {
      setError(authErrorMessage(err, 'Registration failed.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Start private"
      title="Create your workspace"
      description="Set up a secure account to begin reviewing local file risks."
    >
      <form onSubmit={submit} className="space-y-5" noValidate>
        <Field
          id="register-name"
          label="Full name"
          autoComplete="name"
          placeholder="Your name"
          required
          value={form.name}
          error={fieldErrors.name}
          leading={<UserRound size={18} />}
          onChange={(e) => updateField('name', e.target.value)}
        />
        <Field
          id="register-email"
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
          id="register-password"
          label="Password"
          type={showPassword ? 'text' : 'password'}
          autoComplete="new-password"
          minLength="8"
          placeholder="At least 8 characters"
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
          hint="Use 8 or more characters with a letter and a number."
          onChange={(e) => updateField('password', e.target.value)}
        />
        <PasswordStrength password={form.password} />
        <StatusMessage message={error} type="error" />
        <Button type="submit" variant="brand" size="lg" loading={submitting} className="w-full">
          Create account <ArrowRight size={17} />
        </Button>
      </form>
      <p className="mt-7 text-center text-sm text-slate-500">
        Already have a workspace?{' '}
        <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-500">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}
