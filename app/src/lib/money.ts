export function formatTry(amount: number) {
  return `${amount.toLocaleString('tr-TR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })} TL`;
}

/** Fiyat aralığına göre varsayılan min artış. */
export function defaultMinIncrement(price: number) {
  if (price < 500) return 10;
  if (price < 2000) return 25;
  return 50;
}

export function formatCountdown(msLeft: number) {
  if (msLeft <= 0) return '00:00:00';
  const totalSec = Math.floor(msLeft / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

/** Sunucu zaman damgasını (ms) HH:mm:ss biçiminde gösterir. */
export function formatClock(ms: number) {
  const d = new Date(ms);
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}
