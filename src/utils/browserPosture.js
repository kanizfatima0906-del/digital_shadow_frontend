export function detectBrowserFamily() {
  if (typeof navigator === 'undefined') return 'Browser';
  const ua = navigator.userAgent || '';
  if (ua.includes('Edg/')) return 'Microsoft Edge';
  if (ua.includes('Firefox/')) return 'Mozilla Firefox';
  if (ua.includes('Chrome/') && !ua.includes('Edg/')) return 'Google Chrome / Chromium';
  if (ua.includes('Safari/') && !ua.includes('Chrome/')) return 'Apple Safari';
  return 'Other Browser';
}

export function detectSafeRuntimeChecks() {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return [];
  }

  const isHttps = window.location.protocol === 'https:';
  const isSecure = Boolean(window.isSecureContext);
  const hasWebCrypto = Boolean(window.crypto?.subtle);
  const hasPrivacySignal = navigator.globalPrivacyControl === true || navigator.doNotTrack === '1';
  const hasPermissionsApi = Boolean(navigator.permissions);

  return [
    {
      key: 'https-context',
      label: 'Encrypted HTTPS transport',
      category: 'runtime',
      status: isHttps ? 'pass' : isSecure ? 'warn' : 'fail',
      detail: isHttps
        ? 'Active page is served over HTTPS.'
        : isSecure
          ? 'Local secure context (use HTTPS in production).'
          : 'Insecure HTTP transport detected.',
    },
    {
      key: 'web-crypto',
      label: 'Browser Web Crypto support',
      category: 'runtime',
      status: hasWebCrypto ? 'pass' : 'fail',
      detail: hasWebCrypto
        ? 'Standard Web Crypto primitives are available.'
        : 'Web Crypto API is unavailable in this context.',
    },
    {
      key: 'privacy-signal',
      label: 'Global Privacy Control / Do Not Track',
      category: 'runtime',
      status: hasPrivacySignal ? 'pass' : 'warn',
      detail: hasPrivacySignal
        ? 'Browser sends an explicit privacy preference signal.'
        : 'Privacy preference header signal is not enabled.',
    },
    {
      key: 'permissions-api',
      label: 'Granular site permissions API',
      category: 'runtime',
      status: hasPermissionsApi ? 'pass' : 'warn',
      detail: hasPermissionsApi
        ? 'Browser supports site-level permission auditing.'
        : 'Permissions API is unavailable in this browser.',
    },
  ];
}

export const GUIDED_BROWSER_CHECKS = [
  {
    key: 'password-manager',
    label: 'Dedicated password manager used',
    category: 'guided',
    guidance: 'Disable unencrypted or shared-profile browser password saving and prefer a locked password vault.',
    defaultStatus: 'warn',
  },
  {
    key: 'third-party-cookies',
    label: 'Third-party cookies restricted',
    category: 'guided',
    guidance: 'Block third-party cookies in Privacy & Security settings to reduce cross-site tracking.',
    defaultStatus: 'warn',
  },
  {
    key: 'safe-browsing',
    label: 'Phishing & download protection enabled',
    category: 'guided',
    guidance: 'Keep Safe Browsing / SmartScreen protection active against deceptive sites and files.',
    defaultStatus: 'pass',
  },
  {
    key: 'extensions-reviewed',
    label: 'Extensions audited for minimal permissions',
    category: 'guided',
    guidance: 'Remove unused extensions and avoid granting "read and change all site data" broadly.',
    defaultStatus: 'warn',
  },
  {
    key: 'browser-updated',
    label: 'Browser automatic security updates active',
    category: 'guided',
    guidance: 'Verify your browser is on the latest stable release with automatic patching enabled.',
    defaultStatus: 'pass',
  },
  {
    key: 'autofill-restricted',
    label: 'Sensitive payment & address autofill restricted',
    category: 'guided',
    guidance: 'Disable automatic card or address autofill on shared or untrusted devices.',
    defaultStatus: 'warn',
  },
];
