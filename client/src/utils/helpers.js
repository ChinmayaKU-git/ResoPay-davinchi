export const categoryMap = {
  'Food': { emoji: '🍔', color: '#F97316', bg: 'rgba(249, 115, 22, 0.1)' },
  'Travel': { emoji: '🚌', color: '#3B82F6', bg: 'rgba(59, 130, 246, 0.1)' },
  'Entertainment': { emoji: '🎬', color: '#A855F7', bg: 'rgba(168, 85, 247, 0.1)' },
  'Shopping': { emoji: '🛒', color: '#EC4899', bg: 'rgba(236, 72, 153, 0.1)' },
  'Housing': { emoji: '🏠', color: '#22C55E', bg: 'rgba(34, 197, 94, 0.1)' },
  'Bills': { emoji: '💡', color: '#EAB308', bg: 'rgba(234, 179, 8, 0.1)' },
  'Education': { emoji: '📚', color: '#14B8A6', bg: 'rgba(20, 184, 166, 0.1)' },
  'Health': { emoji: '🏥', color: '#EF4444', bg: 'rgba(239, 68, 68, 0.1)' },
  'Daily Essentials': { emoji: '☕', color: '#F59E0B', bg: 'rgba(245, 158, 11, 0.1)' },
  'Other': { emoji: '💼', color: '#6B7280', bg: 'rgba(107, 114, 128, 0.1)' },
};

export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatTime(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export const CHART_COLORS = [
  '#6366F1', '#0EA5E9', '#F97316', '#22C55E', '#A855F7',
  '#EC4899', '#EAB308', '#14B8A6', '#EF4444', '#6B7280',
];
