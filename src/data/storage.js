import { createSeedData } from './seedData.js';

const STORAGE_KEY = 'aurelia_vip_club_state_v1';
const SESSION_KEY = 'aurelia_vip_club_session_v1';

export function loadAppState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = createSeedData();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw);
    const fallback = createSeedData();
    const mergedMenuItems = Array.isArray(parsed.menuItems)
      ? parsed.menuItems.map((item) => {
          const seedMatch = fallback.menuItems.find((s) => s.id === item.id);
          if (!item.imageUrl || (item.imageUrl.startsWith('/images/menu/') && item.imageUrl.endsWith('.png'))) {
            return seedMatch ? { ...item, imageUrl: seedMatch.imageUrl } : item;
          }
          return item;
        })
      : fallback.menuItems;

    const rawSettings = parsed.settings || {};
    const restaurantName =
      !rawSettings.restaurantName || rawSettings.restaurantName === 'Aurelia Privé'
        ? fallback.settings.restaurantName
        : rawSettings.restaurantName;

    return {
      ...fallback,
      ...parsed,
      hallTables: Array.isArray(parsed.hallTables) ? parsed.hallTables : fallback.hallTables,
      menuItems: mergedMenuItems,
      settings: {
        ...fallback.settings,
        ...rawSettings,
        restaurantName
      }
    };
  } catch {
    const seeded = createSeedData();
    return seeded;
  }
}

export function saveAppState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.error('Failed to persist app state:', err);
  }
}

export function resetAppState() {
  const seeded = createSeedData();
  saveAppState(seeded);
  return seeded;
}

export function loadAuthSession() {
  try {
    const persistent = localStorage.getItem(SESSION_KEY);
    if (persistent) return JSON.parse(persistent);
    const temporary = sessionStorage.getItem(SESSION_KEY);
    if (temporary) return JSON.parse(temporary);
    return null;
  } catch {
    return null;
  }
}

export function saveAuthSession(user, rememberMe) {
  const payload = JSON.stringify({
    userId: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    role: user.role || 'Club Administrator',
    rememberMe: Boolean(rememberMe)
  });
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
  if (rememberMe) {
    localStorage.setItem(SESSION_KEY, payload);
  } else {
    sessionStorage.setItem(SESSION_KEY, payload);
  }
}

export function clearAuthSession() {
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
}
