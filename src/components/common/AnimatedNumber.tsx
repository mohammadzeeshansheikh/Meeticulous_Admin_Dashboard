import { useEffect, useState } from 'react';

interface AnimatedNumberProps {
  value: string | number;
  duration?: number;
  className?: string;
}

interface ParsedNumeric {
  prefix: string;
  target: number;
  decimals: number;
  useCommas: boolean;
  suffix: string;
}

function parseNumericValue(raw: string | number): ParsedNumeric | null {
  if (typeof raw === 'number') {
    if (!Number.isFinite(raw)) return null;
    const str = String(raw);
    const dotIdx = str.indexOf('.');
    return {
      prefix: '',
      target: raw,
      decimals: dotIdx === -1 ? 0 : str.length - dotIdx - 1,
      useCommas: false,
      suffix: '',
    };
  }

  const trimmed = raw.trim();
  // Match strings with a single numeric core such as "₹1,016.1", "11,008", "56.7%", "4.67/5", "+12%"
  const match = trimmed.match(/^([^0-9-]*)(-?[\d,]+(?:\.\d+)?)(.*)$/);
  if (!match) return null;

  const [, prefix, numPart, suffix] = match;
  // Skip multi-part durations or dates like "7h 34m", "16m", "12 Dec 2026"
  if (/^\s*[hmd]\b/i.test(suffix) && !/^\/|\s*%\s*$/.test(suffix)) {
    return null;
  }
  if (/\d/.test(suffix) && !/^\/\d+$/.test(suffix.trim())) {
    return null;
  }

  const cleaned = numPart.replace(/,/g, '');
  const target = Number(cleaned);
  if (!Number.isFinite(target)) return null;

  const dotIdx = cleaned.indexOf('.');
  return {
    prefix,
    target,
    decimals: dotIdx === -1 ? 0 : cleaned.length - dotIdx - 1,
    useCommas: numPart.includes(','),
    suffix,
  };
}

function formatAnimated(parsed: ParsedNumeric, current: number): string {
  const fixed = current.toFixed(parsed.decimals);
  if (!parsed.useCommas) {
    return `${parsed.prefix}${fixed}${parsed.suffix}`;
  }
  const [intPart, decPart] = fixed.split('.');
  const formattedInt = Number(intPart).toLocaleString('en-US');
  return `${parsed.prefix}${decPart !== undefined ? `${formattedInt}.${decPart}` : formattedInt}${parsed.suffix}`;
}

export function AnimatedNumber({
  value,
  duration = 850,
  className,
}: AnimatedNumberProps) {
  const parsed = parseNumericValue(value);
  const [display, setDisplay] = useState<string>(() => {
    if (!parsed) return String(value);
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return formatAnimated(parsed, parsed.target);
    }
    return formatAnimated(parsed, 0);
  });

  useEffect(() => {
    if (!parsed) {
      setDisplay(String(value));
      return;
    }

    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      setDisplay(formatAnimated(parsed, parsed.target));
      return;
    }

    if (parsed.target === 0) {
      setDisplay(formatAnimated(parsed, 0));
      return;
    }

    let rafId = 0;
    let startTime: number | null = null;

    const step = (now: number) => {
      if (startTime === null) startTime = now;
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      // Smooth ease-out cubic: starts briskly from 0 and settles gently at final value
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = parsed.target * eased;
      setDisplay(formatAnimated(parsed, current));

      if (progress < 1) {
        rafId = window.requestAnimationFrame(step);
      } else {
        setDisplay(formatAnimated(parsed, parsed.target));
      }
    };

    setDisplay(formatAnimated(parsed, 0));
    rafId = window.requestAnimationFrame(step);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [value, duration]);

  return <span className={className}>{display}</span>;
}
