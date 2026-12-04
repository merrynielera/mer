import {
  Bell,
  Bike,
  Clock,
  Globe,
  Headphones,
  History,
  Lock,
  MapPin,
  Pencil,
  Search,
} from 'lucide-react';
import React, { useState } from 'react';
import { getInitials } from '../data/cdoData';
import {
  NotificationItem,
  NotificationPrefKey,
  NotificationPrefs,
  RideHistoryItem,
  ScreenId,
  SupportTicket,
  UserProfile,
} from '../types';
import { BottomNav, TopBar } from './ScreenChrome';

interface ProfileProps {
  user: UserProfile;
  onUpdateProfile: (name: string, phone: string) => void;
  onChangePassword: (newPassword: string) => void;
  onLogout: () => void;
  onGo: (s: ScreenId) => void;
  onToast: (msg: string) => void;
}

export const ProfileScreen: React.FC<ProfileProps> = ({
  user,
  onUpdateProfile,
  onChangePassword,
  onLogout,
  onGo,
  onToast,
}) => {
  const [modal, setModal] = useState<'edit' | 'password' | null>(null);
  const [nameInput, setNameInput] = useState(user.name);
  const [phoneInput, setPhoneInput] = useState(user.phone);
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [modalError, setModalError] = useState<string | null>(null);

  const initials = getInitials(user.name);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (nameInput.trim().length < 2) {
      setModalError('Full name must be at least 2 characters.');
      return;
    }
    if (phoneInput.replace(/\s+/g, '').length < 10) {
      setModalError('Enter a valid phone number.');
      return;
    }
    onUpdateProfile(nameInput.trim(), phoneInput.trim());
    setModal(null);
    setModalError(null);
    onToast('Profile updated');
  };

  const handleSavePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentPw !== user.password) {
      setModalError('Current password is incorrect.');
      return;
    }
    if (newPw.trim().length < 6) {
      setModalError('New password must be at least 6 characters.');
      return;
    }
    if (newPw !== confirmPw) {
      setModalError('Passwords do not match.');
      return;
    }
    onChangePassword(newPw.trim());
    setModal(null);
    setCurrentPw('');
    setNewPw('');
    setConfirmPw('');
    setModalError(null);
    onToast('Password changed successfully');
  };

  return (
    <>
      <div className="pad" style={{ flex: 1 }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 10 }}>
          <div className="av" style={{ width: 60, height: 60, fontSize: 18 }}>
            {initials}
          </div>
          <div>
            <h2>{user.name}</h2>
            <p>{user.phone}</p>
          </div>
        </div>

        <div
          className="card"
          onClick={() => {
            setNameInput(user.name);
            setPhoneInput(user.phone);
            setModalError(null);
            setModal('edit');
          }}
        >
          <span style={{ color: '#171ACA' }}>
            <Pencil size={17} strokeWidth={2.1} />
          </span>
          <b>Edit Profile</b>
        </div>

        <div
          className="card"
          onClick={() => {
            setCurrentPw('');
            setNewPw('');
            setConfirmPw('');
            setModalError(null);
            setModal('password');
          }}
        >
          <span style={{ color: '#171ACA' }}>
            <Lock size={17} strokeWidth={2.1} />
          </span>
          <b>Change Password</b>
        </div>

        <div className="card" onClick={() => onGo('history')}>
          <span style={{ color: '#171ACA' }}>
            <History size={17} strokeWidth={2.1} />
          </span>
          <b>Ride History</b>
        </div>

        <div className="card" onClick={() => onGo('support')}>
          <span style={{ color: '#171ACA' }}>
            <Headphones size={17} strokeWidth={2.1} />
          </span>
          <b>Customer Support</b>
        </div>

        <button className="btn o" onClick={onLogout}>
          Log Out
        </button>
      </div>

      <BottomNav active="Profile" onGo={onGo} />

      {modal === 'edit' && (
        <div className="modal-backdrop" onClick={() => setModal(null)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <h2>Edit Profile</h2>
            <p>Update your JoyRide Assist account details.</p>
            {modalError && <div className="ban er">{modalError}</div>}
            <form onSubmit={handleSaveProfile}>
              <input
                className="in"
                placeholder="Full name"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
              />
              <input
                className="in"
                placeholder="Phone number"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
              />
              <button className="btn" type="submit">
                Save Changes
              </button>
              <button className="btn g" type="button" onClick={() => setModal(null)}>
                Cancel
              </button>
            </form>
          </div>
        </div>
      )}

      {modal === 'password' && (
        <div className="modal-backdrop" onClick={() => setModal(null)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <h2>Change Password</h2>
            <p>Keep your JoyRide Assist account secure.</p>
            {modalError && <div className="ban er">{modalError}</div>}
            <form onSubmit={handleSavePassword}>
              <input
                className="in"
                type="password"
                placeholder="Current password"
                value={currentPw}
                onChange={(e) => setCurrentPw(e.target.value)}
              />
              <input
                className="in"
                type="password"
                placeholder="New password (min 6 chars)"
                value={newPw}
                onChange={(e) => setNewPw(e.target.value)}
              />
              <input
                className="in"
                type="password"
                placeholder="Confirm new password"
                value={confirmPw}
                onChange={(e) => setConfirmPw(e.target.value)}
              />
              <button className="btn" type="submit">
                Update Password
              </button>
              <button className="btn g" type="button" onClick={() => setModal(null)}>
                Cancel
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

interface HistoryProps {
  history: RideHistoryItem[];
  backTarget: ScreenId;
  onRebook: (item: RideHistoryItem) => void;
  onGo: (s: ScreenId) => void;
}

export const HistoryScreen: React.FC<HistoryProps> = ({
  history,
  backTarget,
  onRebook,
  onGo,
}) => {
  const [selectedItem, setSelectedItem] = useState<RideHistoryItem | null>(null);

  return (
    <>
      <TopBar title="Ride History" onBack={() => onGo(backTarget)} />
      <div className="pad" style={{ flex: 1 }}>
        {history.length === 0 ? (
          <p>No rides recorded yet.</p>
        ) : (
          history.map((item) => (
            <div
              key={item.id}
              className="card"
              onClick={() => setSelectedItem(item)}
            >
              <div>
                <b>{item.routeLabel}</b>
                <span>{item.dateLabel}</span>
              </div>
              <div className="r">
                ₱{item.fare}
                <br />
                <span
                  style={{
                    color: item.status === 'Completed' ? '#166534' : '#991b1b',
                  }}
                >
                  {item.status}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      <BottomNav active="Activity" onGo={onGo} />

      {selectedItem && (
        <div className="modal-backdrop" onClick={() => setSelectedItem(null)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <h2>Ride Summary</h2>
            <p>{selectedItem.dateLabel}</p>
            <div className="row">
              <span>Ref. no.</span>
              <b>{selectedItem.refNo}</b>
            </div>
            <div className="row">
              <span>Route</span>
              <b>{selectedItem.routeLabel}</b>
            </div>
            <div className="row">
              <span>Ride</span>
              <b>{selectedItem.rideName}</b>
            </div>
            <div className="row">
              <span>Payment</span>
              <b>{selectedItem.paymentMethod}</b>
            </div>
            <div className="row">
              <span>Fare</span>
              <b>₱{selectedItem.fare}.00</b>
            </div>
            <div className="row">
              <span>Status</span>
              <b>{selectedItem.status}</b>
            </div>
            {selectedItem.rating && (
              <div className="row">
                <span>Your rating</span>
                <b>{'★'.repeat(selectedItem.rating)}</b>
              </div>
            )}
            {selectedItem.review && (
              <p style={{ marginTop: 6 }}>“{selectedItem.review}”</p>
            )}
            {selectedItem.cancelReason && (
              <p style={{ marginTop: 6 }}>Reason: {selectedItem.cancelReason}</p>
            )}
            <button
              className="btn"
              onClick={() => {
                onRebook(selectedItem);
                setSelectedItem(null);
              }}
            >
              Book This Route Again
            </button>
            <button
              className="btn g"
              onClick={() => setSelectedItem(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
};

interface SupportProps {
  tickets: SupportTicket[];
  onSubmitTicket: (title: string) => void;
  onGo: (s: ScreenId) => void;
  onToast: (msg: string) => void;
}

export const SupportScreen: React.FC<SupportProps> = ({
  tickets,
  onSubmitTicket,
  onGo,
  onToast,
}) => {
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = message.trim();
    if (trimmed.length < 3) {
      onToast('Please enter your concern before submitting');
      return;
    }
    onSubmitTicket(trimmed);
    setMessage('');
  };

  return (
    <>
      <TopBar title="Customer Support" onBack={() => onGo('profile')} />
      <div className="pad">
        <div className="ban ok" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Globe size={15} style={{ flexShrink: 0 }} />
          <span>Chat with support over the internet. No load needed.</span>
        </div>
        <div>
          {['Report GPS issue', 'Report booking problem', 'Other concern'].map(
            (topic) => (
              <span
                key={topic}
                className="q"
                onClick={() => onSubmitTicket(topic)}
              >
                {topic}
              </span>
            )
          )}
        </div>
        <h2 style={{ marginTop: 14 }}>My requests</h2>
        {tickets.map((t) => (
          <div key={t.id} className="card" style={{ cursor: 'default' }}>
            <div>
              <b>{t.title}</b>
              <span>
                {t.id} · {t.date}
              </span>
            </div>
            <span className={`chip r ${t.status === 'Resolved' ? 'ok' : 'wn'}`}>
              {t.status}
            </span>
          </div>
        ))}
        <form onSubmit={handleSubmit}>
          <input
            className="in"
            placeholder="Message support"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
          <button className="btn" type="submit">
            Submit Concern
          </button>
        </form>
      </div>
    </>
  );
};

interface NotifsProps {
  notifications: NotificationItem[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onGo: (s: ScreenId) => void;
}

function renderNotifIcon(title: string) {
  const lower = title.toLowerCase();
  if (lower.includes('found')) return <Search size={18} />;
  if (lower.includes('way')) return <Bike size={18} />;
  if (lower.includes('delay')) return <Clock size={18} />;
  if (lower.includes('arrived')) return <MapPin size={18} />;
  return <Bell size={18} />;
}

export const NotifsScreen: React.FC<NotifsProps> = ({
  notifications,
  onMarkRead,
  onMarkAllRead,
  onGo,
}) => {
  const hasUnread = notifications.some((n) => !n.read);
  return (
    <>
      <TopBar title="Notifications" onBack={() => onGo('home')} />
      <div className="pad">
        {hasUnread && (
          <p
            onClick={onMarkAllRead}
            style={{
              textAlign: 'right',
              color: '#171ACA',
              cursor: 'pointer',
              fontWeight: 600,
              marginBottom: 6,
            }}
          >
            Mark all as read
          </p>
        )}
        {notifications.map((n) => (
          <div
            key={n.id}
            className={`card ${!n.read ? 'sel' : ''}`}
            onClick={() => onMarkRead(n.id)}
          >
            <span
              style={{
                width: 34,
                height: 34,
                borderRadius: 10,
                background: '#e8ecfb',
                color: '#171ACA',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {renderNotifIcon(n.title)}
            </span>
            <div>
              <b>{n.title}</b>
              <span>{n.body}</span>
            </div>
            <span className="r" style={{ fontWeight: 400, fontSize: 11.5 }}>
              {n.time}
            </span>
          </div>
        ))}
        <button className="btn o" onClick={() => onGo('notifset')}>
          Notification Settings
        </button>
      </div>
    </>
  );
};

interface NotifSetProps {
  prefs: NotificationPrefs;
  onToggle: (key: NotificationPrefKey) => void;
  onGo: (s: ScreenId) => void;
}

export const NotifSetScreen: React.FC<NotifSetProps> = ({
  prefs,
  onToggle,
  onGo,
}) => {
  const rows: Array<[NotificationPrefKey, string, string]> = [
    ['b', 'Booking updates', 'Driver found, on the way, arrived'],
    ['d', 'Driver location delays', 'Alerts when location stops updating'],
    ['m', 'New messages', 'Chat messages from your driver'],
    ['g', 'GPS and connection alerts', 'Weak signal or internet problems'],
  ];

  return (
    <>
      <TopBar title="Notification Settings" onBack={() => onGo('notifs')} />
      <div className="pad">
        {rows.map(([key, title, desc]) => (
          <div key={key} className="card" onClick={() => onToggle(key)}>
            <div>
              <b>{title}</b>
              <span>{desc}</span>
            </div>
            <span className={`chip r ${prefs[key] ? 'ok' : 'er'}`}>
              {prefs[key] ? 'On' : 'Off'}
            </span>
          </div>
        ))}
      </div>
    </>
  );
};
