export const LANGUAGES = [
  { code: 'uz', label: "O'zbekcha", short: 'UZ' },
  { code: 'ru', label: 'Русский', short: 'RU' },
  { code: 'en', label: 'English', short: 'EN' }
];

export const TRANSLATIONS = {
  uz: {
    common: {
      add: "Qo'shish",
      edit: 'Tahrirlash',
      delete: "O'chirish",
      save: 'Saqlash',
      cancel: 'Bekor qilish',
      close: 'Yopish',
      search: 'Qidirish',
      clear: 'Tozalash',
      all: 'Barchasi',
      status: 'Holati',
      actions: 'Amallar',
      date: 'Sana',
      notes: 'Izohlar',
      amount: 'Summa',
      guests: 'Mehmonlar',
      viewAll: 'Barchasini ko‘rish',
      manage: 'Boshqarish',
      confirmDelete: "O'chirishni tasdiqlang",
      logout: 'Chiqish',
      newReservation: 'Yangi bron',
      active: 'Faol',
      inactive: 'Nofaol',
      noData: 'Ma’lumot topilmadi',
      required: 'Majburiy maydon'
    },
    nav: {
      groups: {
        operations: 'Restoran boshqaruvi',
        clientele: 'VIP mijozlar bazasi',
        treasury: 'Moliya va Admin'
      },
      dashboard: 'Bosh sahifa',
      hall: 'Zal va stollar',
      menu: 'Menyu',
      reservations: 'Bronlar',
      rooms: 'VIP xonalar',
      services: 'VIP xizmatlar',
      customers: 'VIP mijozlar',
      memberships: "A'zolik darajalari",
      finance: "To'lovlar va moliya",
      reports: 'Hisobotlar va tahlil',
      adminPanel: 'Admin panel',
      settings: 'Sozlamalar'
    },
    pageMeta: {
      dashboard: {
        title: 'Boshqaruv Paneli',
        subtitle: 'VIP klubning bugungi holati, daromadi va tezkor amallar'
      },
      hall: {
        title: 'Asosiy Zal va Stollar',
        subtitle: "Stollar holati, mehmon o'tqazish va jonli buyurtmalar"
      },
      menu: {
        title: 'Restoran Menyusi',
        subtitle: "Taomlar, ichimliklar, narxlar va stolga buyurtma berish"
      },
      customers: {
        title: 'VIP Mijozlar Bazasi',
        subtitle: "Mijozlar profili, tashriflar tarixi, bronlar va xarajatlar"
      },
      memberships: {
        title: "VIP A'zolik Tizimi",
        subtitle: 'Gold, Platinum va Diamond imtiyozlari hamda daraja biriktirish'
      },
      rooms: {
        title: 'Maxsus VIP Xonalar',
        subtitle: "Xonalar holati, sig'imi, narxlari va bandlik jadvali"
      },
      reservations: {
        title: 'Bron Qilish Tizimi',
        subtitle: "Xonalarni vaqt kesishishisiz bron qilish va xizmatlar qo'shish"
      },
      services: {
        title: 'Eksklyuziv VIP Xizmatlar',
        subtitle: 'Shaxsiy ofitsiant, jonli musiqa, maxsus menyu va bezaklar'
      },
      finance: {
        title: "To'lovlar va Moliya",
        subtitle: "Kunlik, haftalik, oylik tushumlar va qarzlar nazorati"
      },
      reports: {
        title: 'Hisobotlar va Tahlil',
        subtitle: "Daromad taqqoslashlari, mijozlar o'sishi va xonalar reytingi"
      },
      adminPanel: {
        title: 'Admin Panel',
        subtitle: 'Xodimlar huquqlari, tizim jurnali va ma’lumotlar zaxirasi'
      },
      settings: {
        title: 'Tizim Sozlamalari',
        subtitle: 'Restoran nomi, logotip, valyuta (UZS) va dizayn mavzusi'
      }
    },
    auth: {
      loginTitle: 'Administrator Kirishi',
      loginSubtitle: 'Boshqaruv tizimiga kirish uchun ma’lumotlarni kiriting',
      emailOrUser: 'Email yoki Login',
      emailOrUserPh: 'admin@janonaclub.uz yoki admin',
      password: 'Parol',
      passwordPh: 'Parolingizni kiriting',
      rememberMe: 'Meni eslab qolish',
      signInBtn: 'Tizimga kirish',
      demoAdmin: 'Demo Admin',
      autoFill: 'Avto-to‘ldirish',
      noAccount: 'Yangi administrator kerakmi?',
      createAccount: 'Ro‘yxatdan o‘tish',
      registerTitle: 'Yangi Admin Ro‘yxatdan O‘tkazish',
      registerSubtitle: 'Boshqaruv paneli uchun shaxsiy hisob yarating',
      firstName: 'Ism',
      lastName: 'Familiya',
      phone: 'Telefon raqam',
      email: 'Email manzil',
      confirmPassword: 'Parolni tasdiqlang',
      registerBtn: 'Hisob yaratish',
      hasAccount: 'Hisobingiz bormi?',
      signInLink: 'Kirish sahifasiga o‘tish',
      showcaseEyebrow: 'VIP Restoran Boshqaruv Tizimi',
      showcaseHeadline: 'Hashamatli mehmonnavozlik — yagona tizimda.',
      showcaseDesc:
        'VIP mijozlar, maxsus zallar, bronlar, eksklyuziv xizmatlar va moliyaviy hisob-kitoblarni oson va aniq boshqaring.',
      pillar1Title: '3 Daraja',
      pillar1Desc: 'Gold, Platinum va Diamond',
      pillar2Title: '6 VIP Xona',
      pillar2Desc: 'Bandlik va vaqt nazorati',
      pillar3Title: 'UZS Moliya',
      pillar3Desc: 'To‘liq hisobot va tahlil'
    },
    dashboard: {
      quickGuideTitle: 'Tizimdan foydalanish bo‘yicha tezkor qo‘llanma',
      quickGuideDesc: 'Barcha bo‘limlar o‘zaro bog‘langan — quyidagi tugmalar orqali darhol ish boshlang:',
      step1: '1. VIP Mijoz qo‘shing',
      step2: '2. Xona bron qiling',
      step3: '3. To‘lov qabul qiling',
      step4: '4. Admin Panelni oching',
      totalCustomers: 'Jami VIP mijozlar',
      activeMemberships: 'Faol VIP a’zoliklar',
      todayReservations: 'Bugungi bronlar',
      availableRooms: 'Bo‘sh VIP xonalar',
      totalRevenue: 'Umumiy daromad',
      monthlyRevenue: 'Oylik daromad',
      verifiedMembers: 'Tasdiqlangan mijozlar',
      liveService: 'Bugungi jadval',
      readyToBook: 'Band qilishga tayyor',
      currentMonth: 'Joriy oy',
      revenueTrajectory: 'Daromad dinamikasi',
      revenueTrajectorySub: 'Oylik va haftalik tushumlar grafigi',
      sixMonths: '6 Oylik',
      sevenDays: 'Oxirgi 7 kun',
      todayOverview: 'Bugungi restoran holati',
      todayOverviewSub: 'Xonalar bandligi va bugungi tashriflar',
      bookRoom: 'Xona bron qilish',
      noTodayBookings: 'Bugun uchun hozircha bronlar yo‘q.',
      recentReservations: 'So‘nggi bronlar',
      recentReservationsSub: 'Oxirgi qo‘shilgan buyurtmalar',
      popularServices: 'Ommabop VIP xizmatlar',
      popularServicesSub: 'Eng ko‘p tanlangan qo‘shimcha xizmatlar',
      recentActivities: 'So‘nggi harakatlar jurnali',
      recentActivitiesSub: 'Tizimdagi oxirgi o‘zgarishlar',
      bookingsSuffix: 'ta bron'
    },
    customers: {
      heading: 'VIP Mijozlar Ro‘yxati',
      desc: 'Gold, Platinum va Diamond darajadagi mijozlarni qo‘shish, tahrirlash va tarixini ko‘rish.',
      addBtn: 'VIP mijoz qo‘shish',
      searchPh: 'Ism, telefon, email yoki VIP ID bo‘yicha qidirish...',
      allLevels: 'Barcha darajalar',
      member: 'Mijoz',
      memberId: 'A’zolik ID',
      level: 'Daraja',
      contact: 'Aloqa',
      registered: 'Ro‘yxat sanasi',
      visits: 'Tashriflar',
      spending: 'Jami xarajati',
      profileBtn: 'Profil',
      visitsTab: 'Tashriflar tarixi',
      reservationsTab: 'Bronlar tarixi',
      paymentsTab: 'To‘lovlar tarixi',
      logVisitBtn: 'Tashrif qo‘shish'
    },
    memberships: {
      heading: 'VIP A’zolik Darajalari',
      desc: 'Har bir darajaning imtiyozlarini ko‘ring va mijozlarga daraja biriktiring.',
      assignTitle: 'Mijoz darajasini o‘zgartirish',
      assignSub: 'O‘zgarishlar darhol saqlanadi',
      previewTitle: 'Raqamli VIP Karta Ko‘rinishi',
      previewSub: 'Kartani ko‘rish uchun chapdagi mijozni tanlang',
      activeMembers: 'faol a’zo',
      totalSpend: 'jami xarajat',
      privilege: 'Chegirma imtiyozi'
    },
    rooms: {
      heading: 'VIP Xonalar',
      desc: 'Eng yaxshi dam olish uchun maxsus joy',
      addBtn: 'Yangi xona qo‘shish',
      searchPh: 'Xonani qidirish...',
      allRooms: 'Barcha xonalar',
      capacity: 'Maksimal sig‘im',
      guestsUnit: 'kishi',
      price: 'Xona narxi',
      roomStatus: 'Xona holati',
      reserveBtn: 'Bron qilish',
      bookedBtn: 'Band',
      detailsBtn: 'Batafsil',
      scheduleBtn: 'Jadval',
      statusLabels: {
        Available: 'Mavjud',
        Reserved: 'Band',
        Occupied: 'Band',
        Maintenance: 'Ta’mirda'
      }
    },
    reservations: {
      heading: 'Bronlar Boshqaruvi',
      desc: 'Xona vaqtlarini tekshirish (bir vaqtda ikkita bron bo‘lishini oldini oladi) va xizmatlar biriktirish.',
      addBtn: 'Yangi bron yaratish',
      searchPh: 'Mijoz, xona yoki maxsus talab bo‘yicha qidirish...',
      allBookings: 'Barcha bronlar',
      vipGuest: 'VIP Mijoz',
      room: 'VIP Xona',
      dateTime: 'Sana va Vaqt',
      servicesCol: 'Xizmatlar',
      totalBill: 'Umumiy hisob',
      roomOnly: 'Faqat xona',
      cancelBooking: 'Bekor qilish'
    },
    services: {
      heading: 'Eksklyuziv VIP Xizmatlar',
      desc: 'Qo‘shimcha xizmatlar narxini belgilang va bronlarga biriktiring.',
      addBtn: 'Yangi xizmat qo‘shish',
      searchPh: 'Xizmat nomi yoki toifa bo‘yicha qidirish...',
      assignBtn: 'Bronga biriktirish',
      bookingsCount: 'ta bronda ishlatilgan'
    },
    finance: {
      heading: 'To‘lovlar va Moliya',
      desc: 'Mijozlar to‘lovlarini qabul qiling, qarzdorliklarni kuzating va tushumlarni tahlil qiling.',
      recordBtn: 'To‘lov kiritish',
      daily: 'Kunlik daromad',
      weekly: 'Haftalik daromad (7 kun)',
      monthly: 'Oylik daromad',
      totalVipSpend: 'Jami VIP tushum',
      outstanding: 'To‘lanmagan qoldiq',
      ledgerTitle: 'Bronlar bo‘yicha to‘lov holati',
      ledgerSub: 'Umumiy hisob, to‘langan summa va qolgan qarz',
      historyTitle: 'To‘lovlar tarixi',
      historySub: 'Sana va to‘lov turi bo‘yicha filtrlash',
      settleBtn: 'Qarzni yopish',
      settled: 'To‘liq to‘langan',
      balanceDue: 'Qarz bor',
      paidInFull: 'Yopilgan'
    },
    reports: {
      heading: 'Hisobotlar va Tahlil',
      desc: 'Oylik daromadlar taqqoslashi, VIP mijozlar o‘sishi va eng mashhur xonalar.',
      monthlyCompare: 'Oylik daromadlar taqqoslashi',
      customerGrowth: 'VIP mijozlar o‘sishi',
      membershipDist: 'A’zolik darajalari ulushi',
      reservationStats: 'Bronlar statistikasi',
      topCustomers: 'Eng ko‘p tashrif buyurgan VIP mijozlar',
      popularRooms: 'Eng mashhur VIP xonalar'
    },
    adminPanel: {
      heading: 'Bosh Administrator Paneli',
      desc: 'Tizim foydalanuvchilari (admin va xodimlar), huquqlar, audit jurnali va ma’lumotlar bazasi zaxirasi.',
      totalAdmins: 'Jami admin / xodimlar',
      activeAdmins: 'Faol hisoblar',
      dbRecords: 'Bazadagi yozuvlar',
      auditEvents: 'Jurnal yozuvlari',
      addAdminBtn: 'Yangi admin / xodim qo‘shish',
      usersTitle: 'Adminlar va Xodimlar Boshqaruvi',
      usersSub: 'Tizimga kirish huquqi va rollarni boshqarish',
      auditTitle: 'Tizim Harakatlari Jurnali (Audit Log)',
      auditSub: 'Barcha o‘zgarishlar va harakatlar tarixi',
      clearLogBtn: 'Jurnalni tozalash',
      backupTitle: 'Ma’lumotlar Zaxirasi (Backup & Restore)',
      backupSub: 'Barcha mijoz, bron va moliya ma’lumotlarini JSON faylga yuklab olish yoki tiklash',
      exportBtn: 'JSON Zaxira Yuklab Olish',
      importBtn: 'JSON Fayldan Tiklash',
      roleCol: 'Lavozim / Rol',
      accountStatus: 'Hisob holati',
      toggleStatus: 'Holatni o‘zgartirish'
    },
    settings: {
      heading: 'Restoran va Tizim Sozlamalari',
      desc: 'Restoran nomi, logotip, til, valyuta va rang mavzusini sozlang.',
      identityTitle: 'Restoran Brendi va Aloqa',
      workspaceTitle: 'Admin Profili, Til, Valyuta va Mavzu',
      languageLabel: 'Interfeys tili',
      currencyLabel: 'Asosiy valyuta',
      themeLabel: 'Dizayn mavzusi',
      saveBtn: 'Sozlamalarni saqlash',
      resetBtn: 'Demo ma’lumotlarni tiklash'
    },
    hero: {
      searchAny: 'Istalgan ma’lumotni qidiring...',
      welcomeBack: 'Xush kelibsiz,',
      clubTodaySub: 'Bugun klubingizda sodir bo‘layotgan asosiy ko‘rsatkichlar.',
      revenueBreakdown: 'Daromad taqsimoti',
      restaurantShare: 'Restoran va zallar',
      vipServicesShare: 'VIP xizmatlar',
      otherShare: 'Menyu va boshqa',
      clubMotto: 'Hashamat. Qulaylik. Nufuz.',
      viewDetails: 'Batafsil ko‘rish'
    },
    hall: {
      heading: 'Zal va Stollar Xaritasi',
      desc: "Asosiy zal, teras va VIP burchaklardagi stollarni boshqaring, mehmon o‘tqazing va hisobni yoping.",
      addBtn: 'Yangi stol qo‘shish',
      allZones: 'Barcha zonalar',
      tableOrder: 'Stol buyurtmasi',
      addDish: 'Taom qo‘shish',
      closeBill: 'Hisobni yopish (To‘lov)',
      seatGuest: 'Mehmon o‘tqazish',
      currentBill: 'Joriy hisob',
      emptyTable: 'Buyurtma yo‘q',
      tableNumber: 'Stol raqami',
      zone: 'Zona',
      seats: "O'rinlar soni"
    },
    menu: {
      heading: 'Restoran Menyusi',
      desc: "Eksklyuziv taomlar va ichimliklar katalogi. Taom qo‘shing, narxlarni tahrirlang yoki buyurtma qabul qiling.",
      addBtn: 'Yangi taom qo‘shish',
      searchPh: 'Taom qidirish...',
      allCategories: 'Barchasi',
      chefSpecial: 'Chef Tavsiyasi',
      available: 'Mavjud',
      soldOut: 'Tugagan',
      prepTime: 'daq',
      sendToTable: 'Savatga qo‘shish',
      perServing: 'porsiya',
      orderSummary: 'Buyurtma xulosasi',
      customerName: 'Mijoz ismi (VIP yoki mehmon)',
      selectTable: 'Stol yoki VIP xonani tanlang',
      orderType: 'Buyurtma turi',
      orderTypes: ['Zal ichida (Dine In)', 'VIP Xona (Private)', 'Olib ketish (Takeaway)'],
      orderItems: 'Tanlangan taomlar',
      emptyCart: 'Savat bo‘sh — chapdan taom qo‘shing',
      subtotal: 'Taomlar summasi',
      serviceTax: 'Xizmat haqi (10%)',
      discount: 'Chegirma',
      grandTotal: 'Jami to‘lov',
      promoPh: 'Promo kod (masalan: JANONA10)',
      applyBtn: 'Qo‘llash',
      placeOrderBtn: 'Buyurtmani rasmiylashtirish'
    }
  },
  ru: {
    common: {
      add: 'Добавить',
      edit: 'Изменить',
      delete: 'Удалить',
      save: 'Сохранить',
      cancel: 'Отмена',
      close: 'Закрыть',
      search: 'Поиск',
      clear: 'Сбросить',
      all: 'Все',
      status: 'Статус',
      actions: 'Действия',
      date: 'Дата',
      notes: 'Заметки',
      amount: 'Сумма',
      guests: 'Гости',
      viewAll: 'Смотреть все',
      manage: 'Управление',
      confirmDelete: 'Подтвердите удаление',
      logout: 'Выйти',
      newReservation: 'Новая бронь',
      active: 'Активен',
      inactive: 'Отключён',
      noData: 'Данные не найдены',
      required: 'Обязательное поле'
    },
    nav: {
      groups: {
        operations: 'Управление клубом',
        clientele: 'VIP-клиенты',
        treasury: 'Финансы и Админ'
      },
      dashboard: 'Главная панель',
      hall: 'Зал и столы',
      menu: 'Меню',
      reservations: 'Бронирования',
      rooms: 'VIP-залы',
      services: 'VIP-услуги',
      customers: 'VIP-клиенты',
      memberships: 'Уровни членства',
      finance: 'Финансы и платежи',
      reports: 'Отчёты и аналитика',
      adminPanel: 'Админ панель',
      settings: 'Настройки'
    },
    pageMeta: {
      dashboard: {
        title: 'Панель управления',
        subtitle: 'Ключевые показатели клуба, выручка и оперативный обзор'
      },
      hall: {
        title: 'Основной зал и столы',
        subtitle: 'Карта столов, посадка гостей и текущие заказы'
      },
      menu: {
        title: 'Меню ресторана',
        subtitle: 'Блюда, напитки, цены и добавление к заказу стола'
      },
      customers: {
        title: 'База VIP-клиентов',
        subtitle: 'Профили, история визитов, бронирований и платежей'
      },
      memberships: {
        title: 'Система VIP-членства',
        subtitle: 'Привилегии Gold, Platinum и Diamond и назначение статусов'
      },
      rooms: {
        title: 'Приватные VIP-залы',
        subtitle: 'Доступность, вместимость, тарифы и расписание залов'
      },
      reservations: {
        title: 'Управление бронями',
        subtitle: 'Бронирование без пересечений и выбор VIP-услуг'
      },
      services: {
        title: 'Эксклюзивные услуги',
        subtitle: 'Личный официант, живая музыка, спецменю и декор'
      },
      finance: {
        title: 'Платежи и финансы',
        subtitle: 'Учёт выручки (UZS), задолженности и история транзакций'
      },
      reports: {
        title: 'Отчёты и аналитика',
        subtitle: 'Динамика выручки, рост базы и популярность залов'
      },
      adminPanel: {
        title: 'Админ панель',
        subtitle: 'Администраторы, роли доступа, журнал аудита и резервные копии'
      },
      settings: {
        title: 'Настройки системы',
        subtitle: 'Название ресторана, логотип, язык, валюта и тема'
      }
    },
    auth: {
      loginTitle: 'Вход для администратора',
      loginSubtitle: 'Введите учётные данные для входа в панель управления',
      emailOrUser: 'Email или логин',
      emailOrUserPh: 'admin@janonaclub.uz или admin',
      password: 'Пароль',
      passwordPh: 'Введите пароль',
      rememberMe: 'Запомнить меня',
      signInBtn: 'Войти в систему',
      demoAdmin: 'Демо-админ',
      autoFill: 'Автозаполнение',
      noAccount: 'Нужен новый администратор?',
      createAccount: 'Создать аккаунт',
      registerTitle: 'Регистрация администратора',
      registerSubtitle: 'Создайте учётную запись сотрудника',
      firstName: 'Имя',
      lastName: 'Фамилия',
      phone: 'Телефон',
      email: 'Email',
      confirmPassword: 'Подтвердите пароль',
      registerBtn: 'Зарегистрироваться',
      hasAccount: 'Уже есть аккаунт?',
      signInLink: 'Войти в систему',
      showcaseEyebrow: 'Платформа управления VIP-рестораном',
      showcaseHeadline: 'Безупречный сервис и полный контроль.',
      showcaseDesc:
        'Управляйте VIP-гостями, приватными залами, бронированиями, эксклюзивными услугами и финансами из единого интерфейса.',
      pillar1Title: '3 Уровня',
      pillar1Desc: 'Gold, Platinum и Diamond',
      pillar2Title: '6 Залов',
      pillar2Desc: 'Защита от накладок времени',
      pillar3Title: 'UZS Финансы',
      pillar3Desc: 'Прозрачная аналитика'
    },
    dashboard: {
      quickGuideTitle: 'Быстрый старт работы с системой',
      quickGuideDesc: 'Все модули связаны между собой — используйте быстрые действия:',
      step1: '1. Добавить VIP-клиента',
      step2: '2. Забронировать зал',
      step3: '3. Принять оплату',
      step4: '4. Открыть Админ панель',
      totalCustomers: 'Всего VIP-клиентов',
      activeMemberships: 'Активных карт',
      todayReservations: 'Брони на сегодня',
      availableRooms: 'Свободные VIP-залы',
      totalRevenue: 'Общая выручка',
      monthlyRevenue: 'Выручка за месяц',
      verifiedMembers: 'Проверенные гости',
      liveService: 'График на сегодня',
      readyToBook: 'Готовы к посадке',
      currentMonth: 'Текущий месяц',
      revenueTrajectory: 'Динамика выручки',
      revenueTrajectorySub: 'Интерактивный график поступлений',
      sixMonths: '6 месяцев',
      sevenDays: '7 дней',
      todayOverview: 'Обзор ресторана на сегодня',
      todayOverviewSub: 'Статусы залов и сегодняшние гости',
      bookRoom: 'Забронировать',
      noTodayBookings: 'На сегодня бронирований пока нет.',
      recentReservations: 'Последние брони',
      recentReservationsSub: 'Недавние заказы залов',
      popularServices: 'Популярные VIP-услуги',
      popularServicesSub: 'Лидеры по числу заказов',
      recentActivities: 'Лента событий',
      recentActivitiesSub: 'Последние действия в системе',
      bookingsSuffix: 'броней'
    },
    customers: {
      heading: 'Реестр VIP-клиентов',
      desc: 'Добавление, редактирование и полная история визитов, броней и оплат.',
      addBtn: 'Добавить VIP-клиента',
      searchPh: 'Поиск по имени, телефону, email или VIP ID...',
      allLevels: 'Все уровни',
      member: 'Клиент',
      memberId: 'ID карты',
      level: 'Уровень',
      contact: 'Телефон',
      registered: 'Регистрация',
      visits: 'Визиты',
      spending: 'Всего потрачено',
      profileBtn: 'Профиль',
      visitsTab: 'История визитов',
      reservationsTab: 'История броней',
      paymentsTab: 'История оплат',
      logVisitBtn: 'Записать визит'
    },
    memberships: {
      heading: 'Уровни VIP-членства',
      desc: 'Привилегии Gold, Platinum и Diamond и назначение карт гостям.',
      assignTitle: 'Назначение уровня клиенту',
      assignSub: 'Изменения применяются мгновенно',
      previewTitle: 'Предпросмотр VIP-карты',
      previewSub: 'Нажмите на клиента слева для просмотра карты',
      activeMembers: 'участников',
      totalSpend: 'сумма чеков',
      privilege: 'Скидка клуба'
    },
    rooms: {
      heading: 'VIP Залы',
      desc: 'Исключительное пространство для вашего отдыха',
      addBtn: 'Добавить зал',
      searchPh: 'Поиск зала...',
      allRooms: 'Все залы',
      capacity: 'Вместимость',
      guestsUnit: 'гостей',
      price: 'Стоимость зала',
      roomStatus: 'Статус зала',
      reserveBtn: 'Забронировать',
      bookedBtn: 'Занято',
      detailsBtn: 'Подробнее',
      scheduleBtn: 'Расписание',
      statusLabels: {
        Available: 'Свободен',
        Reserved: 'Занят',
        Occupied: 'Занят',
        Maintenance: 'Ремонт'
      }
    },
    reservations: {
      heading: 'Система бронирования',
      desc: 'Автоматическая проверка пересечений времени и расчёт стоимости с услугами.',
      addBtn: 'Создать бронь',
      searchPh: 'Поиск по гостю, залу или пожеланиям...',
      allBookings: 'Все брони',
      vipGuest: 'VIP-гость',
      room: 'Зал',
      dateTime: 'Дата и время',
      servicesCol: 'Услуги',
      totalBill: 'Итоговый счёт',
      roomOnly: 'Только зал',
      cancelBooking: 'Отменить'
    },
    services: {
      heading: 'Эксклюзивные VIP-услуги',
      desc: 'Управление дополнительным сервисом и назначение на бронирования.',
      addBtn: 'Добавить услугу',
      searchPh: 'Поиск по названию или категории...',
      assignBtn: 'Назначить на бронь',
      bookingsCount: 'бронирований'
    },
    finance: {
      heading: 'Финансы и платежи',
      desc: 'Приём оплат, контроль остатков по броням и фильтрация транзакций по дате.',
      recordBtn: 'Принять оплату',
      daily: 'Выручка за день',
      weekly: 'За неделю (7 дн.)',
      monthly: 'Выручка за месяц',
      totalVipSpend: 'Общий оборот VIP',
      outstanding: 'К оплате (долг)',
      ledgerTitle: 'Оплата по бронированиям',
      ledgerSub: 'Счёт, внесённая сумма и остаток',
      historyTitle: 'История транзакций',
      historySub: 'Фильтр по периоду и способу оплаты',
      settleBtn: 'Погасить остаток',
      settled: 'Оплачено',
      balanceDue: 'Есть остаток',
      paidInFull: 'Закрыто'
    },
    reports: {
      heading: 'Отчёты и аналитика',
      desc: 'Сравнение помесячной выручки, рост базы, популярные залы и статистика.',
      monthlyCompare: 'Сравнение выручки по месяцам',
      customerGrowth: 'Рост базы VIP-клиентов',
      membershipDist: 'Распределение по уровням',
      reservationStats: 'Статистика бронирований',
      topCustomers: 'Самые частые VIP-гости',
      popularRooms: 'Самые популярные залы'
    },
    adminPanel: {
      heading: 'Панель Главного Администратора',
      desc: 'Управление администраторами и ролями, журнал аудита и резервное копирование данных.',
      totalAdmins: 'Всего сотрудников',
      activeAdmins: 'Активные аккаунты',
      dbRecords: 'Записей в базе',
      auditEvents: 'Событий в журнале',
      addAdminBtn: 'Добавить администратора',
      usersTitle: 'Администраторы и роли доступа',
      usersSub: 'Управляйте правами и статусом учётных записей',
      auditTitle: 'Журнал системных действий',
      auditSub: 'Полный аудит операций персонала',
      clearLogBtn: 'Очистить журнал',
      backupTitle: 'Резервная копия данных (JSON)',
      backupSub: 'Экспорт или восстановление всех данных клуба',
      exportBtn: 'Скачать JSON копию',
      importBtn: 'Восстановить из JSON',
      roleCol: 'Роль / Должность',
      accountStatus: 'Статус аккаунта',
      toggleStatus: 'Переключить статус'
    },
    settings: {
      heading: 'Настройки клуба и системы',
      desc: 'Название ресторана, логотип, профиль, язык интерфейса, валюта и тема.',
      identityTitle: 'Бренд и контакты ресторана',
      workspaceTitle: 'Профиль, язык, валюта и тема',
      languageLabel: 'Язык интерфейса',
      currencyLabel: 'Валюта по умолчанию',
      themeLabel: 'Цветовая тема',
      saveBtn: 'Сохранить настройки',
      resetBtn: 'Сбросить демо-данные'
    },
    hero: {
      searchAny: 'Поиск по всему клубу...',
      welcomeBack: 'С возвращением,',
      clubTodaySub: 'Вот что происходит в вашем клубе сегодня.',
      revenueBreakdown: 'Структура выручки',
      restaurantShare: 'Ресторан и залы',
      vipServicesShare: 'VIP-услуги',
      otherShare: 'Меню и прочее',
      clubMotto: 'Роскошь. Комфорт. Престиж.',
      viewDetails: 'Подробнее'
    },
    hall: {
      heading: 'Карта зала и столы',
      desc: 'Управляйте столами основного зала, террасы и VIP-зоны, принимайте заказы и закрывайте счета.',
      addBtn: 'Добавить стол',
      allZones: 'Все зоны',
      tableOrder: 'Заказ стола',
      addDish: 'Добавить блюдо',
      closeBill: 'Закрыть счёт (Оплата)',
      seatGuest: 'Посадить гостя',
      currentBill: 'Текущий счёт',
      emptyTable: 'Заказ пуст',
      tableNumber: 'Номер стола',
      zone: 'Зона',
      seats: 'Мест'
    },
    menu: {
      heading: 'Меню ресторана',
      desc: 'Каталог блюд и напитков. Добавляйте позиции в корзину и оформляйте заказы.',
      addBtn: 'Добавить блюдо',
      searchPh: 'Поиск блюд...',
      allCategories: 'Все',
      chefSpecial: 'От Шефа',
      available: 'В наличии',
      soldOut: 'Закончилось',
      prepTime: 'мин',
      sendToTable: 'В корзину',
      perServing: 'порция',
      orderSummary: 'Итог заказа',
      customerName: 'Имя гостя (или VIP-клиент)',
      selectTable: 'Выберите стол или VIP-зал',
      orderType: 'Тип заказа',
      orderTypes: ['В зале (Dine In)', 'VIP-зал (Private)', 'С собой (Takeaway)'],
      orderItems: 'Позиции заказа',
      emptyCart: 'Корзина пуста — выберите блюда слева',
      subtotal: 'Сумма блюд',
      serviceTax: 'Сервис (10%)',
      discount: 'Скидка',
      grandTotal: 'Итого к оплате',
      promoPh: 'Промокод (напр. JANONA10)',
      applyBtn: 'Применить',
      placeOrderBtn: 'Оформить заказ'
    }
  },
  en: {
    common: {
      add: 'Add',
      edit: 'Edit',
      delete: 'Delete',
      save: 'Save',
      cancel: 'Cancel',
      close: 'Close',
      search: 'Search',
      clear: 'Clear',
      all: 'All',
      status: 'Status',
      actions: 'Actions',
      date: 'Date',
      notes: 'Notes',
      amount: 'Amount',
      guests: 'Guests',
      viewAll: 'View All',
      manage: 'Manage',
      confirmDelete: 'Confirm Deletion',
      logout: 'Sign Out',
      newReservation: 'New Reservation',
      active: 'Active',
      inactive: 'Disabled',
      noData: 'No records found',
      required: 'Required field'
    },
    nav: {
      groups: {
        operations: 'Club Operations',
        clientele: 'VIP Clientele',
        treasury: 'Treasury & Admin'
      },
      dashboard: 'Dashboard',
      hall: 'Dining Hall',
      menu: 'Menu',
      reservations: 'Reservations',
      rooms: 'Private Rooms',
      services: 'Exclusive Services',
      customers: 'VIP Customers',
      memberships: 'Memberships',
      finance: 'Payments & Finance',
      reports: 'Reports & Analytics',
      adminPanel: 'Admin Panel',
      settings: 'Settings'
    },
    pageMeta: {
      dashboard: {
        title: 'Executive Overview',
        subtitle: 'Live private club metrics, quick actions & daily concierge desk'
      },
      hall: {
        title: 'Main Dining Hall & Tables',
        subtitle: 'Floor plan, live seating status & active table orders'
      },
      menu: {
        title: 'Restaurant Menu',
        subtitle: 'Culinary catalog, pricing & table order dispatch'
      },
      customers: {
        title: 'VIP Customer Directory',
        subtitle: 'Manage profiles, visit logs, reservations & spending'
      },
      memberships: {
        title: 'VIP Membership Tiers',
        subtitle: 'Gold, Platinum & Diamond privileges and tier assignment'
      },
      rooms: {
        title: 'Private Dining Rooms',
        subtitle: 'Salon availability, pricing, capacity & schedules'
      },
      reservations: {
        title: 'Reservation Desk',
        subtitle: 'Conflict-free room booking & bespoke service orchestration'
      },
      services: {
        title: 'Exclusive VIP Services',
        subtitle: 'Curated hospitality experiences & pricing'
      },
      finance: {
        title: 'Payments & Finance',
        subtitle: 'Revenue ledger, reservation balances & settlements'
      },
      reports: {
        title: 'Reports & Analytics',
        subtitle: 'Performance trends, clientele growth & room yield'
      },
      adminPanel: {
        title: 'Super Admin Panel',
        subtitle: 'Staff accounts, role permissions, audit trail & JSON backup'
      },
      settings: {
        title: 'Club Settings',
        subtitle: 'Brand identity, profile, language, currency & theme'
      }
    },
    auth: {
      loginTitle: 'Administrator Sign In',
      loginSubtitle: 'Access the VIP restaurant management console',
      emailOrUser: 'Email or Username',
      emailOrUserPh: 'admin@janonaclub.uz or admin',
      password: 'Password',
      passwordPh: 'Enter your password',
      rememberMe: 'Remember me on this workstation',
      signInBtn: 'Sign In to Console',
      demoAdmin: 'Demo Admin',
      autoFill: 'Auto-Fill',
      noAccount: 'New concierge or administrator?',
      createAccount: 'Create an account',
      registerTitle: 'Register Administrator',
      registerSubtitle: 'Create your management credentials',
      firstName: 'First Name',
      lastName: 'Last Name',
      phone: 'Phone Number',
      email: 'Email Address',
      confirmPassword: 'Confirm Password',
      registerBtn: 'Create Administrator Account',
      hasAccount: 'Already have administrator access?',
      signInLink: 'Sign in instead',
      showcaseEyebrow: 'Private Hospitality Suite',
      showcaseHeadline: 'Curated luxury dining, orchestrated with precision.',
      showcaseDesc:
        'Command your VIP member registry, private salon schedules, bespoke concierge services, and financial treasury from one console.',
      pillar1Title: '3 Tiers',
      pillar1Desc: 'Gold, Platinum & Diamond',
      pillar2Title: '6 Salons',
      pillar2Desc: 'Conflict-Free Room Booking',
      pillar3Title: 'UZS',
      pillar3Desc: 'Live Treasury & Reports'
    },
    dashboard: {
      quickGuideTitle: 'Quick Operations Guide',
      quickGuideDesc: 'Everything is connected — jump directly to common daily workflows:',
      step1: '1. Add VIP Customer',
      step2: '2. Book Private Room',
      step3: '3. Record Payment',
      step4: '4. Open Admin Panel',
      totalCustomers: 'Total VIP Customers',
      activeMemberships: 'Active VIP Memberships',
      todayReservations: "Today's Reservations",
      availableRooms: 'Available Private Rooms',
      totalRevenue: 'Total Restaurant Revenue',
      monthlyRevenue: 'Monthly Revenue',
      verifiedMembers: 'Verified VIP members',
      liveService: 'Live Service',
      readyToBook: 'Ready for immediate seating',
      currentMonth: 'Current Month',
      revenueTrajectory: 'Revenue Trajectory',
      revenueTrajectorySub: 'Interactive ledger breakdown across dining & services',
      sixMonths: '6 Months',
      sevenDays: 'Last 7 Days',
      todayOverview: "Today's Restaurant Overview",
      todayOverviewSub: 'Salon status & evening VIP arrivals',
      bookRoom: 'Book Salon',
      noTodayBookings: 'No private room bookings scheduled for today yet.',
      recentReservations: 'Recent Reservations',
      recentReservationsSub: 'Latest private room bookings',
      popularServices: 'Popular VIP Services',
      popularServicesSub: 'Most requested concierge upgrades',
      recentActivities: 'Recent Customer Activities',
      recentActivitiesSub: 'Real-time concierge log',
      bookingsSuffix: 'bookings'
    },
    customers: {
      heading: 'VIP Clientele Registry',
      desc: 'Add, edit, search, and inspect complete visit, reservation, and spending histories.',
      addBtn: 'Add VIP Customer',
      searchPh: 'Search by name, phone, email, or VIP ID...',
      allLevels: 'All Levels',
      member: 'Member',
      memberId: 'Membership ID',
      level: 'Level',
      contact: 'Contact',
      registered: 'Registered',
      visits: 'Visits',
      spending: 'Total Spending',
      profileBtn: 'Profile',
      visitsTab: 'Visit History',
      reservationsTab: 'Reservation History',
      paymentsTab: 'Payment History',
      logVisitBtn: 'Log Visit'
    },
    memberships: {
      heading: 'VIP Membership Architecture',
      desc: 'Manage Gold, Platinum, and Diamond circles and assign member privileges.',
      assignTitle: 'Assign & Upgrade Member Levels',
      assignSub: 'Changes apply immediately across all desks',
      previewTitle: 'Digital VIP Card Preview',
      previewSub: 'Click any member row to inspect their issued card',
      activeMembers: 'Active Members',
      totalSpend: 'Spend',
      privilege: 'Exclusive Privilege'
    },
    rooms: {
      heading: 'VIP Rooms',
      desc: 'Exclusive private salons curated for luxury hospitality',
      addBtn: 'Add Private Room',
      searchPh: 'Search room...',
      allRooms: 'All Salons',
      capacity: 'Max Capacity',
      guestsUnit: 'Guests',
      price: 'Salon Rate',
      roomStatus: 'Room Status',
      reserveBtn: 'Reserve Room',
      bookedBtn: 'Booked',
      detailsBtn: 'Details',
      scheduleBtn: 'Schedule',
      statusLabels: {
        Available: 'Available',
        Reserved: 'Reserved',
        Occupied: 'Occupied',
        Maintenance: 'Maintenance'
      }
    },
    reservations: {
      heading: 'Private Room Reservations',
      desc: 'Schedule private dining sessions with automatic overlap protection and service add-ons.',
      addBtn: 'Create Reservation',
      searchPh: 'Search guest, private room, or request...',
      allBookings: 'All Bookings',
      vipGuest: 'VIP Guest',
      room: 'Private Room',
      dateTime: 'Date & Time',
      servicesCol: 'Services',
      totalBill: 'Total Bill',
      roomOnly: 'Room only',
      cancelBooking: 'Cancel'
    },
    services: {
      heading: 'Exclusive VIP Services',
      desc: 'Curate concierge add-ons, set bespoke pricing, and assign experiences to reservations.',
      addBtn: 'Add VIP Service',
      searchPh: 'Search services by name or category...',
      assignBtn: 'Assign to Booking',
      bookingsCount: 'active/past bookings'
    },
    finance: {
      heading: 'Payments & Treasury',
      desc: 'Track VIP customer settlements, reservation balances, and daily to monthly revenue.',
      recordBtn: 'Record Payment',
      daily: 'Daily Revenue',
      weekly: 'Weekly Revenue (7d)',
      monthly: 'Monthly Revenue',
      totalVipSpend: 'Total VIP Spending',
      outstanding: 'Outstanding Balances',
      ledgerTitle: 'Reservation Payment Ledger',
      ledgerSub: 'Compare total charges against received payments',
      historyTitle: 'Transaction History',
      historySub: 'Filter recorded settlements by date range, method, or member',
      settleBtn: 'Settle Balance',
      settled: 'Settled',
      balanceDue: 'Balance Due',
      paidInFull: 'Paid in full'
    },
    reports: {
      heading: 'Executive Reports & Analytics',
      desc: 'Interactive revenue comparisons, member growth, salon popularity, and booking metrics.',
      monthlyCompare: 'Monthly Revenue Comparison',
      customerGrowth: 'VIP Customer Growth',
      membershipDist: 'Membership Distribution',
      reservationStats: 'Reservation Statistics',
      topCustomers: 'Most Frequently Visited VIP Customers',
      popularRooms: 'Most Popular Private Rooms'
    },
    adminPanel: {
      heading: 'Super Admin Control Panel',
      desc: 'Manage administrator accounts, access roles, system audit logs, and data backups.',
      totalAdmins: 'Total Staff Accounts',
      activeAdmins: 'Active Accounts',
      dbRecords: 'Database Records',
      auditEvents: 'Audit Events',
      addAdminBtn: 'Add Staff / Admin',
      usersTitle: 'Administrator & Staff Directory',
      usersSub: 'Create accounts, assign roles, or toggle system access',
      auditTitle: 'System Audit & Activity Log',
      auditSub: 'Chronological operational trail across all modules',
      clearLogBtn: 'Clear Log',
      backupTitle: 'System Backup & Restore (JSON)',
      backupSub: 'Export all club data to a local JSON file or restore from a backup',
      exportBtn: 'Export JSON Backup',
      importBtn: 'Import JSON Backup',
      roleCol: 'Role / Access',
      accountStatus: 'Account Status',
      toggleStatus: 'Toggle Status'
    },
    settings: {
      heading: 'Club & System Settings',
      desc: 'Customize restaurant identity, administrator profile, language, currency, and theme.',
      identityTitle: 'Restaurant Identity & Logo',
      workspaceTitle: 'Administrator, Language, Currency & Theme',
      languageLabel: 'Interface Language',
      currencyLabel: 'Default Currency',
      themeLabel: 'Visual Theme',
      saveBtn: 'Save All Settings',
      resetBtn: 'Reset Demo Data'
    },
    hero: {
      searchAny: 'Search anything...',
      welcomeBack: 'Welcome back,',
      clubTodaySub: "Here's what's happening at your club today.",
      revenueBreakdown: 'Revenue Breakdown',
      restaurantShare: 'Restaurant',
      vipServicesShare: 'VIP Services',
      otherShare: 'Menu & Other',
      clubMotto: 'Luxury. Comfort. Prestige.',
      viewDetails: 'View Details'
    },
    hall: {
      heading: 'Dining Hall & Floor Plan',
      desc: 'Manage tables across the Main Hall, Terrace, Lounge Bar, and VIP Alcoves with live billing.',
      addBtn: 'Add Table',
      allZones: 'All Zones',
      tableOrder: 'Table Order',
      addDish: 'Add Dish',
      closeBill: 'Close Bill & Pay',
      seatGuest: 'Assign VIP Guest',
      currentBill: 'Current Bill',
      emptyTable: 'No active order',
      tableNumber: 'Table Number',
      zone: 'Zone',
      seats: 'Seats'
    },
    menu: {
      heading: 'Menu',
      desc: 'Manage dishes, build live guest orders, apply VIP discounts, and dispatch to tables.',
      addBtn: 'Add Dish',
      searchPh: 'Search foods...',
      allCategories: 'All',
      chefSpecial: "Chef's Signature",
      available: 'Available',
      soldOut: 'Sold Out',
      prepTime: 'min',
      sendToTable: 'Add to cart',
      perServing: 'serving',
      orderSummary: 'Order Summary',
      customerName: 'Customer Name',
      selectTable: 'Table Location',
      orderType: 'Order Type',
      orderTypes: ['Dine In', 'VIP Private Room', 'Takeaway'],
      orderItems: 'Order Items',
      emptyCart: 'No items yet — add dishes from the menu',
      subtotal: 'Subtotal',
      serviceTax: 'Service & Tax (10%)',
      discount: 'Discount',
      grandTotal: 'Grand Total',
      promoPh: 'Enter promo code (JANONA10)',
      applyBtn: 'Apply',
      placeOrderBtn: 'Place an Order'
    }
  }
};

export function createTranslator(lang = 'uz') {
  const dict = TRANSLATIONS[lang] || TRANSLATIONS.uz;
  return (path) => {
    const keys = path.split('.');
    let cur = dict;
    for (const k of keys) {
      if (cur && Object.prototype.hasOwnProperty.call(cur, k)) {
        cur = cur[k];
      } else {
        let fb = TRANSLATIONS.en;
        for (const fk of keys) {
          fb = fb?.[fk];
        }
        return fb ?? path;
      }
    }
    return cur;
  };
}
