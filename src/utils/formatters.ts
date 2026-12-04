import { StatusType } from '../components/StatusBadge';
import { RecurrenceId } from '../types/models';

export function formatCurrencyBRL(value: number | null | undefined): string | undefined {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return undefined;
  }
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

export function parseCurrencyInput(raw: string): number | null {
  const cleaned = raw.replace(/[^\d.,]/g, '').replace(',', '.');
  if (!cleaned) return null;
  const parsed = Number.parseFloat(cleaned);
  if (Number.isNaN(parsed) || parsed < 0) return null;
  return Math.round(parsed * 100) / 100;
}

export function formatShortDate(date: Date): string {
  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function parseDateInputBR(raw: string): Date | null {
  const match = raw.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!match) return null;
  const day = Number(match[1]);
  const month = Number(match[2]) - 1;
  const year = Number(match[3]);
  const d = new Date(year, month, day, 12, 0, 0, 0);
  if (
    d.getFullYear() !== year ||
    d.getMonth() !== month ||
    d.getDate() !== day
  ) {
    return null;
  }
  return d;
}

export function getDaysRemaining(dueDate: Date, now: Date = new Date()): number {
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startDue = new Date(
    dueDate.getFullYear(),
    dueDate.getMonth(),
    dueDate.getDate()
  );
  const diffMs = startDue.getTime() - startToday.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export function getExpirationStatus(
  dueDate: Date,
  status: 'active' | 'completed' = 'active'
): {
  daysRemaining: number;
  badgeStatus: StatusType;
  statusLabel: string;
  relativeDate: string;
} {
  if (status === 'completed') {
    return {
      daysRemaining: 0,
      badgeStatus: 'success',
      statusLabel: 'Concluído',
      relativeDate: formatShortDate(dueDate),
    };
  }

  const days = getDaysRemaining(dueDate);

  if (days < 0) {
    const abs = Math.abs(days);
    return {
      daysRemaining: days,
      badgeStatus: 'error',
      statusLabel: abs === 1 ? 'Vencido há 1 dia' : `Vencido há ${abs} dias`,
      relativeDate: abs === 1 ? 'Ontem' : formatShortDate(dueDate),
    };
  }

  if (days === 0) {
    return {
      daysRemaining: 0,
      badgeStatus: 'warning',
      statusLabel: 'Vence hoje',
      relativeDate: 'Hoje',
    };
  }

  if (days === 1) {
    return {
      daysRemaining: 1,
      badgeStatus: 'warning',
      statusLabel: 'Vence amanhã',
      relativeDate: 'Amanhã',
    };
  }

  if (days <= 7) {
    return {
      daysRemaining: days,
      badgeStatus: 'warning',
      statusLabel: `Em ${days} dias`,
      relativeDate: `Em ${days} dias`,
    };
  }

  return {
    daysRemaining: days,
    badgeStatus: 'success',
    statusLabel: `Em ${days} dias`,
    relativeDate: formatShortDate(dueDate),
  };
}

export function computeNextDueDate(current: Date, recurrence: RecurrenceId): Date | null {
  if (recurrence === 'none') return null;
  const next = new Date(current);
  switch (recurrence) {
    case 'weekly':
      next.setDate(next.getDate() + 7);
      return next;
    case 'monthly':
      next.setMonth(next.getMonth() + 1);
      return next;
    case 'quarterly':
      next.setMonth(next.getMonth() + 3);
      return next;
    case 'yearly':
      next.setFullYear(next.getFullYear() + 1);
      return next;
    default:
      return null;
  }
}

export function getGreeting(now: Date = new Date()): string {
  const hour = now.getHours();
  if (hour < 12) return 'Bom dia';
  if (hour < 18) return 'Boa tarde';
  return 'Boa noite';
}

export function formatHeaderDate(now: Date = new Date()): string {
  const formatted = now.toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

export function getInitials(name: string | null | undefined): string {
  if (!name) return 'VC';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'VC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
