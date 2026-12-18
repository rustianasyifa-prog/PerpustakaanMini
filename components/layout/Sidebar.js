import Link from "next/link";
import Icon from "../ui/Icon";

const navigationItems = [
  { id: "dashboard", label: "Dashboard", href: "/", icon: "dashboard" },
  { id: "buku", label: "Buku", href: "/buku", icon: "books" },
  { id: "anggota", label: "Anggota", href: "/anggota", icon: "members" },
  { id: "peminjaman", label: "Peminjaman", href: "/peminjaman", icon: "loans" },
  { id: "keterlambatan", label: "Keterlambatan", href: "/keterlambatan", icon: "late" },
];

function Brand() {
  return (
    <div className="brand">
      <span className="brand-mark">
        <Icon name="book" size={23} />
      </span>
      <span className="brand-name">
        Perpustakaan
        <strong>Mini</strong>
      </span>
    </div>
  );
}

function NavigationItems({ activePage }) {
  return (
    <ul className="navigation-list">
      {navigationItems.map((item) => {
        const isCurrent = item.id === activePage;

        return (
          <li key={item.id}>
            <Link
              className={`navigation-link${isCurrent ? " is-current" : ""}`}
              href={item.href}
              aria-current={isCurrent ? "page" : undefined}
            >
              <Icon name={item.icon} />
              <span>{item.label}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export default function Sidebar({ activePage }) {
  return (
    <aside className="sidebar">
      <Brand />
      <div className="sidebar-section-label">MENU UTAMA</div>
      <nav aria-label="Navigasi utama">
        <NavigationItems activePage={activePage} />
      </nav>
      <div className="sidebar-bottom">
        <div className="sidebar-note-icon">
          <Icon name="sparkle" size={18} />
        </div>
        <p>Ruang sederhana untuk merapikan cerita di setiap rak.</p>
        <span>Demo lokal perpustakaan</span>
      </div>
    </aside>
  );
}

export function MobileNavigation({ activePage }) {
  return (
    <details className="mobile-navigation">
      <summary aria-label="Navigasi">
        <span className="menu-lines" aria-hidden="true" />
      </summary>
      <div className="mobile-menu-panel">
        <Brand />
        <nav aria-label="Navigasi utama">
          <NavigationItems activePage={activePage} />
        </nav>
      </div>
    </details>
  );
}
