import {
  AlertTriangle,
  Bell,
  Bike,
  Bus,
  Car,
  CarTaxiFront,
  MapPin,
  Navigation,
  Package,
  Plane,
  Search,
  Sparkles,
  Truck,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import {
  CDO_PLACES,
  RIDE_OPTIONS,
  SERVICE_TILES,
  computeRideQuote,
  getInitials,
  resolvePickupFromPoint,
} from '../data/cdoData';
import { DestinationPlace, MapPoint, ScreenId } from '../types';
import { CdoMap } from './CdoMap';
import { BottomNav, TopBar } from './ScreenChrome';

const SERVICE_ICONS: Record<string, React.ComponentType<{ size?: number; strokeWidth?: number }>> = {
  mc: Bike,
  car: Car,
  taxi: CarTaxiFront,
  supertaxi: CarTaxiFront,
  delivery: Package,
  bus: Bus,
  happymove: Truck,
  airport: Plane,
};

interface HomeProps {
  userName: string;
  pickupShort: string;
  pickupPoint: MapPoint;
  destination: DestinationPlace | null;
  hasChosenDestination: boolean;
  selectedServiceTile: string;
  gpsError: boolean;
  weakInternet: boolean;
  unreadNotifCount: number;
  onSelectService: (tileId: string, defaultRideIdx: number) => void;
  onQuickDestination: (place: DestinationPlace) => void;
  onGo: (s: ScreenId) => void;
}

export const HomeScreen: React.FC<HomeProps> = ({
  userName,
  pickupShort,
  pickupPoint,
  destination,
  hasChosenDestination,
  selectedServiceTile,
  gpsError,
  weakInternet,
  unreadNotifCount,
  onSelectService,
  onQuickDestination,
  onGo,
}) => {
  const firstName = userName.trim().split(/\s+/)[0] || 'Maria';
  const initials = getInitials(userName);

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <>
      <div style={{ position: 'relative' }}>
        <CdoMap
          height={224}
          showMe
          meLabel={`You · ${pickupShort}`}
          mePoint={pickupPoint}
        />
        <div
          className="av"
          onClick={() => onGo('profile')}
          style={{ position: 'absolute', top: 12, right: 12, cursor: 'pointer', fontSize: 14 }}
          title="Profile"
        >
          {initials}
        </div>
        <div
          className="av"
          onClick={() => onGo('notifs')}
          style={{
            position: 'absolute',
            top: 12,
            right: 64,
            cursor: 'pointer',
            background: '#fff',
            color: '#171ACA',
            border: '2px solid #171ACA',
          }}
          title="Notifications"
        >
          <Bell size={18} strokeWidth={2.2} />
          {unreadNotifCount > 0 && (
            <span
              style={{
                position: 'absolute',
                top: -3,
                right: -3,
                background: '#dc2626',
                color: '#fff',
                fontSize: 10,
                fontWeight: 700,
                borderRadius: 99,
                padding: '1px 5px',
                lineHeight: 1.2,
              }}
            >
              {unreadNotifCount}
            </span>
          )}
        </div>
        <div style={{ position: 'absolute', top: 12, left: 12 }}>
          <span className={`chip ${gpsError ? 'er' : 'ok'}`}>
            <span style={{ fontSize: 8 }}>●</span>
            {gpsError ? 'GPS: Weak Signal' : 'GPS: Accurate (±5 m)'}
          </span>
          <br />
          <span className={`chip ${weakInternet ? 'wn' : 'ok'}`}>
            <span style={{ fontSize: 8 }}>●</span>
            {weakInternet ? 'Unstable Net' : 'Online'}
          </span>
        </div>
      </div>

      <div className="pad" style={{ flex: 1 }}>
        <h1>
          {greeting}, {firstName}!
        </h1>
        <div className="tl">
          {SERVICE_TILES.map((tile) => {
            const Icon = SERVICE_ICONS[tile.id] ?? Bike;
            return (
              <div
                key={tile.id}
                className={selectedServiceTile === tile.id ? 'sel' : ''}
                onClick={() => onSelectService(tile.id, tile.defaultRideIdx)}
              >
                <Icon size={20} strokeWidth={2} />
                <span>{tile.label}</span>
              </div>
            );
          })}
        </div>

        <div className="card" onClick={() => onGo('pickup')}>
          <span
            style={{
              width: 28,
              height: 28,
              borderRadius: '50%',
              background: '#e8ecfb',
              color: '#171ACA',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Navigation size={14} strokeWidth={2.3} />
          </span>
          <div>
            <b>Pickup</b>
            <span>Current location · {pickupShort}, CDO</span>
          </div>
        </div>

        <div className="card" onClick={() => onGo('dest')}>
          <span
            style={{
              width: 28,
              height: 28,
              borderRadius: '50%',
              background: '#eef2ff',
              color: '#020381',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <MapPin size={15} strokeWidth={2.3} />
          </span>
          <div>
            <b>Destination</b>
            <span>
              {hasChosenDestination && destination
                ? `${destination.name} · ${destination.address}`
                : 'Search destination'}
            </span>
          </div>
        </div>

        <p>Suggested</p>
        <div>
          {CDO_PLACES.slice(0, 3).map((place) => (
            <span
              key={place.id}
              className="q"
              onClick={() => onQuickDestination(place)}
            >
              {place.name}
            </span>
          ))}
        </div>

        <button className="btn" onClick={() => onGo('pickup')}>
          Book a Ride
        </button>
      </div>

      <BottomNav active="Home" onGo={onGo} />
    </>
  );
};

interface PickupProps {
  pickupAddress: string;
  pickupPoint: MapPoint;
  gpsError: boolean;
  onUpdatePickup: (address: string, shortLabel: string, point: MapPoint) => void;
  onToggleGpsError: () => void;
  onConfirm: () => void;
  onGo: (s: ScreenId) => void;
  onToast: (msg: string) => void;
}

export const PickupScreen: React.FC<PickupProps> = ({
  pickupAddress,
  pickupPoint,
  gpsError,
  onUpdatePickup,
  onToggleGpsError,
  onConfirm,
  onGo,
  onToast,
}) => {
  const [address, setAddress] = useState(pickupAddress);

  const handlePinDrag = (newPt: MapPoint) => {
    const resolved = resolvePickupFromPoint(newPt);
    setAddress(resolved.address);
    onUpdatePickup(resolved.address, resolved.shortLabel, newPt);
  };

  const handleConfirm = () => {
    if (address.trim().length < 3) {
      onToast('Please enter a pickup address');
      return;
    }
    const shortGuess = address.split(',')[0]?.trim().slice(0, 22) || 'Divisoria';
    onUpdatePickup(address.trim(), shortGuess, pickupPoint);
    onConfirm();
  };

  return (
    <>
      <TopBar title="Set Pickup" onBack={() => onGo('home')} />
      <div style={{ position: 'relative' }}>
        <CdoMap
          height={290}
          showMe
          meLabel="You"
          mePoint={pickupPoint}
          showDraggablePin
          pinPoint={pickupPoint}
          onPinChange={handlePinDrag}
        />
      </div>
      <div className="pad" style={{ flex: 1 }}>
        {gpsError ? (
          <div className="ban er" style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
            <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>
              Can’t detect your location. Turn on Location in Settings, move near a
              window, or enter your address.
            </span>
          </div>
        ) : (
          <span className="chip ok">● Current location detected</span>
        )}
        <input
          className="in"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Enter pickup address in Cagayan de Oro"
        />
        <p>Drag or tap the map to adjust your pickup point.</p>
        <button className="btn" onClick={handleConfirm}>
          Confirm Pickup
        </button>
        <p
          onClick={onToggleGpsError}
          style={{ textAlign: 'center', cursor: 'pointer', marginTop: 10, fontSize: 12 }}
        >
          {gpsError ? 'Restore GPS signal' : 'Test GPS signal issue'}
        </p>
      </div>
    </>
  );
};

interface DestProps {
  recentDestinations: DestinationPlace[];
  onSelectDestination: (place: DestinationPlace) => void;
  onGo: (s: ScreenId) => void;
}

export const DestScreen: React.FC<DestProps> = ({
  recentDestinations,
  onSelectDestination,
  onGo,
}) => {
  const [query, setQuery] = useState('');

  const filteredPlaces = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return recentDestinations;
    }
    const pool = [...CDO_PLACES];
    for (const r of recentDestinations) {
      if (!pool.some((p) => p.id === r.id)) pool.push(r);
    }
    return pool.filter(
      (p) =>
        p.name.toLowerCase().includes(q) || p.address.toLowerCase().includes(q)
    );
  }, [query, recentDestinations]);

  const exactMatch = filteredPlaces.some(
    (p) => p.name.toLowerCase() === query.trim().toLowerCase()
  );

  return (
    <>
      <TopBar title="Destination" onBack={() => onGo('pickup')} />
      <div className="pad">
        <div style={{ position: 'relative' }}>
          <Search
            size={15}
            style={{
              position: 'absolute',
              left: 12,
              top: 19,
              color: '#6b7280',
              pointerEvents: 'none',
            }}
          />
          <input
            className="in"
            style={{ paddingLeft: 34 }}
            placeholder="Search destination"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />
        </div>
        <p>{query.trim() ? 'Matching locations' : 'Recent'}</p>
        {filteredPlaces.map((place) => (
          <div
            key={place.id}
            className="card"
            onClick={() => onSelectDestination(place)}
          >
            <span style={{ color: '#020381' }}>
              <MapPin size={18} strokeWidth={2.2} />
            </span>
            <div>
              <b>{place.name}</b>
              <span>{place.address}</span>
            </div>
            <div className="r">
              <span>{place.distanceKm} km</span>
            </div>
          </div>
        ))}
        {query.trim().length >= 2 && !exactMatch && (
          <div
            className="card sel"
            onClick={() =>
              onSelectDestination({
                id: `custom-${Date.now()}`,
                name: query.trim(),
                address: 'Cagayan de Oro City',
                point: { x: 225, y: 105 },
                distanceKm: 3.6,
              })
            }
          >
            <span style={{ color: '#171ACA' }}>
              <Sparkles size={18} strokeWidth={2.2} />
            </span>
            <div>
              <b>Use “{query.trim()}”</b>
              <span>Custom destination · Cagayan de Oro City</span>
            </div>
          </div>
        )}
        {filteredPlaces.length === 0 && query.trim().length < 2 && (
          <p>Type a place in Cagayan de Oro (e.g., Centrio, Xavier, Limketkai).</p>
        )}
      </div>
    </>
  );
};

interface RidesProps {
  pickupShort: string;
  pickupPoint: MapPoint;
  destination: DestinationPlace;
  selectedRideIndex: number;
  onSelectRide: (index: number) => void;
  onGo: (s: ScreenId) => void;
}

export const RidesScreen: React.FC<RidesProps> = ({
  pickupShort,
  pickupPoint,
  destination,
  selectedRideIndex,
  onSelectRide,
  onGo,
}) => (
  <>
    <TopBar title="Choose a Ride" onBack={() => onGo('dest')} />
    <CdoMap
      height={245}
      showMe
      meLabel={`You · ${pickupShort}`}
      mePoint={pickupPoint}
      showDest
      destLabel={destination.name}
      destPoint={destination.point}
      showRoute
    />
    <div className="pad" style={{ flex: 1 }}>
      {RIDE_OPTIONS.map((opt, idx) => {
        const quote = computeRideQuote(idx, destination.distanceKm);
        const RideIcon = idx === 1 ? Car : idx === 2 ? CarTaxiFront : Bike;
        return (
          <div
            key={opt.id}
            className={`card ${selectedRideIndex === idx ? 'sel' : ''}`}
            onClick={() => onSelectRide(idx)}
          >
            <span
              style={{
                width: 38,
                height: 38,
                borderRadius: 10,
                background: '#e8ecfb',
                color: '#171ACA',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <RideIcon size={20} strokeWidth={2.1} />
            </span>
            <div>
              <b>{opt.name}</b>
              <span>{opt.desc}</span>
            </div>
            <div className="r">
              ₱{quote.fare}
              <br />
              <span>{quote.durationMin} min</span>
            </div>
          </div>
        );
      })}
      <button className="btn" onClick={() => onGo('confirm')}>
        Confirm Booking
      </button>
    </div>
  </>
);

interface ConfirmProps {
  pickupShort: string;
  destination: DestinationPlace;
  selectedRideIndex: number;
  onConfirmBooking: () => void;
  onGo: (s: ScreenId) => void;
}

export const ConfirmScreen: React.FC<ConfirmProps> = ({
  pickupShort,
  destination,
  selectedRideIndex,
  onConfirmBooking,
  onGo,
}) => {
  const quote = computeRideQuote(selectedRideIndex, destination.distanceKm);
  return (
    <>
      <TopBar title="Booking Summary" onBack={() => onGo('rides')} />
      <div className="pad">
        <div className="row">
          <span>Pickup</span>
          <b>{pickupShort}, CDO</b>
        </div>
        <div className="row">
          <span>Destination</span>
          <b>{destination.name}</b>
        </div>
        <div className="row">
          <span>Ride</span>
          <b>{quote.name}</b>
        </div>
        <div className="row">
          <span>Travel time</span>
          <b>{quote.durationMin} min</b>
        </div>
        <div className="row">
          <span>Estimated fare</span>
          <b>₱{quote.fare}</b>
        </div>
        <div className="ban wn" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Bell size={15} style={{ flexShrink: 0 }} />
          <span>You’ll get live updates: driver found, driver on the way, driver arrived.</span>
        </div>
        <button className="btn" onClick={onConfirmBooking}>
          Confirm Ride Request
        </button>
      </div>
    </>
  );
};

interface SearchingProps {
  onGo: (s: ScreenId) => void;
}

export const SearchingScreen: React.FC<SearchingProps> = ({ onGo }) => (
  <div
    className="pad"
    style={{
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      textAlign: 'center',
    }}
  >
    <div className="sp" />
    <h2 style={{ marginTop: 20 }}>Finding your driver…</h2>
    <p>Connecting to nearby drivers in Cagayan de Oro</p>
    <div className="ban wn">
      Taking longer than usual? Check your internet connection. Your booking is
      saved.
    </div>
    <button className="btn o" onClick={() => onGo('cancel')}>
      Cancel Request
    </button>
  </div>
);
