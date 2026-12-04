import {
  CDO_PLACES,
  INITIAL_HISTORY,
  INITIAL_MESSAGES,
  INITIAL_NOTIFICATIONS,
  INITIAL_SUPPORT_TICKETS,
} from '../data/cdoData';
import { AppState } from '../types';

const STORAGE_KEY = 'joyride_assist_state_v1';

export function getDefaultState(): AppState {
  return {
    screen: 'welcome',
    prevScreen: 'home',
    user: {
      name: 'Maria Santos',
      phone: '+63 917 555 0142',
      password: 'maria1234',
      isAuthenticated: false,
    },
    pendingSignup: null,
    selectedServiceTile: 'mc',
    pickupAddress: 'Cor. Corrales Ave & Tiano Bros St, Divisoria, CDO',
    pickupShort: 'Divisoria',
    pickupPoint: { x: 70, y: 250 },
    destination: CDO_PLACES[0],
    recentDestinations: CDO_PLACES.slice(0, 4),
    selectedRideIndex: 0,
    paymentMethod: 'Cash',
    stars: 4,
    reviewText: '',
    cancelReason: '',
    gpsError: false,
    showPassword: false,
    notifPrefs: {
      b: true,
      d: true,
      m: true,
      g: true,
    },
    notifications: INITIAL_NOTIFICATIONS,
    messages: INITIAL_MESSAGES,
    history: INITIAL_HISTORY,
    supportTickets: INITIAL_SUPPORT_TICKETS,
    activeBooking: null,
    lastCompletedRideId: null,
    theme: 'auto',
  };
}

export function loadState(): AppState {
  const fallback = getDefaultState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      ...fallback,
      ...parsed,
      user: {
        ...fallback.user,
        ...(parsed.user ?? {}),
      },
      pickupPoint: parsed.pickupPoint ?? fallback.pickupPoint,
      destination: parsed.destination ?? fallback.destination,
      recentDestinations:
        Array.isArray(parsed.recentDestinations) && parsed.recentDestinations.length > 0
          ? parsed.recentDestinations
          : fallback.recentDestinations,
      notifPrefs: {
        ...fallback.notifPrefs,
        ...(parsed.notifPrefs ?? {}),
      },
      notifications: Array.isArray(parsed.notifications)
        ? parsed.notifications
        : fallback.notifications,
      messages:
        Array.isArray(parsed.messages) && parsed.messages.length > 0
          ? parsed.messages
          : fallback.messages,
      history: Array.isArray(parsed.history) ? parsed.history : fallback.history,
      supportTickets: Array.isArray(parsed.supportTickets)
        ? parsed.supportTickets
        : fallback.supportTickets,
    };
  } catch {
    return fallback;
  }
}

export function saveState(state: AppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted iframe modes
  }
}
