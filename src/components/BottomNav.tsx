import { NavLink } from 'react-router-dom'
import styles from './BottomNav.module.css'

const links = [
  { to: '/', label: 'Beranda', icon: '🏠' },
  { to: '/transaksi', label: 'Transaksi', icon: '📋' },
  { to: '/ringkasan', label: 'Ringkasan', icon: '📊' },
  { to: '/pengaturan', label: 'Pengaturan', icon: '⚙️' },
]

export default function BottomNav() {
  return (
    <nav className={styles.nav}>
      {links.map(({ to, label, icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          className={({ isActive }) =>
            isActive ? `${styles.item} ${styles.active}` : styles.item
          }
        >
          <span className={styles.icon}>{icon}</span>
          <span className={styles.label}>{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
