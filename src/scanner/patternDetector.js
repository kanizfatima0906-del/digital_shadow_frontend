import { maskValue } from './masking.js';

const PATTERNS = [
  { category: 'email', regex: /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, confidence: 0.95, severity: 10 },
  { category: 'phone', regex: /\b(?:\+?\d{1,3}[-.\s]?)?(?:\d{10}|\d{3}[-.\s]\d{3}[-.\s]\d{4})\b/g, confidence: 0.75, severity: 15 },
  { category: 'aadhaar-like', regex: /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g, confidence: 0.7, severity: 30 },
  { category: 'api-key-like', regex: /\b(?:api[_-]?key|token|secret)[\s:=]+[A-Z0-9_-]{16,}\b/gi, confidence: 0.8, severity: 35 },
  { category: 'credential-label', regex: /\b(?:password|passcode|pwd)\s*[:=]\s*\S+/gi, confidence: 0.85, severity: 30 },
];

export function detectPatterns(text) {
  const findings = [];
  PATTERNS.forEach(({ category, regex, confidence, severity }) => {
    for (const match of text.matchAll(new RegExp(regex.source, regex.flags))) {
      findings.push({
        category,
        maskedValue: maskValue(match[0]),
        confidence,
        severity,
      });
    }
  });
  return findings;
}

