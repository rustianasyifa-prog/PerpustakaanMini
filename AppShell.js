import Sidebar, { MobileNavigation } from "./Sidebar";

const pageLabels = {
  dashboard: "Dashboard",
  buku: "Buku",
  anggota: "Anggota",
  peminjaman: "Peminjaman",
  keterlambatan: "Keterlambatan",
};

export default function AppShell({ activePage, children }) {
  const pageLabel = pageLabels[activePage];

  return (
    <div className="app-shell" id={activePage === "dashboard" ? "dashboard" : undefined}>
      <Sidebar activePage={activePage} />
      <main className="main-content">
        <header className="topbar">
          <MobileNavigation activePage={activePage} />
          <div className="breadcrumb">
            <span>Ruang kerja</span>
            <span className="breadcrumb-separator">/</span>
            <strong>{pageLabel}</strong>
          </div>
          <span className="local-indicator">
            <span aria-hidden="true" />
            Demo lokal
          </span>
        </header>
        <div className="page-content">{children}</div>
      </main>
    </div>
  );
}
