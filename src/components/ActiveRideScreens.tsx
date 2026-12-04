import {
  AlertTriangle,
  Banknote,
  CheckCircle2,
  Clock,
  Globe,
  MessageCircle,
  MoreHorizontal,
  RefreshCw,
  Smartphone,
  WifiOff,
} from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { RIDE_OPTIONS, computeRideQuote } from '../data/cdoData';
import {
  ActiveBooking,
  ChatMessage,
  DestinationPlace,
  MapPoint,
  PaymentMethod,
  ScreenId,
} from '../types';
import { CdoMap } from './CdoMap';
import { DriverCard, TopBar } from './ScreenChrome';

interface TrackProps {
  booking: ActiveBooking;
  gpsError: boolean;
  onRefreshLocation: () => void;
  onArrive: () => void;
  onGo: (s: ScreenId) => void;
}

export const TrackScreen: React.FC<TrackProps> = ({
  booking,
  gpsError,
  onRefreshLocation,
  onArrive,
  onGo,
}) => {
  const vehicleEmoji = booking.rideIndex === 1 ? '🚗' : '🏍️';
  return (
    <>
      <TopBar title="Your Driver" onBack={() => onGo('confirm')} />
      <CdoMap
        height={245}
        showMe
        meLabel={`You · ${booking.pickupShort}`}
        mePoint={booking.pickupPoint}
        destPoint={booking.destinationPoint}
        showVehicle
        vehicleEmoji={vehicleEmoji}
        showRoute
      />
      <div className="pad" style={{ flex: 1 }}>
        <span className={`chip ${gpsError ? 'er' : 'ok'}`}>
          <span style={{ fontSize: 8 }}>●</span>
          {gpsError ? 'GPS: Weak' : 'GPS: Strong'}
        </span>
        <span className="chip ok">
          {booking.gpsLastUpdatedSec <= 2
            ? 'Updated just now'
            : `Updated ${booking.gpsLastUpdatedSec} sec ago`}
        </span>
        <h2 style={{ marginTop: 4 }}>
          {booking.etaMin <= 1 ? 'Arriving in 1 min' : `Arriving in ${booking.etaMin} min`}
        </h2>
        <DriverCard rideIndex={booking.rideIndex} />
        <div
          className="ban wn"
          onClick={() => onGo('gps')}
          style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}
        >
          <Clock size={15} style={{ flexShrink: 0 }} />
          <span>Driver location delayed? Tap for help.</span>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn o" onClick={onRefreshLocation}>
            <RefreshCw size={15} />
            <span>Refresh</span>
          </button>
          <button className="btn" onClick={() => onGo('chat')}>
            <MessageCircle size={15} />
            <span>Message</span>
          </button>
        </div>
        <button className="btn g" onClick={() => onGo('details')}>
          Ride Details &amp; Controls
        </button>
        <p
          onClick={onArrive}
          style={{ textAlign: 'center', cursor: 'pointer', marginTop: 10, fontSize: 12 }}
        >
          Mark driver as arrived
        </p>
      </div>
    </>
  );
};

interface GpsProps {
  pickupPoint: MapPoint;
  pickupShort: string;
  gpsLastUpdatedSec: number;
  onRefreshGps: () => void;
  onGo: (s: ScreenId) => void;
}

export const GpsScreen: React.FC<GpsProps> = ({
  pickupPoint,
  pickupShort,
  gpsLastUpdatedSec,
  onRefreshGps,
  onGo,
}) => (
  <>
    <TopBar title="Weak GPS Signal" onBack={() => onGo('track')} />
    <div className="pad">
      <div className="ban er" style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
        <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          <b>Driver location not updating</b>
          <br />
          Last update: {Math.max(42, gpsLastUpdatedSec)} sec ago. The driver may be in an
          area with weak signal.
        </div>
      </div>
      <CdoMap
        height={150}
        showMe
        meLabel={`You · ${pickupShort}`}
        mePoint={pickupPoint}
      />
      <p style={{ marginTop: 8 }}>
        <b>Last known driver location:</b> Osmeña St near Gaisano Mall
      </p>
      <h2 style={{ marginTop: 12 }}>Try this</h2>
      <p>
        1. Check that your internet or mobile data is on.
        <br />
        2. Turn Location on and set to High Accuracy.
        <br />
        3. Move to an open area.
        <br />
        4. Tap Refresh GPS.
      </p>
      <button className="btn" onClick={onRefreshGps}>
        Refresh GPS
      </button>
      <button className="btn o" onClick={() => onGo('chat')}>
        Message Driver
      </button>
    </div>
  </>
);

interface ChatProps {
  messages: ChatMessage[];
  backTarget: ScreenId;
  onSendMessage: (text: string) => void;
  onSimulateWeakInternet: (draftText: string) => void;
  onGo: (s: ScreenId) => void;
}

export const ChatScreen: React.FC<ChatProps> = ({
  messages,
  backTarget,
  onSendMessage,
  onSimulateWeakInternet,
  onGo,
}) => {
  const [draft, setDraft] = useState('');
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const text = draft.trim() || 'Okay, thank you!';
    onSendMessage(text);
    setDraft('');
  };

  return (
    <>
      <TopBar title="Juan · Driver" onBack={() => onGo(backTarget)} />
      <div
        className="ban ok"
        style={{
          margin: 0,
          borderRadius: 0,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
        }}
      >
        <Globe size={15} style={{ flexShrink: 0 }} />
        <span>Chat uses internet data. No load needed for SMS or calls.</span>
      </div>
      <div className="pad" style={{ flex: 1, overflowY: 'auto' }}>
        {messages.map((m) => (
          <div key={m.id} className={`bub ${m.sender}`}>
            {m.text}
            {m.sender === 'me' && (
              <div style={{ fontSize: 10, opacity: 0.8, textAlign: 'right' }}>
                {m.status}
              </div>
            )}
          </div>
        ))}
        <div ref={endRef} />
      </div>
      <div className="pad" style={{ borderTop: '1px solid #e5e7eb', background: '#fff' }}>
        <div>
          {[
            'I’m waiting at the pickup location.',
            'I’m wearing a black shirt.',
            'Where are you now?',
          ].map((quick) => (
            <span
              key={quick}
              className="q"
              onClick={() => onSendMessage(quick)}
            >
              {quick}
            </span>
          ))}
        </div>
        <form
          onSubmit={handleSend}
          style={{ display: 'flex', gap: 6, marginTop: 8 }}
        >
          <input
            className="in"
            style={{ margin: 0 }}
            placeholder="Type a message"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
          <button
            className="btn"
            type="submit"
            style={{ width: 80, margin: 0, flexShrink: 0 }}
          >
            Send
          </button>
        </form>
        <p
          onClick={() => {
            onSimulateWeakInternet(draft.trim());
            setDraft('');
          }}
          style={{ textAlign: 'center', cursor: 'pointer', marginTop: 8, fontSize: 12 }}
        >
          Test weak connection
        </p>
      </div>
    </>
  );
};

interface NetProps {
  onRetry: () => void;
  onGo: (s: ScreenId) => void;
}

export const NetScreen: React.FC<NetProps> = ({ onRetry, onGo }) => (
  <>
    <TopBar title="Connection Problem" onBack={() => onGo('chat')} />
    <div className="pad">
      <div style={{ display: 'flex', justifyContent: 'center', margin: '12px 0', color: '#991b1b' }}>
        <WifiOff size={44} strokeWidth={1.8} />
      </div>
      <div className="ban er">
        <b>Unstable internet</b>
        <br />
        Your message may not send right away. It will stay in the chat as “Not sent”.
      </div>
      <button className="btn" onClick={onRetry}>
        Retry Sending
      </button>
      <h2 style={{ marginTop: 14 }}>Tips</h2>
      <p>
        • Switch between Wi-Fi and mobile data
        <br />
        • Turn Airplane mode on, then off
        <br />• Move closer to a window or open area
      </p>
    </div>
  </>
);

interface ArriveProps {
  booking: ActiveBooking;
  onStartRide: () => void;
  onGo: (s: ScreenId) => void;
}

export const ArriveScreen: React.FC<ArriveProps> = ({
  booking,
  onStartRide,
  onGo,
}) => (
  <>
    <TopBar title="Driver Arrived" onBack={() => onGo('track')} />
    <CdoMap
      height={195}
      showMe
      meLabel={`You · ${booking.pickupShort}`}
      mePoint={booking.pickupPoint}
    />
    <div className="pad" style={{ flex: 1 }}>
      <h2>Juan is at your pickup point</h2>
      <DriverCard rideIndex={booking.rideIndex} />
      <div style={{ display: 'flex', gap: 8 }}>
        <button className="btn o" onClick={() => onGo('chat')}>
          <MessageCircle size={15} />
          <span>Message</span>
        </button>
        <button className="btn o" onClick={() => onGo('details')}>
          <MoreHorizontal size={15} />
          <span>Ride Controls</span>
        </button>
      </div>
      <button className="btn" onClick={onStartRide}>
        Start Ride
      </button>
    </div>
  </>
);

interface RideProps {
  booking: ActiveBooking;
  onEndTrip: () => void;
  onGo: (s: ScreenId) => void;
}

export const RideScreen: React.FC<RideProps> = ({ booking, onEndTrip, onGo }) => {
  const remainingMin = Math.max(
    1,
    Math.round(booking.durationMin * (1 - booking.tripProgress / 100))
  );
  const etaDate = new Date(Date.now() + remainingMin * 60000);
  const etaClock = etaDate.toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  });
  const vehicleEmoji = booking.rideIndex === 1 ? '🚗' : '🏍️';

  return (
    <>
      <TopBar title="Ongoing Ride" onBack={() => onGo('arrive')} />
      <CdoMap
        height={285}
        mePoint={booking.pickupPoint}
        showDest
        destLabel={booking.destinationName}
        destPoint={booking.destinationPoint}
        showVehicle
        vehicleEmoji={vehicleEmoji}
        showRoute
      />
      <div className="pad" style={{ flex: 1 }}>
        <h2>Heading to {booking.destinationName}</h2>
        <p>
          ETA {etaClock} · {remainingMin} min left
        </p>
        <div
          style={{
            height: 8,
            background: '#e5e7eb',
            borderRadius: 9,
            margin: '10px 0',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${booking.tripProgress}%`,
              height: 8,
              background: '#171ACA',
              borderRadius: 9,
              transition: 'width 0.4s ease',
            }}
          />
        </div>
        <span className="chip ok">
          <span style={{ fontSize: 8 }}>●</span>GPS: Strong
        </span>
        <button className="btn" onClick={onEndTrip}>
          Complete Trip
        </button>
      </div>
    </>
  );
};

interface DoneProps {
  pickupShort: string;
  destination: DestinationPlace;
  selectedRideIndex: number;
  fareOverride?: number;
  durationOverride?: number;
  onGo: (s: ScreenId) => void;
}

export const DoneScreen: React.FC<DoneProps> = ({
  pickupShort,
  destination,
  selectedRideIndex,
  fareOverride,
  durationOverride,
  onGo,
}) => {
  const quote = computeRideQuote(selectedRideIndex, destination.distanceKm);
  const fare = fareOverride ?? quote.fare;
  const duration = durationOverride ?? quote.durationMin;
  return (
    <div className="pad" style={{ textAlign: 'center', marginTop: 40 }}>
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10, color: '#16a34a' }}>
        <CheckCircle2 size={54} strokeWidth={2} />
      </div>
      <h1>You’ve arrived!</h1>
      <p>
        {pickupShort} → {destination.name} · {destination.distanceKm} km · {duration}{' '}
        min
      </p>
      <h1 style={{ color: '#171ACA', fontSize: 38, fontVariantNumeric: 'tabular-nums' }}>
        ₱{fare}.00
      </h1>
      <button className="btn" onClick={() => onGo('pay')}>
        Continue to Payment
      </button>
    </div>
  );
};

interface PayProps {
  fare: number;
  paymentMethod: PaymentMethod;
  onSelectPayment: (method: PaymentMethod) => void;
  onConfirmPayment: () => void;
  onGo: (s: ScreenId) => void;
}

export const PayScreen: React.FC<PayProps> = ({
  fare,
  paymentMethod,
  onSelectPayment,
  onConfirmPayment,
  onGo,
}) => (
  <>
    <TopBar title="Payment" onBack={() => onGo('done')} />
    <div className="pad">
      <h1 style={{ fontVariantNumeric: 'tabular-nums' }}>Total ₱{fare}.00</h1>
      {(['Cash', 'GCash', 'Maya'] as PaymentMethod[]).map((method) => {
        const PayIcon = method === 'Cash' ? Banknote : Smartphone;
        return (
          <div
            key={method}
            className={`card ${paymentMethod === method ? 'sel' : ''}`}
            onClick={() => onSelectPayment(method)}
          >
            <span style={{ color: '#171ACA' }}>
              <PayIcon size={18} strokeWidth={2.1} />
            </span>
            <b>{method}</b>
          </div>
        );
      })}
      <button className="btn" onClick={onConfirmPayment}>
        Confirm Payment
      </button>
    </div>
  </>
);

interface PaidProps {
  paymentMethod: PaymentMethod;
  fare: number;
  refNo: string;
  onGo: (s: ScreenId) => void;
}

export const PaidScreen: React.FC<PaidProps> = ({
  paymentMethod,
  fare,
  refNo,
  onGo,
}) => (
  <div className="pad" style={{ marginTop: 40 }}>
    <h1 style={{ textAlign: 'center', marginBottom: 14 }}>Payment successful</h1>
    <div className="row">
      <span>Method</span>
      <b>{paymentMethod}</b>
    </div>
    <div className="row">
      <span>Amount</span>
      <b>₱{fare}.00</b>
    </div>
    <div className="row">
      <span>Ref. no.</span>
      <b>{refNo}</b>
    </div>
    <button className="btn" onClick={() => onGo('rate')}>
      Rate Your Driver
    </button>
    <button className="btn g" onClick={() => onGo('home')}>
      Back to Home
    </button>
  </div>
);

interface RateProps {
  stars: number;
  reviewText: string;
  onSetStars: (stars: number) => void;
  onSetReview: (text: string) => void;
  onSubmitFeedback: () => void;
}

export const RateScreen: React.FC<RateProps> = ({
  stars,
  reviewText,
  onSetStars,
  onSetReview,
  onSubmitFeedback,
}) => (
  <div className="pad" style={{ textAlign: 'center', marginTop: 30 }}>
    <div className="av" style={{ margin: 'auto', width: 70, height: 70, fontSize: 22 }}>
      JD
    </div>
    <h2 style={{ marginTop: 12 }}>How was Juan’s ride?</h2>
    <div style={{ margin: '8px 0' }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span
          key={i}
          className={`st ${i <= stars ? 'on' : ''}`}
          onClick={() => onSetStars(i)}
        >
          ★
        </span>
      ))}
    </div>
    <textarea
      className="in"
      rows={3}
      placeholder="Write a review (optional)"
      value={reviewText}
      onChange={(e) => onSetReview(e.target.value)}
    />
    <button className="btn" onClick={onSubmitFeedback}>
      Submit Feedback
    </button>
  </div>
);

interface DetailsProps {
  booking: ActiveBooking;
  onShareTrip: () => void;
  onGo: (s: ScreenId) => void;
}

export const DetailsScreen: React.FC<DetailsProps> = ({
  booking,
  onShareTrip,
  onGo,
}) => {
  const rideName = RIDE_OPTIONS[booking.rideIndex]?.name ?? 'JoyRide MC Taxi';
  return (
    <>
      <TopBar title="Ride Details" onBack={() => onGo('track')} />
      <div className="pad">
        <DriverCard rideIndex={booking.rideIndex} />
        <div className="row">
          <span>Booking no.</span>
          <b>{booking.refNo}</b>
        </div>
        <div className="row">
          <span>Pickup</span>
          <b>{booking.pickupShort}, CDO</b>
        </div>
        <div className="row">
          <span>Destination</span>
          <b>{booking.destinationName}</b>
        </div>
        <div className="row">
          <span>Ride</span>
          <b>{rideName}</b>
        </div>
        <div className="row">
          <span>Fare</span>
          <b>₱{booking.fare}</b>
        </div>
        <button className="btn" onClick={onShareTrip}>
          Share Trip
        </button>
        <button className="btn o" onClick={() => onGo('notifset')}>
          Notification Settings
        </button>
        <button className="btn g" onClick={() => onGo('cancel')}>
          Cancel Ride
        </button>
      </div>
    </>
  );
};

interface CancelProps {
  cancelReason: string;
  onSelectReason: (reason: string) => void;
  onConfirmCancel: () => void;
  onGo: (s: ScreenId) => void;
}

export const CancelScreen: React.FC<CancelProps> = ({
  cancelReason,
  onSelectReason,
  onConfirmCancel,
  onGo,
}) => (
  <>
    <TopBar title="Cancel Ride" onBack={() => onGo('details')} />
    <div className="pad">
      <p>Why are you cancelling?</p>
      {[
        'Changed my plans',
        'Driver is taking too long',
        'Wrong pickup location',
        'Booked by mistake',
      ].map((reason) => (
        <div
          key={reason}
          className={`card ${cancelReason === reason ? 'sel' : ''}`}
          onClick={() => onSelectReason(reason)}
        >
          <b>{reason}</b>
        </div>
      ))}
      <div className="ban wn">Your driver will be notified right away.</div>
      <button className="btn" onClick={onConfirmCancel}>
        Cancel Ride
      </button>
      <button className="btn o" onClick={() => onGo('track')}>
        Keep Ride
      </button>
    </div>
  </>
);
