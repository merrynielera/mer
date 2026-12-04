import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArriveScreen,
  CancelScreen,
  ChatScreen,
  DetailsScreen,
  DoneScreen,
  GpsScreen,
  NetScreen,
  PaidScreen,
  PayScreen,
  RateScreen,
  RideScreen,
  TrackScreen,
} from './components/ActiveRideScreens';
import {
  HistoryScreen,
  NotifsScreen,
  NotifSetScreen,
  ProfileScreen,
  SupportScreen,
} from './components/AccountScreens';
import {
  LoginScreen,
  SignupScreen,
  VerifyScreen,
  WelcomeScreen,
} from './components/AuthScreens';
import {
  ConfirmScreen,
  DestScreen,
  HomeScreen,
  PickupScreen,
  RidesScreen,
  SearchingScreen,
} from './components/BookingScreens';
import {
  CDO_PLACES,
  RIDE_OPTIONS,
  computeRideQuote,
  formatNowTime,
  generateBookingRef,
  generateDriverReply,
} from './data/cdoData';
import {
  ActiveBooking,
  AppState,
  DestinationPlace,
  NotificationPrefKey,
  PaymentMethod,
  RideHistoryItem,
  ScreenId,
} from './types';
import { loadState, saveState } from './utils/storage';

export default function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [hasChosenDestination, setHasChosenDestination] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const replyTimerRef = useRef<number | null>(null);
  const scrRef = useRef<HTMLDivElement | null>(null);

  // Persist state to localStorage and sync clean app route hash
  useEffect(() => {
    saveState(state);
    const targetHash = `#/${state.screen}`;
    if (window.location.hash !== targetHash) {
      window.history.replaceState(null, '', targetHash);
    }
  }, [state]);

  // Apply theme preference to root element
  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'auto') {
      root.removeAttribute('data-theme');
    } else {
      root.setAttribute('data-theme', state.theme);
    }
  }, [state.theme]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
    }, 2400);
  }, []);

  const go = useCallback((nextScreen: ScreenId) => {
    setState((prev) => ({
      ...prev,
      prevScreen: prev.screen,
      screen: nextScreen,
    }));
    if (scrRef.current) {
      scrRef.current.scrollTop = 0;
    }
  }, []);

  const addNotification = useCallback(
    (icon: string, title: string, body: string, category: NotificationPrefKey) => {
      setState((prev) => {
        if (!prev.notifPrefs[category]) return prev;
        return {
          ...prev,
          notifications: [
            {
              id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              icon,
              title,
              body,
              time: formatNowTime(),
              read: false,
              category,
            },
            ...prev.notifications,
          ],
        };
      });
    },
    []
  );

  // Fallback active booking when jumping straight to ride screens via sidebar
  const effectiveBooking: ActiveBooking = useMemo(() => {
    if (state.activeBooking) return state.activeBooking;
    const quote = computeRideQuote(
      state.selectedRideIndex,
      state.destination.distanceKm
    );
    return {
      refNo: 'JR-20261205-0482',
      pickupAddress: state.pickupAddress,
      pickupShort: state.pickupShort,
      pickupPoint: state.pickupPoint,
      destinationName: state.destination.name,
      destinationAddress: state.destination.address,
      destinationPoint: state.destination.point,
      distanceKm: state.destination.distanceKm,
      rideIndex: state.selectedRideIndex,
      fare: quote.fare,
      durationMin: quote.durationMin,
      etaMin: quote.etaMin,
      tripProgress: 55,
      gpsLastUpdatedSec: 3,
      weakInternet: false,
      status: 'on_the_way',
    };
  }, [state]);

  // Searching -> Track auto transition
  useEffect(() => {
    if (state.screen !== 'searching') return;
    const timer = window.setTimeout(() => {
      setState((prev) => {
        if (prev.screen !== 'searching') return prev;
        const quote = computeRideQuote(
          prev.selectedRideIndex,
          prev.destination.distanceKm
        );
        const updatedNotifs = prev.notifPrefs.b
          ? [
              {
                id: `notif-${Date.now()}`,
                icon: '🔍',
                title: 'Driver found',
                body: `Juan is on the way (${quote.etaMin} min away)`,
                time: formatNowTime(),
                read: false,
                category: 'b' as NotificationPrefKey,
              },
              ...prev.notifications,
            ]
          : prev.notifications;
        return {
          ...prev,
          screen: 'track',
          prevScreen: 'searching',
          notifications: updatedNotifs,
          activeBooking: prev.activeBooking
            ? { ...prev.activeBooking, status: 'on_the_way' }
            : null,
        };
      });
      showToast('Driver found · Juan is on the way');
    }, 2600);
    return () => window.clearTimeout(timer);
  }, [state.screen, showToast]);

  // Live GPS & ETA ticker while tracking driver
  useEffect(() => {
    if (state.screen !== 'track') return;
    const interval = window.setInterval(() => {
      setState((prev) => {
        if (!prev.activeBooking || prev.screen !== 'track') return prev;
        const nextSec = prev.activeBooking.gpsLastUpdatedSec + 1;
        const nextEta =
          nextSec % 15 === 0 && prev.activeBooking.etaMin > 1
            ? prev.activeBooking.etaMin - 1
            : prev.activeBooking.etaMin;
        return {
          ...prev,
          activeBooking: {
            ...prev.activeBooking,
            gpsLastUpdatedSec: nextSec,
            etaMin: nextEta,
          },
        };
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [state.screen]);

  // Smooth ongoing trip progress bar
  useEffect(() => {
    if (state.screen !== 'ride') return;
    const interval = window.setInterval(() => {
      setState((prev) => {
        if (!prev.activeBooking || prev.screen !== 'ride') return prev;
        if (prev.activeBooking.tripProgress >= 96) return prev;
        return {
          ...prev,
          activeBooking: {
            ...prev.activeBooking,
            tripProgress: Math.min(96, prev.activeBooking.tripProgress + 3),
          },
        };
      });
    }, 1500);
    return () => window.clearInterval(interval);
  }, [state.screen]);

  const unreadNotifCount = useMemo(
    () => state.notifications.filter((n) => !n.read).length,
    [state.notifications]
  );

  // Handlers
  const handleLoginSuccess = (phone: string) => {
    setState((prev) => ({
      ...prev,
      user: { ...prev.user, phone, isAuthenticated: true },
      screen: 'home',
      prevScreen: 'login',
    }));
    showToast('Welcome back to JoyRide Assist');
  };

  const handleResetPassword = (phone: string, newPassword: string) => {
    setState((prev) => ({
      ...prev,
      user: { ...prev.user, phone, password: newPassword },
    }));
    addNotification(
      '🔒',
      'Password reset',
      'Your account password was updated.',
      'b'
    );
  };

  const handleSignupSendCode = (name: string, phone: string, password: string) => {
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setState((prev) => ({
      ...prev,
      pendingSignup: { name, phone, password, code },
      screen: 'verify',
      prevScreen: 'signup',
    }));
    showToast(`Verification code sent: ${code}`);
  };

  const handleVerifyConfirm = () => {
    setState((prev) => {
      const pending = prev.pendingSignup;
      return {
        ...prev,
        user: pending
          ? {
              name: pending.name,
              phone: pending.phone,
              password: pending.password,
              isAuthenticated: true,
            }
          : { ...prev.user, isAuthenticated: true },
        pendingSignup: null,
        screen: 'home',
        prevScreen: 'verify',
      };
    });
    showToast('Registration confirmed!');
  };

  const handleResendCode = () => {
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setState((prev) => ({
      ...prev,
      pendingSignup: prev.pendingSignup
        ? { ...prev.pendingSignup, code }
        : {
            name: prev.user.name,
            phone: prev.user.phone,
            password: prev.user.password,
            code,
          },
    }));
    showToast(`New code sent: ${code}`);
    return code;
  };

  const handleSelectDestination = (place: DestinationPlace, goScreen: ScreenId = 'rides') => {
    setHasChosenDestination(true);
    setState((prev) => {
      const deduped = [
        place,
        ...prev.recentDestinations.filter((d) => d.id !== place.id),
      ].slice(0, 6);
      return {
        ...prev,
        destination: place,
        recentDestinations: deduped,
        prevScreen: prev.screen,
        screen: goScreen,
      };
    });
  };

  const handleConfirmBooking = () => {
    const quote = computeRideQuote(
      state.selectedRideIndex,
      state.destination.distanceKm
    );
    const refNo = generateBookingRef();
    setState((prev) => ({
      ...prev,
      prevScreen: 'confirm',
      screen: 'searching',
      activeBooking: {
        refNo,
        pickupAddress: prev.pickupAddress,
        pickupShort: prev.pickupShort,
        pickupPoint: prev.pickupPoint,
        destinationName: prev.destination.name,
        destinationAddress: prev.destination.address,
        destinationPoint: prev.destination.point,
        distanceKm: prev.destination.distanceKm,
        rideIndex: prev.selectedRideIndex,
        fare: quote.fare,
        durationMin: quote.durationMin,
        etaMin: quote.etaMin,
        tripProgress: 55,
        gpsLastUpdatedSec: 3,
        weakInternet: false,
        status: 'searching',
      },
    }));
  };

  const handleRefreshLocation = () => {
    showToast('Refreshing location…');
    window.setTimeout(() => {
      setState((prev) => ({
        ...prev,
        gpsError: false,
        activeBooking: prev.activeBooking
          ? { ...prev.activeBooking, gpsLastUpdatedSec: 1 }
          : null,
      }));
      showToast('Location updated just now');
    }, 1000);
  };

  const handleSendMessage = (text: string) => {
    const msgId = `msg-${Date.now()}`;
    setState((prev) => ({
      ...prev,
      messages: [
        ...prev.messages,
        {
          id: msgId,
          sender: 'me',
          text,
          status: 'Sent ✓✓',
          timestamp: formatNowTime(),
        },
      ],
    }));

    if (replyTimerRef.current) {
      window.clearTimeout(replyTimerRef.current);
    }
    replyTimerRef.current = window.setTimeout(() => {
      const replyText = generateDriverReply(text);
      setState((prev) => ({
        ...prev,
        messages: [
          ...prev.messages,
          {
            id: `msg-${Date.now()}-dr`,
            sender: 'dr',
            text: replyText,
            status: 'Delivered',
            timestamp: formatNowTime(),
          },
        ],
      }));
      addNotification('💬', 'New message from Juan', replyText, 'm');
    }, 550);
  };

  const handleSimulateWeakInternet = (draftText: string) => {
    const pendingText = draftText || 'Are you nearby?';
    setState((prev) => ({
      ...prev,
      prevScreen: 'chat',
      screen: 'net',
      activeBooking: prev.activeBooking
        ? { ...prev.activeBooking, weakInternet: true }
        : effectiveBooking,
      messages: [
        ...prev.messages,
        {
          id: `msg-${Date.now()}`,
          sender: 'me',
          text: pendingText,
          status: 'Not sent',
          timestamp: formatNowTime(),
        },
      ],
    }));
    addNotification(
      '📶',
      'Weak internet connection',
      'Message queued as Not sent.',
      'g'
    );
  };

  const handleRetrySending = () => {
    setState((prev) => {
      const hadUnsent = prev.messages.some((m) => m.status === 'Not sent');
      const updated = hadUnsent
        ? prev.messages.map((m) =>
            m.status === 'Not sent' ? { ...m, status: 'Sent ✓✓' } : m
          )
        : [
            ...prev.messages,
            {
              id: `msg-${Date.now()}`,
              sender: 'me' as const,
              text: 'Message resent',
              status: 'Sent ✓✓',
              timestamp: formatNowTime(),
            },
          ];
      return {
        ...prev,
        messages: updated,
        activeBooking: prev.activeBooking
          ? { ...prev.activeBooking, weakInternet: false }
          : null,
        screen: 'chat',
        prevScreen: 'net',
      };
    });
    showToast('Message sent');
  };

  const handleArrive = () => {
    setState((prev) => ({
      ...prev,
      activeBooking: prev.activeBooking
        ? { ...prev.activeBooking, status: 'arrived' }
        : { ...effectiveBooking, status: 'arrived' },
      prevScreen: 'track',
      screen: 'arrive',
    }));
    addNotification(
      '📍',
      'Driver arrived',
      'Juan is at your pickup point',
      'b'
    );
  };

  const handleConfirmPayment = () => {
    const booking = effectiveBooking;
    const rideOpt = RIDE_OPTIONS[booking.rideIndex] ?? RIDE_OPTIONS[0];
    const now = new Date();
    const dateLabel = `${now.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    })} · ${formatNowTime()}`;
    const historyId = `hist-${Date.now()}`;
    const newEntry: RideHistoryItem = {
      id: historyId,
      refNo: booking.refNo,
      dateLabel,
      routeLabel: `${booking.pickupShort} → ${booking.destinationName}`,
      pickup: booking.pickupShort,
      destination: booking.destinationName,
      rideName: rideOpt.name,
      fare: booking.fare,
      paymentMethod: state.paymentMethod,
      status: 'Completed',
    };

    setState((prev) => ({
      ...prev,
      history: [newEntry, ...prev.history],
      lastCompletedRideId: historyId,
      activeBooking: { ...booking, status: 'paid' },
      prevScreen: 'pay',
      screen: 'paid',
    }));
    addNotification(
      '✅',
      'Payment confirmed',
      `Paid ₱${booking.fare}.00 via ${state.paymentMethod}`,
      'b'
    );
  };

  const handleSubmitFeedback = () => {
    setState((prev) => {
      const updatedHistory = prev.lastCompletedRideId
        ? prev.history.map((item) =>
            item.id === prev.lastCompletedRideId
              ? {
                  ...item,
                  rating: prev.stars,
                  review: prev.reviewText.trim() || undefined,
                }
              : item
          )
        : prev.history;
      return {
        ...prev,
        history: updatedHistory,
        reviewText: '',
        activeBooking: null,
        lastCompletedRideId: null,
        screen: 'home',
        prevScreen: 'rate',
      };
    });
    setHasChosenDestination(false);
    showToast('Thanks for your feedback!');
  };

  const handleConfirmCancel = () => {
    const booking = effectiveBooking;
    const rideOpt = RIDE_OPTIONS[booking.rideIndex] ?? RIDE_OPTIONS[0];
    const reason = state.cancelReason || 'Changed my plans';
    const now = new Date();
    const dateLabel = `${now.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    })} · ${formatNowTime()}`;

    const cancelledEntry: RideHistoryItem = {
      id: `hist-${Date.now()}`,
      refNo: booking.refNo,
      dateLabel,
      routeLabel: `${booking.pickupShort} → ${booking.destinationName}`,
      pickup: booking.pickupShort,
      destination: booking.destinationName,
      rideName: rideOpt.name,
      fare: booking.fare,
      paymentMethod: state.paymentMethod,
      status: 'Cancelled',
      cancelReason: reason,
    };

    setState((prev) => ({
      ...prev,
      history: [cancelledEntry, ...prev.history],
      activeBooking: null,
      cancelReason: '',
      screen: 'home',
      prevScreen: 'cancel',
    }));
    setHasChosenDestination(false);
    addNotification(
      '🚫',
      'Ride cancelled',
      `Reason: ${reason}`,
      'b'
    );
    showToast('Ride cancelled · Driver notified');
  };

  const handleShareTrip = async () => {
    const b = effectiveBooking;
    const text = `Track my JoyRide Assist trip (${b.pickupShort} → ${b.destinationName}): https://joyride.com.ph/assist/trip/${b.refNo}`;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      }
    } catch {
      // Clipboard may be restricted inside sandboxed iframe
    }
    showToast('Trip link copied · share it with family or friends');
  };

  const handleRebookFromHistory = (item: RideHistoryItem) => {
    const matchedPlace =
      CDO_PLACES.find(
        (p) => p.name.toLowerCase() === item.destination.toLowerCase()
      ) ?? {
        id: `rebook-${Date.now()}`,
        name: item.destination,
        address: 'Cagayan de Oro City',
        point: { x: 220, y: 95 },
        distanceKm: 3.4,
      };
    setHasChosenDestination(true);
    setState((prev) => ({
      ...prev,
      pickupShort: item.pickup,
      destination: matchedPlace,
      prevScreen: 'history',
      screen: 'rides',
    }));
  };

  const handleSubmitTicket = (title: string) => {
    const nextNum = 1043 + Math.max(0, state.supportTickets.length - 2);
    const id = `#SR-${nextNum}`;
    const date = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
    setState((prev) => ({
      ...prev,
      supportTickets: [
        { id, title, date, status: 'In review' },
        ...prev.supportTickets,
      ],
    }));
    showToast(`Support request submitted · ${id}`);
  };

  const chatBackTarget: ScreenId =
    state.prevScreen === 'home' && !state.activeBooking
      ? 'home'
      : state.activeBooking?.status === 'arrived'
        ? 'arrive'
        : 'track';

  const historyBackTarget: ScreenId =
    state.prevScreen === 'home' ? 'home' : 'profile';

  const renderScreen = () => {
    switch (state.screen) {
      case 'welcome':
        return <WelcomeScreen onGo={go} />;

      case 'login':
        return (
          <LoginScreen
            user={state.user}
            showPassword={state.showPassword}
            onTogglePassword={() =>
              setState((p) => ({ ...p, showPassword: !p.showPassword }))
            }
            onLoginSuccess={handleLoginSuccess}
            onResetPassword={handleResetPassword}
            onGo={go}
            onToast={showToast}
          />
        );

      case 'signup':
        return (
          <SignupScreen
            defaultUser={state.user}
            onSendCode={handleSignupSendCode}
            onGo={go}
          />
        );

      case 'verify':
        return (
          <VerifyScreen
            phone={state.pendingSignup?.phone ?? state.user.phone}
            expectedCode={state.pendingSignup?.code ?? '482915'}
            onConfirm={handleVerifyConfirm}
            onResend={handleResendCode}
            onGo={go}
          />
        );

      case 'home':
        return (
          <HomeScreen
            userName={state.user.name}
            pickupShort={state.pickupShort}
            pickupPoint={state.pickupPoint}
            destination={state.destination}
            hasChosenDestination={hasChosenDestination}
            selectedServiceTile={state.selectedServiceTile}
            gpsError={state.gpsError}
            weakInternet={Boolean(state.activeBooking?.weakInternet)}
            unreadNotifCount={unreadNotifCount}
            onSelectService={(tileId, defaultRideIdx) => {
              setState((p) => ({
                ...p,
                selectedServiceTile: tileId,
                selectedRideIndex: defaultRideIdx,
                prevScreen: 'home',
                screen: 'pickup',
              }));
            }}
            onQuickDestination={(place) => handleSelectDestination(place, 'rides')}
            onGo={go}
          />
        );

      case 'pickup':
        return (
          <PickupScreen
            pickupAddress={state.pickupAddress}
            pickupPoint={state.pickupPoint}
            gpsError={state.gpsError}
            onUpdatePickup={(address, shortLabel, point) =>
              setState((p) => ({
                ...p,
                pickupAddress: address,
                pickupShort: shortLabel,
                pickupPoint: point,
              }))
            }
            onToggleGpsError={() =>
              setState((p) => ({ ...p, gpsError: !p.gpsError }))
            }
            onConfirm={() => go('dest')}
            onGo={go}
            onToast={showToast}
          />
        );

      case 'dest':
        return (
          <DestScreen
            recentDestinations={state.recentDestinations}
            onSelectDestination={(place) => handleSelectDestination(place, 'rides')}
            onGo={go}
          />
        );

      case 'rides':
        return (
          <RidesScreen
            pickupShort={state.pickupShort}
            pickupPoint={state.pickupPoint}
            destination={state.destination}
            selectedRideIndex={state.selectedRideIndex}
            onSelectRide={(idx) =>
              setState((p) => ({ ...p, selectedRideIndex: idx }))
            }
            onGo={go}
          />
        );

      case 'confirm':
        return (
          <ConfirmScreen
            pickupShort={state.pickupShort}
            destination={state.destination}
            selectedRideIndex={state.selectedRideIndex}
            onConfirmBooking={handleConfirmBooking}
            onGo={go}
          />
        );

      case 'searching':
        return <SearchingScreen onGo={go} />;

      case 'track':
        return (
          <TrackScreen
            booking={effectiveBooking}
            gpsError={state.gpsError}
            onRefreshLocation={handleRefreshLocation}
            onArrive={handleArrive}
            onGo={go}
          />
        );

      case 'gps':
        return (
          <GpsScreen
            pickupPoint={effectiveBooking.pickupPoint}
            pickupShort={effectiveBooking.pickupShort}
            gpsLastUpdatedSec={effectiveBooking.gpsLastUpdatedSec}
            onRefreshGps={() => {
              setState((p) => ({
                ...p,
                gpsError: false,
                activeBooking: p.activeBooking
                  ? { ...p.activeBooking, gpsLastUpdatedSec: 1 }
                  : null,
                screen: 'track',
                prevScreen: 'gps',
              }));
              showToast('GPS signal refreshed');
            }}
            onGo={go}
          />
        );

      case 'chat':
        return (
          <ChatScreen
            messages={state.messages}
            backTarget={chatBackTarget}
            onSendMessage={handleSendMessage}
            onSimulateWeakInternet={handleSimulateWeakInternet}
            onGo={go}
          />
        );

      case 'net':
        return <NetScreen onRetry={handleRetrySending} onGo={go} />;

      case 'arrive':
        return (
          <ArriveScreen
            booking={effectiveBooking}
            onStartRide={() => {
              setState((p) => ({
                ...p,
                activeBooking: {
                  ...(p.activeBooking ?? effectiveBooking),
                  status: 'ongoing',
                  tripProgress: 55,
                },
                prevScreen: 'arrive',
                screen: 'ride',
              }));
            }}
            onGo={go}
          />
        );

      case 'ride':
        return (
          <RideScreen
            booking={effectiveBooking}
            onEndTrip={() => {
              setState((p) => ({
                ...p,
                activeBooking: {
                  ...(p.activeBooking ?? effectiveBooking),
                  status: 'done',
                  tripProgress: 100,
                },
                prevScreen: 'ride',
                screen: 'done',
              }));
            }}
            onGo={go}
          />
        );

      case 'done':
        return (
          <DoneScreen
            pickupShort={effectiveBooking.pickupShort}
            destination={state.destination}
            selectedRideIndex={effectiveBooking.rideIndex}
            fareOverride={effectiveBooking.fare}
            durationOverride={effectiveBooking.durationMin}
            onGo={go}
          />
        );

      case 'pay':
        return (
          <PayScreen
            fare={effectiveBooking.fare}
            paymentMethod={state.paymentMethod}
            onSelectPayment={(method: PaymentMethod) =>
              setState((p) => ({ ...p, paymentMethod: method }))
            }
            onConfirmPayment={handleConfirmPayment}
            onGo={go}
          />
        );

      case 'paid':
        return (
          <PaidScreen
            paymentMethod={state.paymentMethod}
            fare={effectiveBooking.fare}
            refNo={effectiveBooking.refNo}
            onGo={(target) => {
              if (target === 'home') {
                setHasChosenDestination(false);
                setState((p) => ({
                  ...p,
                  activeBooking: null,
                  lastCompletedRideId: null,
                  prevScreen: 'paid',
                  screen: 'home',
                }));
              } else {
                go(target);
              }
            }}
          />
        );

      case 'rate':
        return (
          <RateScreen
            stars={state.stars}
            reviewText={state.reviewText}
            onSetStars={(stars) => setState((p) => ({ ...p, stars }))}
            onSetReview={(reviewText) => setState((p) => ({ ...p, reviewText }))}
            onSubmitFeedback={handleSubmitFeedback}
          />
        );

      case 'profile':
        return (
          <ProfileScreen
            user={state.user}
            onUpdateProfile={(name, phone) =>
              setState((p) => ({
                ...p,
                user: { ...p.user, name, phone },
              }))
            }
            onChangePassword={(password) =>
              setState((p) => ({
                ...p,
                user: { ...p.user, password },
              }))
            }
            onLogout={() => {
              setState((p) => ({
                ...p,
                user: { ...p.user, isAuthenticated: false },
                screen: 'welcome',
                prevScreen: 'profile',
              }));
              showToast('Logged out');
            }}
            onGo={go}
            onToast={showToast}
          />
        );

      case 'history':
        return (
          <HistoryScreen
            history={state.history}
            backTarget={historyBackTarget}
            onRebook={handleRebookFromHistory}
            onGo={go}
          />
        );

      case 'support':
        return (
          <SupportScreen
            tickets={state.supportTickets}
            onSubmitTicket={handleSubmitTicket}
            onGo={go}
            onToast={showToast}
          />
        );

      case 'notifs':
        return (
          <NotifsScreen
            notifications={state.notifications}
            onMarkRead={(id) =>
              setState((p) => ({
                ...p,
                notifications: p.notifications.map((n) =>
                  n.id === id ? { ...n, read: true } : n
                ),
              }))
            }
            onMarkAllRead={() =>
              setState((p) => ({
                ...p,
                notifications: p.notifications.map((n) => ({ ...n, read: true })),
              }))
            }
            onGo={go}
          />
        );

      case 'notifset':
        return (
          <NotifSetScreen
            prefs={state.notifPrefs}
            onToggle={(key) =>
              setState((p) => ({
                ...p,
                notifPrefs: { ...p.notifPrefs, [key]: !p.notifPrefs[key] },
              }))
            }
            onGo={go}
          />
        );

      case 'details':
        return (
          <DetailsScreen
            booking={effectiveBooking}
            onShareTrip={handleShareTrip}
            onGo={go}
          />
        );

      case 'cancel':
        return (
          <CancelScreen
            cancelReason={state.cancelReason}
            onSelectReason={(cancelReason) =>
              setState((p) => ({ ...p, cancelReason }))
            }
            onConfirmCancel={handleConfirmCancel}
            onGo={go}
          />
        );
    }
  };

  const nowTime = useMemo(() => {
    const d = new Date();
    return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: false });
  }, []);

  return (
    <div className="wrap">
      <div className="iphone-frame">
        <div className="iphone-btn-left mute" />
        <div className="iphone-btn-left vol-up" />
        <div className="iphone-btn-left vol-down" />
        <div className="iphone-btn-right power" />
        <div className="phone">
          <div
            className={`ios-statusbar ${state.screen === 'welcome' ? 'welcome-bg' : ''}`}
          >
            <span className="ios-time">{nowTime}</span>
            <div className="iphone-notch">
              <div className="iphone-speaker" />
              <div className="iphone-camera" />
            </div>
            <div className="ios-icons" aria-hidden="true">
              {/* Cellular bars */}
              <svg width="17" height="11" viewBox="0 0 17 11" fill="currentColor">
                <rect x="0" y="7" width="3" height="4" rx="0.8" />
                <rect x="4.5" y="5" width="3" height="6" rx="0.8" />
                <rect x="9" y="2.5" width="3" height="8.5" rx="0.8" />
                <rect x="13.5" y="0" width="3" height="11" rx="0.8" />
              </svg>
              {/* Wi-Fi */}
              <svg width="15" height="11" viewBox="0 0 15 11" fill="currentColor">
                <path d="M7.5 8.8a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5zm-3.2-2a4.6 4.6 0 0 1 6.4 0 .7.7 0 0 1-.98 1 3.2 3.2 0 0 0-4.44 0 .7.7 0 0 1-.98-1zm-2.5-2.5a8.1 8.1 0 0 1 11.4 0 .7.7 0 0 1-.98 1 6.7 6.7 0 0 0-9.44 0 .7.7 0 0 1-.98-1z" />
              </svg>
              {/* Battery */}
              <svg width="25" height="12" viewBox="0 0 25 12" fill="none">
                <rect
                  x="0.75"
                  y="0.75"
                  width="21"
                  height="10.5"
                  rx="2.6"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  opacity="0.45"
                />
                <rect x="2.5" y="2.5" width="17.5" height="7" rx="1.3" fill="currentColor" />
                <path
                  d="M23 4v4a1.5 1.5 0 0 0 0-4z"
                  fill="currentColor"
                  opacity="0.45"
                />
              </svg>
            </div>
          </div>
          {toastMsg && <div className="toast">{toastMsg}</div>}
          <div className="scr" ref={scrRef}>
            {renderScreen()}
          </div>
          <div className="ios-home-bar">
            <div className="ios-home-pill" />
          </div>
        </div>
      </div>
    </div>
  );
}
