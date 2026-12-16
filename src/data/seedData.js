export const MEMBERSHIP_LEVELS = {
  GOLD: {
    key: 'GOLD',
    label: 'Gold Member',
    discount: 10,
    tagline: 'Signature VIP Privileges',
    benefits: [
      '10% privilege on private dining & cellar',
      'Priority main dining & terrace reservations',
      'Complimentary valet & welcome aperitif',
      'Birthday celebration dessert curation'
    ]
  },
  PLATINUM: {
    key: 'PLATINUM',
    label: 'Platinum Member',
    discount: 18,
    tagline: 'Elevated Private Hospitality',
    benefits: [
      '18% privilege on all dining & VIP rooms',
      'Priority table & private salon booking',
      'Complimentary exclusive service credit',
      'Dedicated sommelier cellar previews'
    ]
  },
  DIAMOND: {
    key: 'DIAMOND',
    label: 'Diamond Member',
    discount: 25,
    tagline: 'The Sovereign Concierge Circle',
    benefits: [
      '25% privilege across rooms & bespoke menus',
      'Guaranteed private room priority access',
      'Private chef & personal butler service',
      'Invitation-only tasting galas & after-hours access'
    ]
  }
};

export const ROOM_STATUSES = ['Available', 'Reserved', 'Occupied', 'Maintenance'];
export const TABLE_STATUSES = ['Available', 'Reserved', 'Occupied', 'Cleaning'];
export const TABLE_ZONES = ['Main Hall', 'Terrace', 'Lounge Bar', 'VIP Alcove'];
export const MENU_CATEGORIES = ['Starters', 'Main Course', 'Grill & Seafood', 'Desserts', 'Beverages'];
export const RESERVATION_STATUSES = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];
export const PAYMENT_METHODS = ['VIP Card', 'Bank Transfer', 'Cash (UZS)', 'Corporate Invoice'];

export const CURRENCY_OPTIONS = {
  UZS: { code: 'UZS', symbol: "so'm", rateFromUZS: 1, label: "Uzbek So'm (UZS)" },
  USD: { code: 'USD', symbol: '$', rateFromUZS: 1 / 12800, label: 'US Dollar (USD)' },
  EUR: { code: 'EUR', symbol: '€', rateFromUZS: 1 / 13850, label: 'Euro (EUR)' }
};

export const THEME_OPTIONS = [
  { id: 'janona-emerald', name: 'Janona Emerald & Gold', swatch: '#0e1413', accent: '#dfb95b' },
  { id: 'obsidian-gold', name: 'Obsidian Gold', swatch: '#121318', accent: '#d4af37' },
  { id: 'midnight-slate', name: 'Midnight Slate', swatch: '#0f1520', accent: '#d8b85a' },
  { id: 'espresso-bronze', name: 'Espresso Bronze', swatch: '#17110e', accent: '#d19c54' },
  { id: 'ivory-atelier', name: 'Ivory Atelier', swatch: '#f4f1ea', accent: '#a67c16' }
];

export const LOGO_PRESETS = [
  { id: 'crown', label: 'Imperial Crown' },
  { id: 'monogram', label: 'Aurelia Crest' },
  { id: 'diamond', label: 'Diamond Star' }
];

export function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function offsetDateISO(daysDelta) {
  const d = new Date();
  d.setDate(d.getDate() + daysDelta);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function createSeedData() {
  const today = getTodayISO();
  const yesterday = offsetDateISO(-1);
  const twoDaysAgo = offsetDateISO(-2);
  const fourDaysAgo = offsetDateISO(-4);
  const tenDaysAgo = offsetDateISO(-10);
  const tomorrow = offsetDateISO(1);
  const inTwoDays = offsetDateISO(2);

  return {
    users: [
      {
        id: 'usr-admin-1',
        firstName: 'Jasur',
        lastName: 'Karimov',
        username: 'admin',
        email: 'admin@janonaclub.uz',
        phone: '+998 90 123 45 67',
        password: 'admin123',
        role: 'Super Admin',
        status: 'Active'
      },
      {
        id: 'usr-admin-2',
        firstName: 'Madina',
        lastName: 'Yusupova',
        username: 'concierge',
        email: 'madina@janonaclub.uz',
        phone: '+998 93 410 22 18',
        password: 'Concierge123!',
        role: 'VIP Concierge',
        status: 'Active'
      }
    ],
    settings: {
      restaurantName: 'Janona',
      restaurantTagline: 'Private Dining & VIP Club',
      logoPreset: 'crown',
      customLogoDataUrl: '',
      adminFirstName: 'Jasur',
      adminLastName: 'Karimov',
      adminRole: 'Super Admin',
      phone: '+998 71 200 88 99',
      email: 'concierge@janonaclub.uz',
      currency: 'UZS',
      language: 'uz',
      theme: 'janona-emerald'
    },
    customers: [
      {
        id: 'cust-1',
        fullName: 'Alisher Usmanov',
        phone: '+998 90 911 22 01',
        email: 'alisher.u@tashkentholdings.uz',
        membershipId: 'VIP-1001',
        membershipLevel: 'DIAMOND',
        registrationDate: '2025-02-14',
        notes: 'Prefers vintage Bordeaux and quiet corner seating.'
      },
      {
        id: 'cust-2',
        fullName: 'Malika Rakhimova',
        phone: '+998 93 554 18 90',
        email: 'malika.r@silkroadcapital.uz',
        membershipId: 'VIP-1002',
        membershipLevel: 'DIAMOND',
        registrationDate: '2025-04-03',
        notes: 'Hosts monthly executive dinners; gluten-free dessert.'
      },
      {
        id: 'cust-3',
        fullName: 'Sardorbek Tursunov',
        phone: '+998 99 812 34 55',
        email: 'sardor.t@meridian.uz',
        membershipId: 'VIP-1003',
        membershipLevel: 'PLATINUM',
        registrationDate: '2025-06-19',
        notes: 'Requests live acoustic music for family occasions.'
      },
      {
        id: 'cust-4',
        fullName: 'Dilnoza Azizova',
        phone: '+998 91 402 77 12',
        email: 'd.azizova@atelieruz.com',
        membershipId: 'VIP-1004',
        membershipLevel: 'PLATINUM',
        registrationDate: '2025-08-11',
        notes: 'Tea pairing specialist selection preferred.'
      },
      {
        id: 'cust-5',
        fullName: 'Timur Abdullaev',
        phone: '+998 97 730 19 44',
        email: 'timur.a@samarkandventures.uz',
        membershipId: 'VIP-1005',
        membershipLevel: 'GOLD',
        registrationDate: '2026-01-22',
        notes: 'Prefers late evening reservations after 20:00.'
      },
      {
        id: 'cust-6',
        fullName: 'Kamola Nazarova',
        phone: '+998 94 615 80 03',
        email: 'kamola@orientart.uz',
        membershipId: 'VIP-1006',
        membershipLevel: 'GOLD',
        registrationDate: '2026-05-08',
        notes: 'Celebrates anniversaries in Emerald Atrium.'
      },
      {
        id: 'cust-7',
        fullName: 'Bekzod Mirzayev',
        phone: '+998 90 348 66 20',
        email: 'bekzod@ferganalogistics.uz',
        membershipId: 'VIP-1007',
        membershipLevel: 'PLATINUM',
        registrationDate: '2026-08-17',
        notes: 'Business luncheons with audiovisual setup.'
      }
    ],
    rooms: [
      {
        id: 'room-1',
        name: 'Zarafshon Zal',
        roomNumber: 'PR-01',
        capacity: 14,
        price: 6500000,
        status: 'Available',
        styleTheme: 'sovereign',
        imageUrl: '/images/rooms/sovereign-salon.jpg',
        description: 'Eng katta va eng hashamatli zal'
      },
      {
        id: 'room-2',
        name: 'Royal Zal',
        roomNumber: 'PR-02',
        capacity: 10,
        price: 5200000,
        status: 'Reserved',
        styleTheme: 'penthouse',
        imageUrl: '/images/rooms/amber-penthouse.svg',
        description: 'Premium darajadagi zal'
      },
      {
        id: 'room-3',
        name: 'Imperial Zal',
        roomNumber: 'PR-03',
        capacity: 8,
        price: 4400000,
        status: 'Occupied',
        styleTheme: 'vault',
        imageUrl: '/images/rooms/imperial-vault.svg',
        description: "Oila va do'stlar uchun ideal joy"
      },
      {
        id: 'room-4',
        name: 'Elite Zal',
        roomNumber: 'PR-04',
        capacity: 12,
        price: 5000000,
        status: 'Available',
        styleTheme: 'atrium',
        imageUrl: '/images/rooms/emerald-atrium.jpg',
        description: 'Zamonaviy va qulay zal'
      },
      {
        id: 'room-5',
        name: 'Prestige Zal',
        roomNumber: 'PR-05',
        capacity: 16,
        price: 7000000,
        status: 'Available',
        styleTheme: 'lounge',
        imageUrl: '/images/rooms/silk-lounge.svg',
        description: 'Maxsus tadbirlar uchun'
      },
      {
        id: 'room-6',
        name: 'Luxury Zal',
        roomNumber: 'PR-06',
        capacity: 6,
        price: 3500000,
        status: 'Maintenance',
        styleTheme: 'obsidian',
        imageUrl: '/images/rooms/chef-obsidian.svg',
        description: 'Shaxsiy uchrashuvlar uchun maxsus zal'
      }
    ],
    services: [
      {
        id: 'srv-1',
        name: 'Personal Butler & Waiter',
        category: 'Hospitality',
        price: 1200000,
        description: 'Dedicated white-glove service exclusively assigned to your private room.'
      },
      {
        id: 'srv-2',
        name: 'Private Chef Experience',
        category: 'Culinary',
        price: 3800000,
        description: 'Executive chef prepares a bespoke 7-course tasting menu tableside.'
      },
      {
        id: 'srv-3',
        name: 'Live Jazz & Oud Ensemble',
        category: 'Ambiance',
        price: 2600000,
        description: 'Curated live acoustic trio performance throughout your private evening.'
      },
      {
        id: 'srv-4',
        name: 'Birthday Floral & Gold Styling',
        category: 'Celebration',
        price: 1850000,
        description: 'Bespoke table florals, gold-leaf calligraphy menus, and celebration cake.'
      },
      {
        id: 'srv-5',
        name: 'Special Degustation Menu',
        category: 'Culinary',
        price: 2900000,
        description: 'Seasonal Wagyu, black truffle, and Caspian sturgeon tasting flight.'
      },
      {
        id: 'srv-6',
        name: 'Premium Table & Sommelier Pairing',
        category: 'Cellar',
        price: 2100000,
        description: 'Master sommelier reserve pairing with crystal stemware service.'
      }
    ],
    reservations: [
      {
        id: 'res-101',
        customerId: 'cust-1',
        roomId: 'room-1',
        date: today,
        startTime: '19:00',
        endTime: '22:30',
        guestCount: 10,
        serviceIds: ['srv-1', 'srv-2', 'srv-6'],
        specialRequests: 'Chilled crystal glassware and vintage tasting flight ready by 18:45.',
        status: 'Confirmed'
      },
      {
        id: 'res-102',
        customerId: 'cust-3',
        roomId: 'room-3',
        date: today,
        startTime: '13:00',
        endTime: '15:30',
        guestCount: 6,
        serviceIds: ['srv-1', 'srv-5'],
        specialRequests: 'Executive lunch; keep espresso service ready.',
        status: 'Confirmed'
      },
      {
        id: 'res-103',
        customerId: 'cust-6',
        roomId: 'room-4',
        date: today,
        startTime: '20:00',
        endTime: '23:30',
        guestCount: 14,
        serviceIds: ['srv-3', 'srv-4'],
        specialRequests: 'Anniversary gold candle centerpieces.',
        status: 'Pending'
      },
      {
        id: 'res-104',
        customerId: 'cust-2',
        roomId: 'room-2',
        date: tomorrow,
        startTime: '19:30',
        endTime: '23:00',
        guestCount: 8,
        serviceIds: ['srv-1', 'srv-5', 'srv-6'],
        specialRequests: 'Gluten-free dessert option for host.',
        status: 'Confirmed'
      },
      {
        id: 'res-105',
        customerId: 'cust-4',
        roomId: 'room-5',
        date: inTwoDays,
        startTime: '18:00',
        endTime: '21:00',
        guestCount: 5,
        serviceIds: ['srv-1'],
        specialRequests: 'Oolong tea flight after dinner.',
        status: 'Pending'
      },
      {
        id: 'res-106',
        customerId: 'cust-1',
        roomId: 'room-1',
        date: yesterday,
        startTime: '19:00',
        endTime: '22:00',
        guestCount: 12,
        serviceIds: ['srv-1', 'srv-2'],
        specialRequests: 'Diplomatic delegation dinner.',
        status: 'Completed'
      },
      {
        id: 'res-107',
        customerId: 'cust-7',
        roomId: 'room-4',
        date: twoDaysAgo,
        startTime: '18:30',
        endTime: '22:00',
        guestCount: 16,
        serviceIds: ['srv-3', 'srv-5'],
        specialRequests: 'Projector display needed for brief toast.',
        status: 'Completed'
      },
      {
        id: 'res-108',
        customerId: 'cust-5',
        roomId: 'room-2',
        date: fourDaysAgo,
        startTime: '20:30',
        endTime: '23:30',
        guestCount: 6,
        serviceIds: ['srv-6'],
        specialRequests: 'Terrace heaters enabled.',
        status: 'Completed'
      },
      {
        id: 'res-109',
        customerId: 'cust-2',
        roomId: 'room-3',
        date: tenDaysAgo,
        startTime: '19:00',
        endTime: '22:00',
        guestCount: 7,
        serviceIds: ['srv-2', 'srv-4'],
        specialRequests: 'Private celebration.',
        status: 'Completed'
      }
    ],
    transactions: [
      {
        id: 'tx-501',
        customerId: 'cust-1',
        reservationId: 'res-101',
        amount: 6000000,
        method: 'VIP Card',
        date: today,
        notes: 'Advance deposit for Sovereign Salon evening'
      },
      {
        id: 'tx-502',
        customerId: 'cust-3',
        reservationId: 'res-102',
        amount: 8500000,
        method: 'Bank Transfer',
        date: today,
        notes: 'Full settlement for Imperial Vault luncheon'
      },
      {
        id: 'tx-503',
        customerId: 'cust-1',
        reservationId: 'res-106',
        amount: 11500000,
        method: 'VIP Card',
        date: yesterday,
        notes: 'Full settlement — Sovereign Salon delegation'
      },
      {
        id: 'tx-504',
        customerId: 'cust-7',
        reservationId: 'res-107',
        amount: 13300000,
        method: 'Corporate Invoice',
        date: twoDaysAgo,
        notes: 'Emerald Atrium executive dinner'
      },
      {
        id: 'tx-505',
        customerId: 'cust-5',
        reservationId: 'res-108',
        amount: 7300000,
        method: 'Cash (UZS)',
        date: fourDaysAgo,
        notes: 'Amber Sky Penthouse evening settlement'
      },
      {
        id: 'tx-506',
        customerId: 'cust-2',
        reservationId: 'res-109',
        amount: 10050000,
        method: 'VIP Card',
        date: tenDaysAgo,
        notes: 'Imperial Vault private celebration'
      },
      {
        id: 'tx-507',
        customerId: 'cust-4',
        reservationId: '',
        amount: 4500000,
        method: 'VIP Card',
        date: '2026-11-18',
        notes: 'Private wine tasting & cellar order'
      },
      {
        id: 'tx-508',
        customerId: 'cust-2',
        reservationId: '',
        amount: 9200000,
        method: 'Bank Transfer',
        date: '2026-10-22',
        notes: 'Autumn gala private table booking'
      },
      {
        id: 'tx-509',
        customerId: 'cust-1',
        reservationId: '',
        amount: 14800000,
        method: 'VIP Card',
        date: '2026-09-14',
        notes: 'Annual Diamond cellar allocation'
      },
      {
        id: 'tx-510',
        customerId: 'cust-3',
        reservationId: '',
        amount: 6400000,
        method: 'VIP Card',
        date: '2026-08-29',
        notes: 'Summer terrace private dinner'
      }
    ],
    visits: [
      { id: 'vis-1', customerId: 'cust-1', date: yesterday, roomName: 'The Sovereign Salon', guests: 12, notes: 'Hosted international partners; exceptional vintage feedback.' },
      { id: 'vis-2', customerId: 'cust-1', date: '2026-11-12', roomName: 'Imperial Vault', guests: 6, notes: 'Private sommelier pairing evening.' },
      { id: 'vis-3', customerId: 'cust-2', date: tenDaysAgo, roomName: 'Imperial Vault', guests: 7, notes: 'Celebrated milestone closing.' },
      { id: 'vis-4', customerId: 'cust-3', date: today, roomName: 'Imperial Vault', guests: 6, notes: 'Executive afternoon luncheon.' },
      { id: 'vis-5', customerId: 'cust-5', date: fourDaysAgo, roomName: 'Amber Sky Penthouse', guests: 6, notes: 'Evening terrace tasting.' },
      { id: 'vis-6', customerId: 'cust-7', date: twoDaysAgo, roomName: 'Emerald Atrium', guests: 16, notes: 'Corporate dinner with acoustic ambiance.' }
    ],
    hallTables: [
      { id: 'tbl-1', number: 'Table #1', zone: 'Main Hall', capacity: 4, status: 'Occupied', imageUrl: '/images/hall/table-modern-1.jpg', customerId: 'cust-1', orderItems: [{ menuItemId: 'menu-3', qty: 2 }, { menuItemId: 'menu-7', qty: 2 }] },
      { id: 'tbl-2', number: 'Table #2', zone: 'Main Hall', capacity: 2, status: 'Available', imageUrl: '/images/hall/table-modern-2.jpg', customerId: '', orderItems: [] },
      { id: 'tbl-3', number: 'Table #3', zone: 'Main Hall', capacity: 6, status: 'Reserved', imageUrl: '/images/hall/table-modern-3.jpg', customerId: 'cust-2', orderItems: [] },
      { id: 'tbl-4', number: 'Table #4', zone: 'Main Hall', capacity: 4, status: 'Available', imageUrl: '/images/rooms/sovereign-salon.jpg', customerId: '', orderItems: [] },
      { id: 'tbl-5', number: 'Table #5', zone: 'VIP Alcove', capacity: 6, status: 'Occupied', imageUrl: '/images/rooms/emerald-atrium.jpg', customerId: 'cust-4', orderItems: [{ menuItemId: 'menu-4', qty: 1 }, { menuItemId: 'menu-8', qty: 2 }] },
      { id: 'tbl-6', number: 'Table #6', zone: 'Terrace', capacity: 4, status: 'Available', imageUrl: '/images/hall/table-6.jpg', customerId: '', orderItems: [] },
      { id: 'tbl-7', number: 'Table #7', zone: 'Terrace', capacity: 8, status: 'Reserved', imageUrl: '/images/hall/table-7.jpg', customerId: 'cust-3', orderItems: [] },
      { id: 'tbl-8', number: 'Table #8', zone: 'Lounge Bar', capacity: 2, status: 'Cleaning', imageUrl: '/images/hall/table-8.jpg', customerId: '', orderItems: [] },
      { id: 'tbl-9', number: 'Table #9', zone: 'VIP Alcove', capacity: 6, status: 'Available', imageUrl: '/images/hall/table-9.jpg', customerId: '', orderItems: [] }
    ],
    posOrders: [
      { id: 'ord-14589', orderNumber: '#14589', guestName: 'Alisher Usmanov', time: '11:30 AM', orderType: 'VIP Room', location: 'PR-01', progress: 85, elapsed: '24:25', total: 1930000, status: 'Active' },
      { id: 'ord-56998', orderNumber: '#56998', guestName: 'Malika Rakhimova', time: '11:45 AM', orderType: 'Take Away', location: 'Counter', progress: 45, elapsed: '14:12', total: 1120000, status: 'Active' },
      { id: 'ord-65698', orderNumber: '#65698', guestName: 'Sardorbek Tursunov', time: '12:10 PM', orderType: 'Dine In', location: 'Table #1', progress: 72, elapsed: '33:46', total: 3320000, status: 'Active' },
      { id: 'ord-96589', orderNumber: '#96589', guestName: 'Dilnoza Azizova', time: '12:25 PM', orderType: 'Table', location: 'Table #5', progress: 60, elapsed: '18:05', total: 1070000, status: 'Active' }
    ],
    billRequests: [
      { id: 'bill-1', tableId: 'tbl-1', tableNumber: 'Table #1', guestName: 'Alisher Usmanov', amount: 3320000, status: 'PendingAdmin', createdAt: '12:05' }
    ],
    employees: [
      { id: 'emp-1', fullName: 'Javohir Alimov', position: 'Bosh Oshpaz (Head Chef)', salary: 12000000, phone: '+998 90 441 12 01', shift: '10:00 – 22:00', hiredDate: '2025-03-01', status: 'Active' },
      { id: 'emp-2', fullName: 'Dilshod Rahimov', position: 'Kattta Ofitsiant', salary: 5200000, phone: '+998 93 512 44 09', shift: '14:00 – 00:00', hiredDate: '2025-05-12', status: 'Active' },
      { id: 'emp-3', fullName: 'Malika Karimova', position: 'Zal Menejeri', salary: 7800000, phone: '+998 99 701 88 33', shift: '09:00 – 21:00', hiredDate: '2025-04-20', status: 'Active' },
      { id: 'emp-4', fullName: 'Sardorbek Rustamov', position: 'Barmen (Sommelier)', salary: 6400000, phone: '+998 91 334 55 77', shift: '15:00 – 01:00', hiredDate: '2025-07-08', status: 'Active' },
      { id: 'emp-5', fullName: 'Aziza Sobirova', position: 'Kassir', salary: 4800000, phone: '+998 94 218 09 45', shift: '10:00 – 22:00', hiredDate: '2026-01-15', status: 'Active' }
    ],
    menuItems: [
      { id: 'menu-1', name: 'Black Truffle Burrata', category: 'Starters', price: 240000, prepTime: 12, available: true, isChefSpecial: true, imageUrl: '/images/menu/burrata.jpg', description: 'Creamy Pugliese burrata with shaved Perigord truffle and aged balsamic.' },
      { id: 'menu-2', name: 'Caspian Beluga Tartare', category: 'Starters', price: 480000, prepTime: 15, available: true, isChefSpecial: true, imageUrl: '/images/menu/tartare.jpg', description: 'Hand-cut yellowfin tuna with Caspian caviar and warm brioche.' },
      { id: 'menu-3', name: 'Wagyu Ribeye A5 (300g)', category: 'Grill & Seafood', price: 1450000, prepTime: 22, available: true, isChefSpecial: true, imageUrl: '/images/menu/wagyu.svg', description: 'Japanese A5 Miyazaki ribeye seared over binchotan charcoal with bone marrow jus.' },
      { id: 'menu-4', name: 'Grilled Chilean Sea Bass', category: 'Grill & Seafood', price: 790000, prepTime: 20, available: true, isChefSpecial: false, imageUrl: '/images/menu/seabass.jpg', description: 'Miso-glazed sea bass with saffron veloute and asparagus.' },
      { id: 'menu-5', name: 'Royal Samarkand Plov Signature', category: 'Main Course', price: 320000, prepTime: 25, available: true, isChefSpecial: true, imageUrl: '/images/menu/plov.jpg', description: 'Slow-braised lamb loin, golden devzira rice, quail eggs, and barberry.' },
      { id: 'menu-6', name: 'Saffron Lobster Risotto', category: 'Main Course', price: 680000, prepTime: 24, available: true, isChefSpecial: false, imageUrl: '/images/menu/risotto.jpg', description: 'Acquerello risotto finished with butter-poached lobster tail.' },
      { id: 'menu-7', name: '24K Gold Tiramisu', category: 'Desserts', price: 210000, prepTime: 10, available: true, isChefSpecial: true, imageUrl: '/images/menu/tiramisu.jpg', description: 'Espresso-soaked savoiardi, mascarpone mousse, and edible gold leaf.' },
      { id: 'menu-8', name: 'Pomegranate & Rose Fizz', category: 'Beverages', price: 140000, prepTime: 6, available: true, isChefSpecial: false, imageUrl: '/images/menu/fizz.jpg', description: 'Cold-pressed pomegranate, Damascus rose water, and sparkling botanicals.' },
      { id: 'menu-9', name: 'Vintage Reserve Espresso Martini', category: 'Beverages', price: 195000, prepTime: 7, available: false, isChefSpecial: false, imageUrl: '/images/menu/martini.svg', description: 'Single-origin cold brew extraction with Madagascar vanilla.' }
    ],
    activities: [
      {
        id: 'act-1',
        text: 'Alisher Usmanov (Diamond) confirmed The Sovereign Salon for 19:00 tonight.',
        timestamp: `${today} 11:15`,
        type: 'reservation'
      },
      {
        id: 'act-2',
        text: 'Received 8,500,000 UZS settlement from Sardorbek Tursunov via Bank Transfer.',
        timestamp: `${today} 10:40`,
        type: 'payment'
      },
      {
        id: 'act-3',
        text: 'Kamola Nazarova requested Live Jazz & Oud Ensemble for tonight’s Emerald Atrium booking.',
        timestamp: `${today} 09:50`,
        type: 'service'
      },
      {
        id: 'act-4',
        text: 'Chef’s Obsidian Table placed under scheduled culinary equipment maintenance.',
        timestamp: `${yesterday} 21:05`,
        type: 'room'
      }
    ]
  };
}
