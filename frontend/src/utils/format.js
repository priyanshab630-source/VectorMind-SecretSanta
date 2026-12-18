
export const formatDate = (date) => {
  if (!date) return 'Not set';

  return new Date(date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const formatMoney = (amount) => {
  if (amount === undefined || amount === null) return 'Not set';

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
};

export const STATUS_LABELS = {
  CREATED: 'Created',
  OPEN: 'Open',
  DRAW_COMPLETED: 'Draw completed',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
};
