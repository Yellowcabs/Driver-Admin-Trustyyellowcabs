import { useEffect, useState } from 'react';
import { FirestoreDriver } from '../types';

const asDate = (value: any): Date | null => {
  if (!value) return null;
  if (typeof value?.toDate === 'function') return value.toDate();
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

export const isSubscriptionActive = (driver: FirestoreDriver, now: number): boolean => {
  const expiresAt = asDate(driver.subscription_expires_at);
  return (
    String(driver.subscription_status || '').trim().toUpperCase() === 'ACTIVE' &&
    Boolean(expiresAt) &&
    (expiresAt as Date).getTime() > now
  );
};

export const isDriverOnlineInAdmin = (driver: FirestoreDriver, now: number): boolean =>
  Boolean(driver.is_online) && isSubscriptionActive(driver, now);

export const useCurrentTime = (intervalMs = 60000): number => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(timer);
  }, [intervalMs]);

  return now;
};
