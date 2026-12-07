const eq = (a, b) => String(a) === String(b);

const or = (a, b) => (a !== undefined && a !== null && a !== '' ? a : b);

const formatMoney = (amount) => {
  const num = Number(amount || 0);
  return 'RD$ ' + num.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
};

const formatDate = (dateValue) => {
  if (!dateValue) return '';
  const d = new Date(dateValue);
  const pad = (n) => String(n).padStart(2, '0');
  const day = pad(d.getDate());
  const month = pad(d.getMonth() + 1);
  const year = d.getFullYear();
  const hours = pad(d.getHours());
  const minutes = pad(d.getMinutes());
  return `${day}/${month}/${year} ${hours}:${minutes}`;
};

const statusText = (status) => {
  const map = {
    Pending: 'Pendiente',
    InProgress: 'En proceso',
    Completed: 'Completado'
  };
  return map[status] || status;
};

const statusColor = (status) => {
  const map = {
    Pending: 'warning',
    InProgress: 'primary',
    Completed: 'success'
  };
  return map[status] || 'secondary';
};

const json = (obj) => JSON.stringify(obj);

module.exports = {
  eq,
  or,
  formatMoney,
  formatDate,
  statusText,
  statusColor,
  json
};
