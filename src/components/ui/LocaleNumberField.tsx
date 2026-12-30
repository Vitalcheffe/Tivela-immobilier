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
  value: number;
  onChange: (value: number) => void;
  locale: string;
  digits?: number;
  className?: string;
}) {
  const [focused, setFocused] = useState(false);
  const [draft, setDraft] = useState('');

  return (
    <input
      inputMode="decimal"
      value={focused ? draft : formatNumber(value, locale, digits)}
      onFocus={() => {
        setFocused(true);
        setDraft(String(value));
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
