export const convertOmittedAddress = (address) => `${address.slice(0, 5)}...${address.slice(-4)}`
export const formatType = (type) => type.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
export const formatChips = (n) => new Intl.NumberFormat().format(n);
export const formatDate = (iso) => {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};
