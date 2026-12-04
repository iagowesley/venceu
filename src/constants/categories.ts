import { CategoryId, RecurrenceId, ReminderId } from '../types/models';

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  shortLabel: string;
  description: string;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'bills',
    label: 'Contas & Boletos',
    shortLabel: 'Contas',
    description: 'Luz, água, internet, aluguel e impostos',
  },
  {
    id: 'subscriptions',
    label: 'Assinaturas',
    shortLabel: 'Assinaturas',
    description: 'Streaming, música, nuvem e academia',
  },
  {
    id: 'documents',
    label: 'Documentos',
    shortLabel: 'Documentos',
    description: 'CNH, passaporte, RG e certificados',
  },
  {
    id: 'insurance',
    label: 'Seguros',
    shortLabel: 'Seguros',
    description: 'Auto, residencial, vida e saúde',
  },
  {
    id: 'warranties',
    label: 'Garantias',
    shortLabel: 'Garantias',
    description: 'Eletrônicos, eletrodomésticos e notas',
  },
  {
    id: 'health',
    label: 'Saúde & Remédios',
    shortLabel: 'Saúde',
    description: 'Receitas, exames e medicamentos',
  },
  {
    id: 'vehicle',
    label: 'Veículos',
    shortLabel: 'Veículos',
    description: 'IPVA, licenciamento e revisões',
  },
  {
    id: 'groceries',
    label: 'Despensa',
    shortLabel: 'Despensa',
    description: 'Alimentos e produtos perecíveis',
  },
  {
    id: 'other',
    label: 'Outros',
    shortLabel: 'Outros',
    description: 'Qualquer outro prazo importante',
  },
];

export const RECURRENCE_OPTIONS: { id: RecurrenceId; label: string }[] = [
  { id: 'none', label: 'Único' },
  { id: 'weekly', label: 'Semanal' },
  { id: 'monthly', label: 'Mensal' },
  { id: 'quarterly', label: 'Trimestral' },
  { id: 'yearly', label: 'Anual' },
];

export const REMINDER_OPTIONS: { id: ReminderId; label: string }[] = [
  { id: 'same_day', label: 'No dia' },
  { id: '1_day', label: '1 dia antes' },
  { id: '3_days', label: '3 dias antes' },
  { id: '7_days', label: '7 dias antes' },
  { id: '15_days', label: '15 dias antes' },
  { id: '30_days', label: '30 dias antes' },
];

export function getCategoryMeta(id: CategoryId): CategoryMeta {
  return CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
}

export function getRecurrenceLabel(id: RecurrenceId): string {
  return RECURRENCE_OPTIONS.find((r) => r.id === id)?.label || 'Único';
}
