import { CURRENCY_OPTIONS } from './seedData.js';

export function formatMoney(amountInUZS, currencyCode = 'UZS', compact = false) {
  const numeric = Number(amountInUZS) || 0;
  const currency = CURRENCY_OPTIONS[currencyCode] || CURRENCY_OPTIONS.UZS;
  const converted = numeric * currency.rateFromUZS;

  if (currency.code === 'UZS') {
    if (compact && Math.abs(converted) >= 1_000_000) {
      return `${(converted / 1_000_000).toFixed(1).replace(/\.0$/, '')}M UZS`;
    }
    const formatted = Math.round(converted)
      .toString()
      .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return `${formatted} UZS`;
  }

  if (compact && Math.abs(converted) >= 1000) {
    return `${currency.symbol}${(converted / 1000).toFixed(1)}k`;
  }

  return `${currency.symbol}${converted.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  })}`;
}

export function formatDisplayDate(isoDate) {
  if (!isoDate) return '—';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const dateObj = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  if (Number.isNaN(dateObj.getTime())) return isoDate;
  return dateObj.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

export function timeToMinutes(timeStr) {
  if (!timeStr || !timeStr.includes(':')) return 0;
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
}

export function findOverlappingReservation({
  reservations,
  roomId,
  date,
  startTime,
  endTime,
  excludeReservationId = null
}) {
  const startMin = timeToMinutes(startTime);
  const endMin = timeToMinutes(endTime);

  return reservations.find((res) => {
    if (res.id === excludeReservationId) return false;
    if (res.status === 'Cancelled') return false;
    if (res.roomId !== roomId || res.date !== date) return false;
    const existingStart = timeToMinutes(res.startTime);
    const existingEnd = timeToMinutes(res.endTime);
    return startMin < existingEnd && endMin > existingStart;
  });
}

export function computeReservationTotal(reservation, rooms, services) {
  const room = rooms.find((r) => r.id === reservation.roomId);
  const roomPrice = room ? Number(room.price) : 0;
  const servicesPrice = (reservation.serviceIds || []).reduce((sum, srvId) => {
    const srv = services.find((s) => s.id === srvId);
    return sum + (srv ? Number(srv.price) : 0);
  }, 0);
  return roomPrice + servicesPrice;
}

export function generateId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

const WEEKDAYS = {
  uz: ['Yak', 'Dush', 'Sesh', 'Chor', 'Pay', 'Jum', 'Shan'],
  ru: ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'],
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
};

const MONTHS = {
  uz: ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'Iyn', 'Iyl', 'Avg', 'Sen', 'Okt', 'Noy', 'Dek'],
  ru: ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
};

export function formatWeekdayShort(dateObj, lang = 'uz') {
  const list = WEEKDAYS[lang] || WEEKDAYS.uz;
  return list[dateObj.getDay()];
}

export function formatTodayPill(lang = 'uz') {
  const now = new Date();
  const w = formatWeekdayShort(now, lang);
  const m = (MONTHS[lang] || MONTHS.uz)[now.getMonth()];
  return `${w}, ${now.getDate()}-${m}, ${now.getFullYear()}`;
}
