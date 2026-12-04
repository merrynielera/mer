import {
  ChevronLeft,
  Clock,
  Home,
  MessageCircle,
  Star,
  User,
} from 'lucide-react';
import React from 'react';
import { ScreenId } from '../types';

export const TopBar: React.FC<{
  title: string;
  onBack: () => void;
}> = ({ title, onBack }) => (
  <div className="top">
    <span
      className="back"
      role="button"
      tabIndex={0}
      onClick={onBack}
      onKeyDown={(e) => e.key === 'Enter' && onBack()}
      aria-label="Go back"
    >
      <ChevronLeft size={22} strokeWidth={2.25} />
    </span>
    <h2>{title}</h2>
  </div>
);

export const BottomNav: React.FC<{
  active: 'Home' | 'Activity' | 'Messages' | 'Profile';
  onGo: (screen: ScreenId) => void;
  unreadMessages?: number;
}> = ({ active, onGo }) => {
  const items: Array<{
    label: 'Home' | 'Activity' | 'Messages' | 'Profile';
    target: ScreenId;
    Icon: React.ComponentType<{ size?: number; strokeWidth?: number }>;
  }> = [
    { label: 'Home', target: 'home', Icon: Home },
    { label: 'Activity', target: 'history', Icon: Clock },
    { label: 'Messages', target: 'chat', Icon: MessageCircle },
    { label: 'Profile', target: 'profile', Icon: User },
  ];

  return (
    <div className="nav">
      {items.map(({ label, target, Icon }) => (
        <div
          key={label}
          className={active === label ? 'on' : ''}
          onClick={() => onGo(target)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && onGo(target)}
        >
          <Icon size={19} strokeWidth={active === label ? 2.25 : 1.75} />
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
};

export const DriverCard: React.FC<{ rideIndex?: number }> = ({ rideIndex = 0 }) => {
  const vehicle =
    rideIndex === 1
      ? 'Toyota Vios · KAB 8192'
      : rideIndex === 2
        ? 'Toyota Avanza · KCD 3041'
        : 'Honda Click 125 · KAB 4821';
  return (
    <div className="card" style={{ cursor: 'default' }}>
      <div className="av">JD</div>
      <div>
        <b style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <span>Juan Dela Cruz</span>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 2,
              fontSize: 12,
              color: '#b45309',
              fontWeight: 600,
            }}
          >
            <Star size={12} fill="#f59e0b" stroke="#f59e0b" />
            4.9
          </span>
        </b>
        <span>{vehicle}</span>
      </div>
    </div>
  );
};
