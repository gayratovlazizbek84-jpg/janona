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
    const theme =
      !rawSettings.theme || rawSettings.theme === 'obsidian-gold'
        ? 'janona-emerald'
        : rawSettings.theme;

    const legacyRoomNames = new Set([
      'The Sovereign Salon',
      'Amber Sky Penthouse',
      'Imperial Vault',
      'Emerald Atrium',
      'Silk Road Lounge',
      'Chef’s Obsidian Table'
    ]);

    const mergedRooms = Array.isArray(parsed.rooms)
      ? parsed.rooms.map((rm) => {
          const seedMatch = fallback.rooms.find((s) => s.id === rm.id);
          if (!seedMatch) return rm;
          if (legacyRoomNames.has(rm.name)) {
            return {
              ...rm,
              name: seedMatch.name,
              description: seedMatch.description,
              capacity: seedMatch.capacity,
              price: seedMatch.price,
              status: seedMatch.status,
              imageUrl: rm.imageUrl || seedMatch.imageUrl
            };
          }
          return rm.imageUrl ? rm : { ...rm, imageUrl: seedMatch.imageUrl };
        })
      : fallback.rooms;

    const zoneImageFallback = {
      'Main Hall': '/images/janona-interior.jpg',
      Terrace: '/images/hall/terrace.svg',
      'Lounge Bar': '/images/hall/lounge-bar.svg',
      'VIP Alcove': '/images/hall/vip-alcove.svg'
    };

    const mergedHallTables = Array.isArray(parsed.hallTables)
      ? parsed.hallTables.map((tb) => {
          const seedMatch = fallback.hallTables.find((s) => s.id === tb.id);
          if (
            !tb.imageUrl ||
            tb.imageUrl.endsWith('.svg') ||
            tb.imageUrl === '/images/janona-interior.jpg'
          ) {
            return {
              ...tb,
              imageUrl: seedMatch?.imageUrl || zoneImageFallback[tb.zone] || '/images/hall/table-modern-1.jpg'
            };
          }
          return tb;
        })
      : fallback.hallTables;

    const mergedUsers = Array.isArray(parsed.users)
      ? parsed.users.map((u) => (u.id === 'usr-admin-1' ? { ...u, password: 'admin123' } : u))
      : fallback.users;

    return {
      ...fallback,
      ...parsed,
      users: mergedUsers,
      rooms: mergedRooms,
      hallTables: mergedHallTables,
      menuItems: mergedMenuItems,
      posOrders: Array.isArray(parsed.posOrders) ? parsed.posOrders : fallback.posOrders,
      billRequests: Array.isArray(parsed.billRequests) ? parsed.billRequests : fallback.billRequests,
      employees: Array.isArray(parsed.employees) ? parsed.employees : fallback.employees,
      settings: {
        ...fallback.settings,
        ...rawSettings,
        restaurantName,
        theme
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
