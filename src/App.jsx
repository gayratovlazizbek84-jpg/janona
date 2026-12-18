import React, { useEffect, useMemo, useState } from 'react';
import AppLayout from './components/AppLayout';
import ToastContainer from './components/ToastContainer';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import CustomersPage from './pages/CustomersPage';
import MembershipsPage from './pages/MembershipsPage';
import RoomsPage from './pages/RoomsPage';
import ReservationsPage from './pages/ReservationsPage';
import ServicesPage from './pages/ServicesPage';
import FinancePage from './pages/FinancePage';
import ReportsPage from './pages/ReportsPage';
import AdminPanelPage from './pages/AdminPanelPage';
import HallPage from './pages/HallPage';
import MenuPage from './pages/MenuPage';
import ClientPortalPage from './pages/ClientPortalPage';
import StaffPortalPage from './pages/StaffPortalPage';
import SettingsPage from './pages/SettingsPage';
import {
  clearAuthSession,
  loadAppState,
  loadAuthSession,
  resetAppState,
  saveAppState,
  saveAuthSession
} from './data/storage';
import { fetchCloudState, saveCloudState } from './data/supabase';
import { formatMoney, generateId } from './data/formatters';
import { getTodayISO } from './data/seedData';
import { createTranslator } from './data/translations';

function nowTimestamp() {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${getTodayISO()} ${hh}:${mm}`;
}

export default function App() {
  const [state, setState] = useState(() => loadAppState());
  const [session, setSession] = useState(() => loadAuthSession());
  const [authMode, setAuthMode] = useState('login');
  const [activePage, setActivePage] = useState('dashboard');
  const [toasts, setToasts] = useState([]);
  const [preselectRoomId, setPreselectRoomId] = useState(null);
  const [openNewReservationTrigger, setOpenNewReservationTrigger] = useState(false);
  const [clientScreenMode, setClientScreenMode] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.location.search.includes('mode=client') || window.location.hash === '#client';
  });
  const [staffScreenMode, setStaffScreenMode] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.location.search.includes('mode=staff') || window.location.hash === '#staff';
  });
  const isAdminSession =
    Boolean(session) &&
    (session.role === 'Super Admin' ||
      session.role === 'General Director' ||
      session.email === 'admin@janonaclub.uz' ||
      session.email === 'admin@aureliaclub.uz');
  const isStaffLocked = staffScreenMode || (Boolean(session) && !isAdminSession);

  const language = state.settings.language || 'uz';
  const t = useMemo(() => createTranslator(language), [language]);

  useEffect(() => {
    let active = true;
    fetchCloudState().then((cloud) => {
      if (active && cloud && Array.isArray(cloud.customers)) {
        setState((prev) => ({
          ...prev,
          ...cloud,
          settings: { ...prev.settings, ...(cloud.settings || {}) }
        }));
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    saveAppState(state);
    saveCloudState(state);
  }, [state]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.settings.theme || 'janona-emerald');
    document.title = `${state.settings.restaurantName} — VIP Restaurant Club`;
  }, [state.settings.theme, state.settings.restaurantName]);

  const notify = (type, title, message) => {
    const id = generateId('toast');
    setToasts((prev) => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((tItem) => tItem.id !== id));
    }, 4200);
  };

  const logActivity = (prevState, text, type = 'general') => [
    { id: generateId('act'), text, timestamp: nowTimestamp(), type },
    ...prevState.activities
  ].slice(0, 40);

  const handleChangeLanguage = (langCode) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        language: langCode
      }
    }));
  };

  const handleLoginSuccess = (user, rememberMe) => {
    saveAuthSession(user, rememberMe);
    setSession({
      userId: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role || 'Super Admin'
    });
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        adminFirstName: user.firstName,
        adminLastName: user.lastName,
        adminRole: user.role || prev.settings.adminRole
      }
    }));
    notify('success', 'Welcome', `${user.firstName} ${user.lastName}`);
  };

  const handleRegisterSuccess = (payload) => {
    const newUser = {
      id: generateId('usr'),
      ...payload,
      username: payload.email.split('@')[0],
      role: 'Club Manager',
      status: 'Active'
    };
    setState((prev) => ({
      ...prev,
      users: [...prev.users, newUser]
    }));
    saveAuthSession(newUser, true);
    setSession({
      userId: newUser.id,
      email: newUser.email,
      firstName: newUser.firstName,
      lastName: newUser.lastName,
      role: newUser.role
    });
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        adminFirstName: newUser.firstName,
        adminLastName: newUser.lastName,
        adminRole: newUser.role
      }
    }));
    notify('success', 'Account Created', `${newUser.firstName} ${newUser.lastName}`);
  };

  const handleLogout = () => {
    clearAuthSession();
    setSession(null);
    setAuthMode('login');
    notify('info', t('common.logout'), 'Session closed.');
  };

  // Customer handlers
  const handleSaveCustomer = (payload) => {
    setState((prev) => {
      const isEdit = Boolean(payload.id);
      const customers = isEdit
        ? prev.customers.map((c) => (c.id === payload.id ? { ...c, ...payload } : c))
        : [{ ...payload, id: generateId('cust') }, ...prev.customers];
      const msg = isEdit
        ? `Updated VIP profile for ${payload.fullName}.`
        : `Registered new ${payload.membershipLevel} member ${payload.fullName}.`;
      return {
        ...prev,
        customers,
        activities: logActivity(prev, msg, 'customer')
      };
    });
    notify('success', t('common.save'), `${payload.fullName}`);
  };

  const handleDeleteCustomer = (customerId) => {
    const target = state.customers.find((c) => c.id === customerId);
    setState((prev) => ({
      ...prev,
      customers: prev.customers.filter((c) => c.id !== customerId),
      activities: logActivity(prev, `Removed VIP record for ${target?.fullName || 'customer'}.`, 'customer')
    }));
    notify('success', t('common.delete'), `${target?.fullName || 'Member'}`);
  };

  const handleAddVisit = (visitPayload) => {
    const cust = state.customers.find((c) => c.id === visitPayload.customerId);
    setState((prev) => ({
      ...prev,
      visits: [{ id: generateId('vis'), ...visitPayload }, ...prev.visits],
      activities: logActivity(
        prev,
        `Logged visit for ${cust?.fullName || 'VIP Guest'} in ${visitPayload.roomName}.`,
        'customer'
      )
    }));
    notify('success', t('customers.logVisitBtn'), `${cust?.fullName || 'VIP Member'}`);
  };

  const handleUpdateCustomerTier = (customerId, newTier) => {
    const cust = state.customers.find((c) => c.id === customerId);
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.id === customerId ? { ...c, membershipLevel: newTier } : c
      ),
      activities: logActivity(
        prev,
        `Updated ${cust?.fullName || 'member'} tier to ${newTier}.`,
        'customer'
      )
    }));
    notify('success', t('memberships.heading'), `${cust?.fullName} → ${newTier}`);
  };

  // Room handlers
  const handleSaveRoom = (payload) => {
    setState((prev) => {
      const isEdit = Boolean(payload.id);
      const rooms = isEdit
        ? prev.rooms.map((r) => (r.id === payload.id ? { ...r, ...payload } : r))
        : [...prev.rooms, { ...payload, id: generateId('room') }];
      return {
        ...prev,
        rooms,
        activities: logActivity(
          prev,
          `${isEdit ? 'Updated' : 'Added'} private room ${payload.name} (${payload.roomNumber}).`,
          'room'
        )
      };
    });
    notify('success', t('common.save'), `${payload.name}`);
  };

  const handleDeleteRoom = (roomId) => {
    const room = state.rooms.find((r) => r.id === roomId);
    setState((prev) => ({
      ...prev,
      rooms: prev.rooms.filter((r) => r.id !== roomId),
      activities: logActivity(prev, `Removed private room ${room?.name || roomId}.`, 'room')
    }));
    notify('success', t('common.delete'), `${room?.name || 'Room'}`);
  };

  const handleQuickRoomStatus = (roomId, status) => {
    const room = state.rooms.find((r) => r.id === roomId);
    setState((prev) => ({
      ...prev,
      rooms: prev.rooms.map((r) => (r.id === roomId ? { ...r, status } : r)),
      activities: logActivity(prev, `${room?.name || 'Room'} status changed to ${status}.`, 'room')
    }));
    notify('info', t('rooms.roomStatus'), `${room?.name} → ${status}`);
  };

  // Reservation handlers
  const handleSaveReservation = (payload) => {
    const cust = state.customers.find((c) => c.id === payload.customerId);
    const guestLabel = payload.guestName || cust?.fullName || 'Guest';
    const room =
      (state.hallTables || []).find((tb) => tb.id === payload.roomId) ||
      state.rooms.find((r) => r.id === payload.roomId);
    const roomLabel = room?.number || room?.name || 'Table';
    setState((prev) => {
      const isEdit = Boolean(payload.id);
      const reservations = isEdit
        ? prev.reservations.map((r) => (r.id === payload.id ? { ...r, ...payload } : r))
        : [{ ...payload, id: generateId('res') }, ...prev.reservations];
      return {
        ...prev,
        reservations,
        activities: logActivity(
          prev,
          `${isEdit ? 'Updated' : 'Booked'} ${roomLabel} for ${guestLabel} on ${payload.date}.`,
          'reservation'
        )
      };
    });
    notify('success', t('nav.reservations'), `${roomLabel} — ${guestLabel}`);
  };

  const handleChangeReservationStatus = (resId, status) => {
    const target = state.reservations.find((r) => r.id === resId);
    const cust = state.customers.find((c) => c.id === target?.customerId);
    setState((prev) => ({
      ...prev,
      reservations: prev.reservations.map((r) => (r.id === resId ? { ...r, status } : r)),
      activities: logActivity(
        prev,
        `Reservation for ${cust?.fullName || 'VIP'} marked as ${status}.`,
        'reservation'
      )
    }));
    notify('info', t('common.status'), `${status}`);
  };

  const handleDeleteReservation = (resId) => {
    setState((prev) => ({
      ...prev,
      reservations: prev.reservations.filter((r) => r.id !== resId),
      activities: logActivity(prev, `Deleted reservation ${resId}.`, 'reservation')
    }));
    notify('success', t('common.delete'), resId);
  };

  // Service handlers
  const handleSaveService = (payload) => {
    setState((prev) => {
      const isEdit = Boolean(payload.id);
      const services = isEdit
        ? prev.services.map((s) => (s.id === payload.id ? { ...s, ...payload } : s))
        : [...prev.services, { ...payload, id: generateId('srv') }];
      return {
        ...prev,
        services,
        activities: logActivity(prev, `${isEdit ? 'Updated' : 'Added'} VIP service: ${payload.name}.`, 'service')
      };
    });
    notify('success', t('common.save'), `${payload.name}`);
  };

  const handleDeleteService = (srvId) => {
    const srv = state.services.find((s) => s.id === srvId);
    setState((prev) => ({
      ...prev,
      services: prev.services.filter((s) => s.id !== srvId),
      reservations: prev.reservations.map((r) => ({
        ...r,
        serviceIds: (r.serviceIds || []).filter((id) => id !== srvId)
      })),
      activities: logActivity(prev, `Removed VIP service: ${srv?.name || srvId}.`, 'service')
    }));
    notify('success', t('common.delete'), `${srv?.name || 'Service'}`);
  };

  const handleAssignServiceToReservation = (reservationId, serviceId) => {
    const srv = state.services.find((s) => s.id === serviceId);
    const res = state.reservations.find((r) => r.id === reservationId);
    if (res && (res.serviceIds || []).includes(serviceId)) {
      notify('warning', srv?.name, 'Already assigned');
      return;
    }
    setState((prev) => ({
      ...prev,
      reservations: prev.reservations.map((r) =>
        r.id === reservationId
          ? { ...r, serviceIds: [...(r.serviceIds || []), serviceId] }
          : r
      ),
      activities: logActivity(prev, `Added "${srv?.name}" to reservation on ${res?.date}.`, 'service')
    }));
    notify('success', t('services.assignBtn'), `${srv?.name}`);
  };

  // Finance handlers
  const handleAddTransaction = (payload) => {
    const cust = state.customers.find((c) => c.id === payload.customerId);
    setState((prev) => ({
      ...prev,
      transactions: [{ id: generateId('tx'), ...payload }, ...prev.transactions],
      activities: logActivity(
        prev,
        `Recorded ${formatMoney(payload.amount, prev.settings.currency)} payment from ${cust?.fullName || 'VIP'}.`,
        'payment'
      )
    }));
    notify('success', t('finance.recordBtn'), formatMoney(payload.amount, state.settings.currency));
  };

  const handleDeleteTransaction = (txId) => {
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((tx) => tx.id !== txId),
      activities: logActivity(prev, `Removed financial transaction ${txId}.`, 'payment')
    }));
    notify('success', t('common.delete'), txId);
  };

  // Admin Panel handlers
  const handleSaveAdminUser = (payload) => {
    setState((prev) => {
      const isEdit = Boolean(payload.id);
      const users = isEdit
        ? prev.users.map((u) => {
            if (u.id !== payload.id) return u;
            return {
              ...u,
              ...payload,
              password: payload.password ? payload.password : u.password
            };
          })
        : [...prev.users, { ...payload, id: generateId('usr') }];
      return {
        ...prev,
        users,
        activities: logActivity(
          prev,
          `${isEdit ? 'Updated' : 'Created'} staff account ${payload.firstName} ${payload.lastName} (${payload.role}).`,
          'admin'
        )
      };
    });
    notify('success', t('nav.adminPanel'), `${payload.firstName} ${payload.lastName}`);
  };

  const handleDeleteAdminUser = (userId) => {
    const target = state.users.find((u) => u.id === userId);
    setState((prev) => ({
      ...prev,
      users: prev.users.filter((u) => u.id !== userId),
      activities: logActivity(prev, `Deleted admin account ${target?.email || userId}.`, 'admin')
    }));
    notify('success', t('common.delete'), target?.email || '');
  };

  const handleToggleAdminStatus = (userId) => {
    const target = state.users.find((u) => u.id === userId);
    const nextStatus = (target?.status || 'Active') === 'Active' ? 'Disabled' : 'Active';
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === userId ? { ...u, status: nextStatus } : u)),
      activities: logActivity(
        prev,
        `Changed status for ${target?.email} to ${nextStatus}.`,
        'admin'
      )
    }));
    notify('info', t('adminPanel.accountStatus'), `${target?.firstName} → ${nextStatus}`);
  };

  const handleClearActivities = () => {
    setState((prev) => ({ ...prev, activities: [] }));
    notify('info', t('adminPanel.clearLogBtn'), 'Activity log cleared.');
  };

  const handleExportBackup = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vip-club-backup-${getTodayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('success', t('adminPanel.exportBtn'), `vip-club-backup-${getTodayISO()}.json`);
  };

  const handleImportBackup = (rawJson) => {
    try {
      const parsed = JSON.parse(rawJson);
      if (!Array.isArray(parsed.customers) || !Array.isArray(parsed.rooms) || !Array.isArray(parsed.reservations)) {
        notify('error', 'Import Error', 'Invalid backup structure.');
        return;
      }
      setState((prev) => ({
        ...prev,
        ...parsed,
        settings: {
          ...prev.settings,
          ...(parsed.settings || {})
        }
      }));
      notify('success', t('adminPanel.importBtn'), 'Backup restored.');
    } catch {
      notify('error', 'Import Error', 'Could not parse JSON file.');
    }
  };

  // Hall Tables handlers
  const handleSaveTable = (payload) => {
    setState((prev) => {
      const isEdit = Boolean(payload.id);
      const list = prev.hallTables || [];
      const hallTables = isEdit
        ? list.map((tb) => (tb.id === payload.id ? { ...tb, ...payload } : tb))
        : [...list, { ...payload, id: generateId('tbl') }];
      return {
        ...prev,
        hallTables,
        activities: logActivity(prev, `${isEdit ? 'Updated' : 'Added'} ${payload.number} (${payload.zone}).`, 'room')
      };
    });
    notify('success', t('nav.hall'), payload.number);
  };

  const handleDeleteTable = (tableId) => {
    const target = (state.hallTables || []).find((tb) => tb.id === tableId);
    setState((prev) => ({
      ...prev,
      hallTables: (prev.hallTables || []).filter((tb) => tb.id !== tableId),
      activities: logActivity(prev, `Removed ${target?.number || 'table'}.`, 'room')
    }));
    notify('success', t('common.delete'), target?.number || '');
  };

  const handleAddDishToTable = (tableId, menuItemId) => {
    const dish = (state.menuItems || []).find((m) => m.id === menuItemId);
    const table = (state.hallTables || []).find((tb) => tb.id === tableId);
    setState((prev) => ({
      ...prev,
      hallTables: (prev.hallTables || []).map((tb) => {
        if (tb.id !== tableId) return tb;
        const items = tb.orderItems || [];
        const existing = items.find((i) => i.menuItemId === menuItemId);
        const nextItems = existing
          ? items.map((i) => (i.menuItemId === menuItemId ? { ...i, qty: i.qty + 1 } : i))
          : [...items, { menuItemId, qty: 1 }];
        return {
          ...tb,
          status: tb.status === 'Available' ? 'Occupied' : tb.status,
          orderItems: nextItems
        };
      }),
      activities: logActivity(prev, `${table?.number || 'Table'} — added ${dish?.name || 'item'}.`, 'service')
    }));
    notify('success', t('hall.tableOrder'), `${table?.number}: +1 ${dish?.name}`);
  };

  const handleUpdateDishQty = (tableId, menuItemId, delta) => {
    setState((prev) => ({
      ...prev,
      hallTables: (prev.hallTables || []).map((tb) => {
        if (tb.id !== tableId) return tb;
        const nextItems = (tb.orderItems || [])
          .map((i) => (i.menuItemId === menuItemId ? { ...i, qty: i.qty + delta } : i))
          .filter((i) => i.qty > 0);
        return { ...tb, orderItems: nextItems };
      })
    }));
  };

  const handleCloseTableBill = (tableId, amount, method) => {
    const table = (state.hallTables || []).find((tb) => tb.id === tableId);
    const customerId = table?.customerId || state.customers[0]?.id || '';
    setState((prev) => ({
      ...prev,
      transactions: [
        {
          id: generateId('tx'),
          customerId,
          reservationId: '',
          amount,
          method,
          date: getTodayISO(),
          notes: `${table?.number || 'Hall Table'} (${table?.zone || 'Main Hall'}) bill settlement`
        },
        ...prev.transactions
      ],
      hallTables: (prev.hallTables || []).map((tb) =>
        tb.id === tableId ? { ...tb, orderItems: [], status: 'Cleaning', customerId: '' } : tb
      ),
      activities: logActivity(
        prev,
        `${table?.number || 'Table'} bill settled — ${formatMoney(amount, prev.settings.currency)}.`,
        'payment'
      )
    }));
    notify('success', t('hall.closeBill'), formatMoney(amount, state.settings.currency));
  };

  // Menu handlers
  const handleSaveMenuItem = (payload) => {
    setState((prev) => {
      const isEdit = Boolean(payload.id);
      const list = prev.menuItems || [];
      const menuItems = isEdit
        ? list.map((m) => (m.id === payload.id ? { ...m, ...payload } : m))
        : [{ ...payload, id: generateId('menu') }, ...list];
      return {
        ...prev,
        menuItems,
        activities: logActivity(prev, `${isEdit ? 'Updated' : 'Added'} menu item: ${payload.name}.`, 'service')
      };
    });
    notify('success', t('nav.menu'), payload.name);
  };

  const handleDeleteMenuItem = (itemId) => {
    const target = (state.menuItems || []).find((m) => m.id === itemId);
    setState((prev) => ({
      ...prev,
      menuItems: (prev.menuItems || []).filter((m) => m.id !== itemId),
      activities: logActivity(prev, `Removed menu item: ${target?.name || itemId}.`, 'service')
    }));
    notify('success', t('common.delete'), target?.name || '');
  };

  const handleToggleMenuAvailability = (itemId) => {
    setState((prev) => ({
      ...prev,
      menuItems: (prev.menuItems || []).map((m) =>
        m.id === itemId ? { ...m, available: !m.available } : m
      )
    }));
  };

  const handlePlaceMenuOrder = ({ orderNumber, items, customerId, guestName, locationId, orderType, grandTotal }) => {
    const matchedTable = (state.hallTables || []).find((tb) => tb.id === locationId);
    const matchedRoom = state.rooms.find((rm) => rm.id === locationId);
    const isDineInTable = Boolean(matchedTable) && !String(orderType).toLowerCase().includes('take');
    const nowTime = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

    setState((prev) => {
      let nextHallTables = prev.hallTables || [];
      let nextTransactions = prev.transactions;

      if (isDineInTable && matchedTable) {
        nextHallTables = nextHallTables.map((tb) => {
          if (tb.id !== matchedTable.id) return tb;
          const merged = [...(tb.orderItems || [])];
          items.forEach((ord) => {
            const idx = merged.findIndex((m) => m.menuItemId === ord.menuItemId);
            if (idx >= 0) {
              merged[idx] = { ...merged[idx], qty: merged[idx].qty + ord.qty };
            } else {
              merged.push({ menuItemId: ord.menuItemId, qty: ord.qty });
            }
          });
          return {
            ...tb,
            status: 'Occupied',
            customerId: customerId || tb.customerId,
            orderItems: merged
          };
        });
      } else {
        nextTransactions = [
          {
            id: generateId('tx'),
            customerId: customerId || prev.customers[0]?.id || '',
            reservationId: '',
            amount: grandTotal,
            method: 'VIP Card',
            date: getTodayISO(),
            notes: `Menu POS (${orderType}) — ${guestName}${matchedRoom ? ` · ${matchedRoom.name}` : ''}`
          },
          ...prev.transactions
        ];
      }

      const targetLabel = matchedTable
        ? matchedTable.number
        : matchedRoom
        ? matchedRoom.name
        : orderType;

      const newRecent = {
        id: generateId('ord'),
        orderNumber: orderNumber || `#${57000 + (prev.posOrders || []).length}`,
        guestName,
        time: nowTime,
        orderType,
        location: targetLabel,
        progress: 35,
        total: grandTotal,
        status: 'Active'
      };

      return {
        ...prev,
        hallTables: nextHallTables,
        transactions: nextTransactions,
        posOrders: [newRecent, ...(prev.posOrders || [])].slice(0, 12),
        activities: logActivity(
          prev,
          `POS Order ${newRecent.orderNumber} (${targetLabel}) for ${guestName}: ${formatMoney(grandTotal, prev.settings.currency)}.`,
          isDineInTable ? 'service' : 'payment'
        )
      };
    });

    notify(
      'success',
      t('menu.orderSummary'),
      `${guestName} — ${formatMoney(grandTotal, state.settings.currency)}`
    );
  };

  const handleSaveDraftOrder = ({ orderNumber, guestName, orderType, location, total }) => {
    const nowTime = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    setState((prev) => ({
      ...prev,
      posOrders: [
        {
          id: generateId('ord'),
          orderNumber,
          guestName,
          time: nowTime,
          orderType,
          location,
          progress: 20,
          total,
          status: 'Draft'
        },
        ...(prev.posOrders || [])
      ].slice(0, 12)
    }));
    notify('info', t('menu.draftBtn'), `${orderNumber} saved as draft.`);
  };

  const handleClientBookTable = ({ guestName, guestPhone, tableId, date, time, guests, notes }) => {
    const table = (state.hallTables || []).find((tb) => tb.id === tableId);
    setState((prev) => ({
      ...prev,
      hallTables: (prev.hallTables || []).map((tb) =>
        tb.id === tableId ? { ...tb, status: 'Reserved' } : tb
      ),
      activities: logActivity(
        prev,
        `Client Booking: ${guestName} (${guestPhone}) reserved ${table?.number || 'Table'} on ${date} at ${time} (${guests} guests). ${notes ? `Note: ${notes}` : ''}`,
        'reservation'
      )
    }));
    notify('success', t('nav.reservations'), `${table?.number || 'Table'} — ${guestName}`);
  };

  const handleRequestBill = ({ tableId, tableNumber, guestName, amount }) => {
    const d = new Date();
    const createdAt = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    setState((prev) => ({
      ...prev,
      billRequests: [
        {
          id: generateId('bill'),
          tableId,
          tableNumber,
          guestName,
          amount,
          status: 'PendingAdmin',
          createdAt
        },
        ...(prev.billRequests || [])
      ],
      activities: logActivity(
        prev,
        `Hisob so'rovi: ${guestName} (${tableNumber}) — ${formatMoney(amount, prev.settings.currency)}.`,
        'payment'
      )
    }));
    notify('info', 'Hisob so‘rovi', `${tableNumber} adminga yuborildi.`);
  };

  const handleDispatchBillToStaff = (billId) => {
    const req = (state.billRequests || []).find((b) => b.id === billId);
    setState((prev) => ({
      ...prev,
      billRequests: (prev.billRequests || []).map((b) =>
        b.id === billId ? { ...b, status: 'SentToStaff' } : b
      ),
      activities: logActivity(
        prev,
        `Admin ${req?.tableNumber || 'stol'} hisobini ishchilarga yetkazdi.`,
        'admin'
      )
    }));
    notify('success', 'Ishchilarga yetkazildi', `${req?.tableNumber} topshirig‘i yuborildi.`);
  };

  const handleCompleteBillByStaff = (billId) => {
    const req = (state.billRequests || []).find((b) => b.id === billId);
    if (!req) return;
    setState((prev) => ({
      ...prev,
      billRequests: (prev.billRequests || []).map((b) =>
        b.id === billId ? { ...b, status: 'Completed' } : b
      ),
      transactions: [
        {
          id: generateId('tx'),
          customerId: prev.customers[0]?.id || '',
          reservationId: '',
          amount: Number(req.amount) || 0,
          method: 'Cash (UZS)',
          date: getTodayISO(),
          notes: `${req.tableNumber} (${req.guestName}) — ishchi tomonidan yopildi`
        },
        ...prev.transactions
      ],
      hallTables: (prev.hallTables || []).map((tb) =>
        tb.id === req.tableId ? { ...tb, orderItems: [], status: 'Cleaning', customerId: '' } : tb
      ),
      activities: logActivity(
        prev,
        `To'lov qabul qilindi: ${req.tableNumber} (${formatMoney(req.amount, prev.settings.currency)}).`,
        'payment'
      )
    }));
    notify('success', 'To‘lov qabul qilindi', `${req.tableNumber} hisobi yopildi.`);
  };

  const handleUpdateTableStatus = (tableId, nextStatus) => {
    const table = (state.hallTables || []).find((tb) => tb.id === tableId);
    setState((prev) => ({
      ...prev,
      hallTables: (prev.hallTables || []).map((tb) =>
        tb.id === tableId ? { ...tb, status: nextStatus } : tb
      ),
      activities: logActivity(prev, `${table?.number || 'Stol'} holati ${nextStatus} ga o'zgartirildi.`, 'room')
    }));
    notify('info', t('nav.hall'), `${table?.number} → ${nextStatus}`);
  };

  const handleMarkOrderReady = (orderId) => {
    setState((prev) => ({
      ...prev,
      posOrders: (prev.posOrders || []).map((o) =>
        o.id === orderId ? { ...o, progress: 100, status: 'Ready' } : o
      )
    }));
    notify('success', 'Oshxona', 'Buyurtma tayyor deb belgilandi.');
  };

  const handleSaveEmployee = (payload) => {
    setState((prev) => {
      const list = prev.employees || [];
      const isEdit = Boolean(payload.id);
      const employees = isEdit
        ? list.map((emp) => (emp.id === payload.id ? { ...emp, ...payload } : emp))
        : [{ ...payload, id: generateId('emp') }, ...list];
      return {
        ...prev,
        employees,
        activities: logActivity(
          prev,
          `${isEdit ? 'Updated' : 'Added'} employee ${payload.fullName} (${payload.position}) — ${formatMoney(payload.salary, prev.settings.currency)}.`,
          'admin'
        )
      };
    });
    notify('success', 'Xodim saqlandi', `${payload.fullName} (${payload.position})`);
  };

  const handleDeleteEmployee = (empId) => {
    const target = (state.employees || []).find((e) => e.id === empId);
    setState((prev) => ({
      ...prev,
      employees: (prev.employees || []).filter((e) => e.id !== empId),
      activities: logActivity(prev, `Removed employee ${target?.fullName || empId}.`, 'admin')
    }));
    notify('success', t('common.delete'), target?.fullName || '');
  };

  // Settings handlers
  const handleSaveSettings = (nextSettings) => {
    setState((prev) => ({
      ...prev,
      settings: nextSettings,
      activities: logActivity(prev, 'Updated club settings and preferences.', 'admin')
    }));
    notify('success', t('settings.saveBtn'), nextSettings.restaurantName);
  };

  const handleResetDemoData = () => {
    const fresh = resetAppState();
    setState(fresh);
    notify('info', t('settings.resetBtn'), 'Demo data restored.');
    return fresh.settings;
  };

  const triggerNewReservation = (roomId = null) => {
    setPreselectRoomId(roomId);
    setOpenNewReservationTrigger(true);
    setActivePage('reservations');
  };

  if (clientScreenMode) {
    return (
      <>
        <ClientPortalPage
          state={state}
          language={language}
          onChangeLanguage={handleChangeLanguage}
          t={t}
          onPlaceClientOrder={(payload) =>
            handlePlaceMenuOrder({
              ...payload,
              orderType: 'Dine In'
            })
          }
          onClientBookTable={handleClientBookTable}
          onRequestBill={handleRequestBill}
        />
        <ToastContainer
          toasts={toasts}
          onDismiss={(id) => setToasts((prev) => prev.filter((tItem) => tItem.id !== id))}
        />
      </>
    );
  }

  if (isStaffLocked) {
    return (
      <>
        <StaffPortalPage
          state={state}
          language={language}
          onChangeLanguage={handleChangeLanguage}
          t={t}
          standalone={true}
          onCompleteBillByStaff={handleCompleteBillByStaff}
          onSaveTable={handleSaveTable}
          onDeleteTable={handleDeleteTable}
          onAddDishToTable={handleAddDishToTable}
          onUpdateDishQty={handleUpdateDishQty}
          onCloseTableBill={handleCloseTableBill}
          onSaveMenuItem={handleSaveMenuItem}
          onDeleteMenuItem={handleDeleteMenuItem}
          onToggleMenuAvailability={handleToggleMenuAvailability}
          onPlaceMenuOrder={handlePlaceMenuOrder}
          onSaveDraftOrder={handleSaveDraftOrder}
          onSaveReservation={handleSaveReservation}
          onDeleteReservation={handleDeleteReservation}
          onChangeReservationStatus={handleChangeReservationStatus}
          onSaveCustomer={handleSaveCustomer}
          onDeleteCustomer={handleDeleteCustomer}
          onAddVisit={handleAddVisit}
          onSaveSettings={handleSaveSettings}
          onResetDemoData={handleResetDemoData}
        />
        <ToastContainer
          toasts={toasts}
          onDismiss={(id) => setToasts((prev) => prev.filter((tItem) => tItem.id !== id))}
        />
      </>
    );
  }

  if (!session) {
    return (
      <>
        {authMode === 'login' ? (
          <LoginPage
            settings={state.settings}
            users={state.users}
            language={language}
            onChangeLanguage={handleChangeLanguage}
            t={t}
            onLoginSuccess={handleLoginSuccess}
            onSwitchToRegister={() => setAuthMode('register')}
            onOpenClientScreen={() => {
              if (typeof window !== 'undefined') {
                window.history.replaceState(null, '', '?mode=client');
              }
              setClientScreenMode(true);
            }}
            onOpenStaffScreen={() => {
              if (typeof window !== 'undefined') {
                window.history.replaceState(null, '', '?mode=staff');
              }
              setStaffScreenMode(true);
            }}
          />
        ) : (
          <RegisterPage
            settings={state.settings}
            users={state.users}
            language={language}
            onChangeLanguage={handleChangeLanguage}
            t={t}
            onRegisterSuccess={handleRegisterSuccess}
            onSwitchToLogin={() => setAuthMode('login')}
          />
        )}
        <ToastContainer
          toasts={toasts}
          onDismiss={(id) => setToasts((prev) => prev.filter((tItem) => tItem.id !== id))}
        />
      </>
    );
  }

  const today = getTodayISO();
  const badges = {
    reservations: state.reservations.filter((r) => r.date === today && r.status !== 'Cancelled').length,
    rooms: state.rooms.filter((r) => r.status === 'Available').length,
    hall: (state.hallTables || []).filter((tb) => tb.status === 'Occupied').length,
    customers: state.customers.length,
    adminPanel: state.users.length
  };

  return (
    <>
      <AppLayout
        activePage={activePage}
        onNavigate={setActivePage}
        settings={state.settings}
        currentUser={session}
        onLogout={handleLogout}
        badges={badges}
        onQuickReserve={() => triggerNewReservation(null)}
        onOpenClientScreen={() => setClientScreenMode(true)}
        onOpenStaffScreen={() => setStaffScreenMode(true)}
        language={language}
        onChangeLanguage={handleChangeLanguage}
        t={t}
        state={state}
      >
        {activePage === 'dashboard' && (
          <DashboardPage
            state={state}
            t={t}
            onNavigate={setActivePage}
            onOpenNewReservation={() => triggerNewReservation(null)}
          />
        )}
        {activePage === 'hall' && (
          <HallPage
            state={state}
            t={t}
            onSaveTable={handleSaveTable}
            onDeleteTable={handleDeleteTable}
            onAddDishToTable={handleAddDishToTable}
            onUpdateDishQty={handleUpdateDishQty}
            onCloseTableBill={handleCloseTableBill}
          />
        )}
        {activePage === 'menu' && (
          <MenuPage
            state={state}
            t={t}
            onNavigate={setActivePage}
            onSaveMenuItem={handleSaveMenuItem}
            onDeleteMenuItem={handleDeleteMenuItem}
            onToggleMenuAvailability={handleToggleMenuAvailability}
            onPlaceMenuOrder={handlePlaceMenuOrder}
            onSaveDraftOrder={handleSaveDraftOrder}
          />
        )}
        {activePage === 'customers' && (
          <CustomersPage
            state={state}
            t={t}
            onSaveCustomer={handleSaveCustomer}
            onDeleteCustomer={handleDeleteCustomer}
            onAddVisit={handleAddVisit}
          />
        )}
        {activePage === 'memberships' && (
          <MembershipsPage
            state={state}
            t={t}
            onUpdateCustomerTier={handleUpdateCustomerTier}
          />
        )}
        {activePage === 'rooms' && (
          <RoomsPage
            state={state}
            t={t}
            onSaveRoom={handleSaveRoom}
            onDeleteRoom={handleDeleteRoom}
            onQuickStatusChange={handleQuickRoomStatus}
            onReserveRoom={(roomId) => triggerNewReservation(roomId)}
          />
        )}
        {activePage === 'reservations' && (
          <ReservationsPage
            state={state}
            t={t}
            onSaveReservation={handleSaveReservation}
            onDeleteReservation={handleDeleteReservation}
            onChangeReservationStatus={handleChangeReservationStatus}
            preselectRoomId={preselectRoomId}
            openNewTrigger={openNewReservationTrigger}
            onConsumeTrigger={() => {
              setOpenNewReservationTrigger(false);
              setPreselectRoomId(null);
            }}
          />
        )}
        {activePage === 'services' && (
          <ServicesPage
            state={state}
            t={t}
            onSaveService={handleSaveService}
            onDeleteService={handleDeleteService}
            onAssignServiceToReservation={handleAssignServiceToReservation}
          />
        )}
        {activePage === 'finance' && (
          <FinancePage
            state={state}
            t={t}
            onAddTransaction={handleAddTransaction}
            onDeleteTransaction={handleDeleteTransaction}
          />
        )}
        {activePage === 'reports' && <ReportsPage state={state} t={t} />}
        {activePage === 'adminPanel' && isAdminSession && (
          <AdminPanelPage
            state={state}
            currentUser={session}
            t={t}
            onSaveAdminUser={handleSaveAdminUser}
            onDeleteAdminUser={handleDeleteAdminUser}
            onToggleAdminStatus={handleToggleAdminStatus}
            onSaveEmployee={handleSaveEmployee}
            onDeleteEmployee={handleDeleteEmployee}
            onClearActivities={handleClearActivities}
            onExportBackup={handleExportBackup}
            onImportBackup={handleImportBackup}
            onDispatchBillToStaff={handleDispatchBillToStaff}
          />
        )}
        {activePage === 'settings' && (
          <SettingsPage
            settings={state.settings}
            t={t}
            onSaveSettings={handleSaveSettings}
            onResetDemoData={handleResetDemoData}
          />
        )}
      </AppLayout>

      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((tItem) => tItem.id !== id))}
      />
    </>
  );
}
