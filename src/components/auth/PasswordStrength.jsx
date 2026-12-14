import { getPasswordStrength } from '../../utils/authValidation';

export default function PasswordStrength({ password }) {
  const strength = getPasswordStrength(password);
  if (!password) return null;

  return (
    <div className="mt-3" aria-live="polite">
      <div className="grid grid-cols-4 gap-1.5">
        {[1, 2, 3, 4].map((segment) => (
          <span
            key={segment}
            className={`h-1.5 rounded-full ${segment <= strength.score ? strength.color : 'bg-slate-200'}`}
          />
        ))}
      </div>
      <p className="mt-2 text-xs text-slate-500">
        Password strength: <span className="font-semibold text-ink-950">{strength.label}</span>
      </p>
    </div>
  );
}
