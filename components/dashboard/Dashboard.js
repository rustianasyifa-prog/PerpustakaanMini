"use client";

import Link from "next/link";
import { useMemo } from "react";
import { formatCalendarDate, getLocalDateString } from "../../lib/dates";
import {
  getAvailableCopies,
  getLoanStatus,
  getOverdueLoans,
} from "../../lib/library";
import { useLibrary } from "../LibraryProvider";
import AppShell from "../layout/AppShell";
import PageHeader from "../layout/PageHeader";
import DataTable from "../ui/DataTable";
import EmptyState from "../ui/EmptyState";
import Icon from "../ui/Icon";
import StatCard from "../ui/StatCard";
import StatusBadge from "../ui/StatusBadge";

const loanColumns = [
  { key: "memberName", label: "Anggota" },
  { key: "bookTitle", label: "Judul buku" },
  {
    key: "loanDate",
    label: "Tanggal pinjam",
    render: (loan) => formatCalendarDate(loan.loanDate),
  },
  {
    key: "dueDate",
    label: "Jatuh tempo",
    render: (loan) => formatCalendarDate(loan.dueDate),
  },
  {
    key: "status",
    label: "Status",
    render: (loan) => <StatusBadge status={loan.status} />,
  },
];

export default function Dashboard() {
  const { status, data, error } = useLibrary();
  const isReady = status === "ready" && data !== null;
  const today = getLocalDateString();

  const summary = useMemo(() => {
    if (!isReady) {
      return null;
    }

    const activeLoans = data.loans.filter((loan) => loan.returnedAt === null);
    const overdueLoans = getOverdueLoans(data, today);
    const recentLoans = [...data.loans]
      .reverse()
      .slice(0, 5)
      .map((loan) => {
        const member = data.members.find((item) => item.id === loan.memberId);
        const book = data.books.find((item) => item.id === loan.bookId);

        return {
          ...loan,
          memberName: member.name,
          bookTitle: book.title,
          status: getLoanStatus(loan, today),
        };
      });

    return {
      totalTitles: data.books.length,
      totalMembers: data.members.length,
      availableCopies: data.books.reduce(
        (total, book) => total + getAvailableCopies(data, book.id),
        0,
      ),
      activeLoans,
      overdueLoans,
      recentLoans,
    };
  }, [data, isReady, today]);

  const unavailableNote =
    status === "loading" ? "Memuat data lokal" : "Data tidak dapat dibaca";
  const activeLoanCount = summary?.activeLoans.length ?? 0;
  const overdueCount = summary?.overdueLoans.length ?? 0;

  return (
    <AppShell activePage="dashboard">
      <PageHeader
        eyebrow="RINGKASAN PERPUSTAKAAN"
        title="Dashboard"
        description="Gambaran singkat aktivitas dan koleksi perpustakaan Anda."
        meta={
          <>
            <span className="date-dot" aria-hidden="true" />
            Demo lokal · satu perangkat
          </>
        }
      />

      <section className="stats-grid" aria-label="Ringkasan perpustakaan">
        <StatCard
          icon="books"
          label="Total judul"
          value={summary?.totalTitles ?? "—"}
          note={summary ? `${summary.totalMembers} anggota terdaftar` : unavailableNote}
        />
        <StatCard
          icon="copy"
          label="Eksemplar tersedia"
          value={summary?.availableCopies ?? "—"}
          note={summary ? "Dihitung dari transaksi aktif" : unavailableNote}
        />
        <StatCard
          icon="active"
          label="Peminjaman aktif"
          value={summary ? activeLoanCount : "—"}
          note={summary ? "Belum dikembalikan" : unavailableNote}
        />
        <StatCard
          icon="alert"
          label="Peminjaman terlambat"
          value={summary ? overdueCount : "—"}
          note={summary ? "Aktif dan melewati jatuh tempo" : unavailableNote}
        />
      </section>

      <section className="dashboard-grid" aria-label="Aktivitas perpustakaan">
        <article className="panel loans-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">AKTIVITAS</p>
              <h2>Peminjaman terbaru</h2>
            </div>
            <span className="panel-count">
              {summary ? `${summary.recentLoans.length} terbaru` : "—"}
            </span>
          </div>
          {summary ? (
            <DataTable
              columns={loanColumns}
              rows={summary.recentLoans}
              label="Peminjaman terbaru"
              emptyTitle="Belum ada peminjaman"
              emptyDescription="Daftar transaksi akan muncul di sini setelah peminjaman dicatat."
            />
          ) : (
            <EmptyState
              title={status === "loading" ? "Memuat aktivitas" : "Aktivitas tidak tersedia"}
              description={status === "loading" ? unavailableNote : error || unavailableNote}
            />
          )}
          <div className="panel-footer">
            <span>
              {summary
                ? `Menampilkan ${summary.recentLoans.length} transaksi terbaru`
                : "Data transaksi belum tersedia"}
            </span>
            <Link
              className="footer-arrow"
              href="/peminjaman"
              aria-label="Lihat semua peminjaman"
            >
              <Icon name="arrow" size={16} />
            </Link>
          </div>
        </article>

        <aside className="panel attention-panel">
          <div className="attention-heading">
            <span className="attention-icon">
              <Icon name="alert" size={19} />
            </span>
            <div>
              <p className="eyebrow">PANTAUAN</p>
              <h2>Perlu diperhatikan</h2>
            </div>
          </div>
          <div className="attention-empty">
            <span className="attention-number">{summary ? overdueCount : "—"}</span>
            {summary ? (
              overdueCount > 0 ? (
                <>
                  <p>{overdueCount} peminjaman terlambat</p>
                  <span>
                    Keterlambatan terlama {summary.overdueLoans[0].daysOverdue} hari.
                  </span>
                </>
              ) : (
                <>
                  <p>
                    {activeLoanCount > 0
                      ? "Tidak ada keterlambatan saat ini"
                      : "Belum ada peminjaman aktif"}
                  </p>
                  <span>
                    {activeLoanCount > 0
                      ? "Semua peminjaman aktif belum melewati jatuh tempo."
                      : "Ringkasan akan berubah setelah transaksi dicatat."}
                  </span>
                </>
              )
            ) : (
              <>
                <p>{status === "loading" ? "Memuat laporan keterlambatan" : "Ringkasan tidak tersedia"}</p>
                <span>{status === "loading" ? unavailableNote : error || unavailableNote}</span>
              </>
            )}
          </div>
          <div className="attention-footer">
            <span className="status-dot" aria-hidden="true" />
            <span>Ringkasan keterlambatan</span>
            <Link href="/keterlambatan" className="attention-report-link">
              Lihat laporan
            </Link>
          </div>
        </aside>
      </section>

      <footer className="page-footer">
        <span className="footer-book-icon">
          <Icon name="book" size={16} />
        </span>
        <p>Demo ini dirancang untuk penggunaan lokal pada browser dan perangkat yang sama.</p>
      </footer>
    </AppShell>
  );
}
