'use client';

import { useState } from 'react';
import { formatNumber, parseLocaleNumber } from '@/lib/currency';

export function LocaleNumberField({
  value,
  onChange,
  locale,
  digits = 0,
  className
}: {
  value: number | null;
  onChange: (value: number) => void;
  locale: string;
  digits?: number;
  className?: string;
}) {
  const [focused, setFocused] = useState(false);
  const [draft, setDraft] = useState('');
  const shown = value == null ? '' : formatNumber(value, locale, digits);

  return (
    <input
      inputMode="decimal"
      value={focused ? draft : shown}
      onFocus={() => {
        setFocused(true);
        setDraft(value == null ? '' : String(value));
      }}
      onChange={(event) => {
        setDraft(event.target.value);
        onChange(parseLocaleNumber(event.target.value));
      }}
      onBlur={() => setFocused(false)}
      className={className}
    />
  );
}
