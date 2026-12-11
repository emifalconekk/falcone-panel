import { NavLink } from 'react-router';
import { Icon, type IconName } from './Icon';

const TABS: { to: string; label: string; icon: IconName }[] = [
  { to: '/', label: 'Hoy', icon: 'sun' },
  { to: '/calendario', label: 'Calendario', icon: 'cal' },
  { to: '/chat', label: 'Chat', icon: 'chat' },
  { to: '/progreso', label: 'Progreso', icon: 'chart' },
  { to: '/sueno', label: 'Sueño', icon: 'moon' },
];

export function TabBar() {
  return (
    <nav className="tabbar" aria-label="Secciones">
      {TABS.map((tab) => (
        <NavLink key={tab.to} to={tab.to} end className={({ isActive }) => (isActive ? 'on' : undefined)}>
          <Icon name={tab.icon} />
          {tab.label}
        </NavLink>
      ))}
    </nav>
  );
}
