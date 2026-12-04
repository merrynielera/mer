import {
  ChatMessage,
  DestinationPlace,
  MapPoint,
  NotificationItem,
  RideHistoryItem,
  ScreenId,
  SupportTicket,
} from '../types';

export const SCREEN_ORDER: ScreenId[] = [
  'welcome',
  'login',
  'signup',
  'verify',
  'home',
  'pickup',
  'dest',
  'rides',
  'confirm',
  'track',
  'gps',
  'chat',
  'net',
  'arrive',
  'ride',
  'done',
  'pay',
  'paid',
  'rate',
  'profile',
  'history',
  'support',
  'searching',
  'notifs',
  'notifset',
  'details',
  'cancel',
];

export const SERVICE_TILES = [
  { id: 'mc', icon: '🏍️', label: 'MC Taxi', defaultRideIdx: 0 },
  { id: 'car', icon: '🚗', label: 'Car', defaultRideIdx: 1 },
  { id: 'taxi', icon: '🚕', label: 'Taxi Cab', defaultRideIdx: 2 },
  { id: 'supertaxi', icon: '🚕', label: 'Super Taxi', defaultRideIdx: 2 },
  { id: 'delivery', icon: '📦', label: 'Delivery', defaultRideIdx: 0 },
  { id: 'bus', icon: '🚌', label: 'Bus', defaultRideIdx: 1 },
  { id: 'happymove', icon: '🚚', label: 'Happy Move', defaultRideIdx: 1 },
  { id: 'airport', icon: '✈️', label: 'Airport', defaultRideIdx: 1 },
];

export const CDO_PLACES: DestinationPlace[] = [
  {
    id: 'centrio',
    name: 'Centrio Mall',
    address: 'Corrales Ave, CDO',
    point: { x: 190, y: 60 },
    distanceKm: 3.4,
  },
  {
    id: 'xu',
    name: 'Xavier University',
    address: 'Corrales Ave, CDO',
    point: { x: 145, y: 110 },
    distanceKm: 2.1,
  },
  {
    id: 'limketkai',
    name: 'Limketkai Center',
    address: 'Limketkai Dr, CDO',
    point: { x: 300, y: 150 },
    distanceKm: 4.2,
  },
  {
    id: 'cogon',
    name: 'Cagayan de Oro Terminal',
    address: 'Cogon, CDO',
    point: { x: 280, y: 205 },
    distanceKm: 3.1,
  },
  {
    id: 'sm-downtown',
    name: 'SM City CDO Downtown',
    address: 'CM Recto Ave, CDO',
    point: { x: 245, y: 80 },
    distanceKm: 3.9,
  },
  {
    id: 'gaisano',
    name: 'Gaisano City Mall',
    address: 'Osmeña St, CDO',
    point: { x: 315, y: 85 },
    distanceKm: 4.5,
  },
  {
    id: 'agora',
    name: 'Agora Market',
    address: 'Lapasan, CDO',
    point: { x: 345, y: 185 },
    distanceKm: 5.1,
  },
  {
    id: 'airport',
    name: 'Laguindingan Airport',
    address: 'Laguindingan, Misamis Oriental',
    point: { x: 45, y: 50 },
    distanceKm: 28.0,
  },
];

export const RIDE_OPTIONS = [
  {
    id: 'mc-taxi',
    name: 'JoyRide MC Taxi',
    desc: 'Beat the traffic · 4 min away',
    icon: '🏍️',
    baseFare: 68,
    baseDuration: 12,
    etaMin: 4,
    perKmDelta: 12,
  },
  {
    id: 'car',
    name: 'JoyRide Car',
    desc: '4 seats · 7 min away',
    icon: '🚗',
    baseFare: 165,
    baseDuration: 14,
    etaMin: 7,
    perKmDelta: 24,
  },
  {
    id: 'super-taxi',
    name: 'JoyRide Super Taxi',
    desc: 'Metered rate · 6 min away',
    icon: '🏍️',
    baseFare: 89,
    baseDuration: 10,
    etaMin: 6,
    perKmDelta: 16,
  },
];

export function computeRideQuote(rideIndex: number, distanceKm: number) {
  const opt = RIDE_OPTIONS[rideIndex] ?? RIDE_OPTIONS[0];
  // Centrio Mall (3.4 km) produces the exact prototype fares: ₱68 / ₱165 / ₱89
  const deltaKm = distanceKm - 3.4;
  const fare = Math.max(45, Math.round(opt.baseFare + deltaKm * opt.perKmDelta));
  const durationMin = Math.max(5, Math.round(opt.baseDuration + deltaKm * 1.4));
  return {
    ...opt,
    fare,
    durationMin,
  };
}

export function resolvePickupFromPoint(point: MapPoint): {
  address: string;
  shortLabel: string;
} {
  if (Math.hypot(point.x - 70, point.y - 250) < 30) {
    return {
      address: 'Cor. Corrales Ave & Tiano Bros St, Divisoria, CDO',
      shortLabel: 'Divisoria',
    };
  }
  if (point.y < 95) {
    return {
      address: 'Corrales Ave near Centrio & CM Recto, CDO',
      shortLabel: 'Corrales Ave',
    };
  }
  if (point.y < 185 && point.x > 210) {
    return {
      address: 'Limketkai Dr, Rosario Crescent, CDO',
      shortLabel: 'Limketkai Dr',
    };
  }
  if (point.y >= 185 && point.x > 210) {
    return {
      address: 'Osmeña St near Cogon Market, CDO',
      shortLabel: 'Cogon / Osmeña',
    };
  }
  return {
    address: 'Tiano Bros St, Barangay 14, Cagayan de Oro',
    shortLabel: 'Tiano Bros St',
  };
}

export const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-1',
    sender: 'dr',
    text: 'Good morning! I’m on my way, Ma’am Maria.',
    status: 'Delivered',
    timestamp: '9:31 AM',
  },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    icon: '🔍',
    title: 'Driver found',
    body: 'Juan is assigned to your ride',
    time: '9:31 AM',
    read: false,
    category: 'b',
  },
  {
    id: 'notif-2',
    icon: '🏍️',
    title: 'Driver on the way',
    body: 'Arriving in 4 min',
    time: '9:32 AM',
    read: false,
    category: 'b',
  },
  {
    id: 'notif-3',
    icon: '⏱',
    title: 'Driver location delayed',
    body: 'Last update 42 sec ago. Tap Refresh.',
    time: '9:34 AM',
    read: false,
    category: 'd',
  },
  {
    id: 'notif-4',
    icon: '📍',
    title: 'Driver arrived',
    body: 'Juan is at your pickup point',
    time: '9:38 AM',
    read: true,
    category: 'b',
  },
];

export const INITIAL_HISTORY: RideHistoryItem[] = [
  {
    id: 'hist-1',
    refNo: 'JR-20261204-0318',
    dateLabel: 'Dec 4 · 5:20 PM',
    routeLabel: 'Limketkai Center → Divisoria',
    pickup: 'Limketkai Center',
    destination: 'Divisoria, CDO',
    rideName: 'JoyRide MC Taxi',
    fare: 58,
    paymentMethod: 'GCash',
    status: 'Completed',
    rating: 5,
  },
  {
    id: 'hist-2',
    refNo: 'JR-20261202-0194',
    dateLabel: 'Dec 2 · 8:05 AM',
    routeLabel: 'Carmen → Xavier University',
    pickup: 'Carmen, CDO',
    destination: 'Xavier University',
    rideName: 'JoyRide MC Taxi',
    fare: 72,
    paymentMethod: 'Cash',
    status: 'Completed',
    rating: 5,
  },
  {
    id: 'hist-3',
    refNo: 'JR-20261129-0081',
    dateLabel: 'Nov 29 · 1:40 PM',
    routeLabel: 'Divisoria → Cogon',
    pickup: 'Divisoria, CDO',
    destination: 'Cogon, CDO',
    rideName: 'JoyRide MC Taxi',
    fare: 49,
    paymentMethod: 'Cash',
    status: 'Cancelled',
    cancelReason: 'Changed my plans',
  },
];

export const INITIAL_SUPPORT_TICKETS: SupportTicket[] = [
  {
    id: '#SR-1042',
    title: 'GPS stuck at pickup',
    date: 'Dec 3',
    status: 'In review',
  },
  {
    id: '#SR-0987',
    title: 'Wrong fare shown',
    date: 'Nov 25',
    status: 'Resolved',
  },
];

export function generateDriverReply(userText: string): string {
  const lower = userText.toLowerCase();
  if (lower.includes('where')) {
    return 'Passing Xavier University along Corrales Ave now, 2 minutes away po.';
  }
  if (lower.includes('shirt') || lower.includes('wearing')) {
    return 'Copy po! Look out for my Honda Click 125 (KAB 4821) with blue JoyRide helmet.';
  }
  if (lower.includes('waiting') || lower.includes('pickup')) {
    return 'Noted po, almost at your pickup pin now. See you in a moment!';
  }
  if (lower.includes('thank')) {
    return 'You’re welcome po! Safe ride ahead.';
  }
  return 'Noted po, 2 minutes away.';
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'MS';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function formatNowTime(): string {
  return new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export function generateBookingRef(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = String(Math.floor(1000 + Math.random() * 9000));
  return `JR-${y}${m}${d}-${rand}`;
}
