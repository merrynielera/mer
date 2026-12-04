export type ScreenId =
  | 'welcome'
  | 'login'
  | 'signup'
  | 'verify'
  | 'home'
  | 'pickup'
  | 'dest'
  | 'rides'
  | 'confirm'
  | 'track'
  | 'gps'
  | 'chat'
  | 'net'
  | 'arrive'
  | 'ride'
  | 'done'
  | 'pay'
  | 'paid'
  | 'rate'
  | 'profile'
  | 'history'
  | 'support'
  | 'searching'
  | 'notifs'
  | 'notifset'
  | 'details'
  | 'cancel';

export type NotificationPrefKey = 'b' | 'd' | 'm' | 'g';

export type NotificationPrefs = Record<NotificationPrefKey, boolean>;

export type PaymentMethod = 'Cash' | 'GCash' | 'Maya';

export interface MapPoint {
  x: number;
  y: number;
}

export interface DestinationPlace {
  id: string;
  name: string;
  address: string;
  point: MapPoint;
  distanceKm: number;
}

export interface ChatMessage {
  id: string;
  sender: 'me' | 'dr';
  text: string;
  status: string;
  timestamp: string;
}

export interface NotificationItem {
  id: string;
  icon: string;
  title: string;
  body: string;
  time: string;
  read: boolean;
  category: NotificationPrefKey;
}

export interface SupportTicket {
  id: string;
  title: string;
  date: string;
  status: 'In review' | 'Resolved';
}

export interface RideHistoryItem {
  id: string;
  refNo: string;
  dateLabel: string;
  routeLabel: string;
  pickup: string;
  destination: string;
  rideName: string;
  fare: number;
  paymentMethod: PaymentMethod;
  status: 'Completed' | 'Cancelled';
  rating?: number;
  review?: string;
  cancelReason?: string;
}

export interface UserProfile {
  name: string;
  phone: string;
  password: string;
  isAuthenticated: boolean;
}

export interface ActiveBooking {
  refNo: string;
  pickupAddress: string;
  pickupShort: string;
  pickupPoint: MapPoint;
  destinationName: string;
  destinationAddress: string;
  destinationPoint: MapPoint;
  distanceKm: number;
  rideIndex: number;
  fare: number;
  durationMin: number;
  etaMin: number;
  tripProgress: number;
  gpsLastUpdatedSec: number;
  weakInternet: boolean;
  status: 'idle' | 'searching' | 'on_the_way' | 'arrived' | 'ongoing' | 'done' | 'paid';
}

export interface AppState {
  screen: ScreenId;
  prevScreen: ScreenId;
  user: UserProfile;
  pendingSignup: {
    name: string;
    phone: string;
    password: string;
    code: string;
  } | null;
  selectedServiceTile: string;
  pickupAddress: string;
  pickupShort: string;
  pickupPoint: MapPoint;
  destination: DestinationPlace;
  recentDestinations: DestinationPlace[];
  selectedRideIndex: number;
  paymentMethod: PaymentMethod;
  stars: number;
  reviewText: string;
  cancelReason: string;
  gpsError: boolean;
  showPassword: boolean;
  notifPrefs: NotificationPrefs;
  notifications: NotificationItem[];
  messages: ChatMessage[];
  history: RideHistoryItem[];
  supportTickets: SupportTicket[];
  activeBooking: ActiveBooking | null;
  lastCompletedRideId: string | null;
  theme: 'auto' | 'light' | 'dark';
}
