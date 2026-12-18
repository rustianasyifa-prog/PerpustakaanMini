"use client";

import { useMemo, useState } from "react";
import { formatCalendarDate, getLocalDateString } from "../../lib/dates";
import { getOverdueLoans } from "../../lib/library";
import { useLibrary } from "../LibraryProvider";
import AppShell from "../layout/AppShell";
import PageHeader from "../layout/PageHeader";
import DataTable from "../ui/DataTable";
import EmptyState from "../ui/EmptyState";
import SearchInput from "../ui/SearchInput";
import StatCard from "../ui/StatCard";
import StatusBadge from "../ui/StatusBadge";

export default function OverdueReport() {
  const { status, data, error } = useLibrary();
  const [search, setSearch] = useState("");
  const isReady = status === "ready" && data !== null;

  const overdueLoans = useMemo(() => {
    if (!isReady) {
      return [];
    }

    const today = getLocalDateString();

    return getOverdueLoans(data, today).map((loan) => {
      const member = data.members.find((item) => item.id === loan.memberId);
      const book = data.books.find((item) => item.id === loan.bookId);

      return {
        ...loan,
        memberName: member.name,
        bookTitle: book.title,
      };
    });
  }, [data, isReady]);

  const filteredLoans = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("id");

    if (!query) {
      return overdueLoans;
    }

    return overdueLoans.filter((loan) =>
      [
        loan.id,
        loan.memberName,
        loan.bookTitle,
        loan.loanDate,
        loan.dueDate,
        loan.daysOverdue,
      ]
        .join(" ")
        .toLocaleLowerCase("id")
        .includes(query),
    );
  }, [overdueLoans, search]);

  const columns = [
    { key: "memberName", label: "Anggota" },
    { key: "bookTitle", label: "Judul buku" },
    {
      key: "loanDate",
      label: "Tanggal peminjaman",
      render: (loan) => formatCalendarDate(loan.loanDate),
    },
    {
      key: "dueDate",
      label: "Tanggal jatuh tempo",
      render: (loan) => formatCalendarDate(loan.dueDate),
    },
    {
      key: "daysOverdue",
      label: "Hari terlambat",
      render: (loan) => <span className="overdue-days">{loan.daysOverdue} hari</span>,
    },
    {
      key: "status",
      label: "Status",
      render: () => <StatusBadge status="Terlambat" />,
    },
  ];

  return (
    <AppShell activePage="keterlambatan">
      <PageHeader
        eyebrow="LAPORAN"
        title="Keterlambatan"
        description="Daftar peminjaman yang belum dikembalikan dan sudah melewati tanggal jatuh tempo."
      />

      {isReady ? (
        <>
          <section className="stats-grid overdue-summary" aria-label="Ringkasan keterlambatan">
            <StatCard
              icon="alert"
              label="Transaksi terlambat"
              value={overdueLoans.length}
              note="Peminjaman aktif melewati jatuh tempo"
            />
          </section>

          <div className="overdue-toolbar">
            <SearchInput
              label="Cari keterlambatan"
              placeholder="Cari nama anggota, judul buku, ID, atau tanggal"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onClear={() => setSearch("")}
            />
            <p className="overdue-result-count" aria-live="polite">
              Menampilkan {filteredLoans.length} dari {overdueLoans.length} transaksi terlambat
            </p>
          </div>

          <section className="panel overdue-table-panel" aria-label="Daftar keterlambatan">
            <DataTable
              columns={columns}
              rows={filteredLoans}
              label="Daftar transaksi keterlambatan"
              emptyTitle={
                search.trim()
                  ? "Keterlambatan tidak ditemukan"
                  : "Tidak ada keterlambatan saat ini"
              }
              emptyDescription={
                search.trim()
                  ? "Periksa ejaan nama anggota, judul buku, ID, atau tanggal."
                  : "Peminjaman aktif yang melewati tanggal jatuh tempo akan muncul di sini."
              }
            />
          </section>
        </>
      ) : (
        <section className="panel placeholder-panel">
          <EmptyState
            title={status === "loading" ? "Memuat laporan keterlambatan" : "Laporan tidak dapat dimuat"}
            description={
              status === "loading"
                ? "Data sedang dibaca dari penyimpanan browser."
                : error || "Periksa pesan penyimpanan sebelum melanjutkan."
            }
          />
        </section>
      )}
    </AppShell>
  );
}
