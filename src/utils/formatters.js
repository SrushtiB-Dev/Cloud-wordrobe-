export const formatCurrency = (amount) => {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
};

export const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const statusLabel = (status) => {
  if (!status) return '';
  return status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
};

export const statusBadgeClass = (status) => {
  const map = {
    pending_payment: 'bg-amber-100 text-amber-800 border-amber-200',
    awaiting_approval: 'bg-amber-100 text-amber-800 border-amber-200',
    pending: 'bg-amber-100 text-amber-800 border-amber-200',
    confirmed: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    approved: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    dispatched: 'bg-sky-100 text-sky-800 border-sky-200',
    ready_for_pickup: 'bg-sky-100 text-sky-800 border-sky-200',
    active: 'bg-forest text-ivory border-forest',
    return_requested: 'bg-purple-100 text-purple-800 border-purple-200',
    returned_inspecting: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    gateway_initiated: 'bg-sky-100 text-sky-800 border-sky-200',
    processed: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    completed: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    passed: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    damage_found: 'bg-rose-100 text-rose-800 border-rose-200',
    disputed_hold: 'bg-rose-100 text-rose-800 border-rose-200',
    rejected: 'bg-rose-100 text-rose-800 border-rose-200',
    cancelled: 'bg-stone-200 text-stone-700 border-stone-300',
    failed: 'bg-rose-100 text-rose-800 border-rose-200',
  };
  return map[status] || 'bg-stone-100 text-stone-700 border-stone-200';
};

export const getImageUrl = (url) => {
  if (!url) return 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=800&q=80';
  if (url.startsWith('http') || url.startsWith('data:')) return url;
  return url;
};
