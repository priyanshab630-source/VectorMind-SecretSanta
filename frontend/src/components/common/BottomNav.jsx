import { NavLink } from 'react-router-dom';
import { GiftIcon, HomeIcon, PinIcon, UserIcon } from './Icons.jsx';

const TABS = [
  { to: '/', label: 'Home', icon: HomeIcon, end: true },
  { to: '/groups', label: 'My Groups', icon: GiftIcon },
  { to: '/addresses', label: 'Addresses', icon: PinIcon },
  { to: '/login', label: 'Account', icon: UserIcon },
];

export default function BottomNav() {
  return (
    <nav className="az-bottomnav" aria-label="App sections">
      {TABS.map(({ to, label, icon: Icon, end }) => (
        <NavLink key={to} to={to} end={end} className={({ isActive }) => (isActive ? 'az-tab active' : 'az-tab')}>
          <Icon />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
