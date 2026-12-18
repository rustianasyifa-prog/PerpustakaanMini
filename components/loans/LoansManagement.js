"use client";

import { useMemo, useRef, useState } from "react";
import {
  addLoan,
  getAvailableCopies,
  getLoanStatus,
  returnLoan,
} from "../../lib/library";
import { formatCalendarDate, getLocalDateString } from "../../lib/dates";
import { useLibrary } from "../LibraryProvider";
import AppShell from "../layout/AppShell";
import PageHeader from "../layout/PageHeader";
import Button from "../ui/Button";
import DataTable from "../ui/DataTable";
import EmptyState from "../ui/EmptyState";
import FeedbackMessage from "../ui/FeedbackMessage";
import Modal from "../ui/Modal";
import SearchInput from "../ui/SearchInput";
import StatusBadge from "../ui/StatusBadge";
import LoanForm from "./LoanForm";
import ReturnDialog from "./ReturnDialog";

export default function LoansManagement() {
  const { status, data, saveLibrary } = useLibrary();
  const [search, setSearch] = useState("");
  const [listMode, setListMode] = useState("active");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formSession, setFormSession] = useState(0);
  const [loanDate, setLoanDate] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [pendingReturn, setPendingReturn] = useState(null);
  const submitLock = useRef(false);
  const returnLock = useRef(false);

  const isReady = status === "ready" && data !== null;
  const members = isReady ? data.members : [];
  const availableBooks = useMemo(() => {
    if (!isReady) {
      return [];
    }

    return data.books
      .map((book) => ({
        ...book,
        availableCopies: getAvailableCopies(data, book.id),
      }))
      .filter((book) => book.availableCopies > 0);
  }, [data, isReady]);

  const filteredLoans = useMemo(() => {
    if (!isReady) {
      return [];
    }

    const query = search.trim().toLocaleLowerCase("id");

    const allLoans = data.loans
      .map((loan) => {
        const member = data.members.find((item) => item.id === loan.memberId);
        const book = data.books.find((item) => item.id === loan.bookId);

        return {
          ...loan,
          memberName: member.name,
          bookTitle: book.title,
          status: getLoanStatus(loan),
        };
      });
    const loansToShow =
      listMode === "active"
        ? allLoans.filter((loan) => loan.returnedAt === null)
        : allLoans;

    return loansToShow
      .filter((loan) => {
        if (!query) {
          return true;
        }

        return [
          loan.id,
          loan.memberName,
          loan.bookTitle,
          loan.loanDate,
          loan.dueDate,
          loan.returnedAt,
          loan.status,
        ]
          .join(" ")
          .toLocaleLowerCase("id")
          .includes(query);
      });
  }, [data, isReady, listMode, search]);

  function openForm() {
    submitLock.current = false;
    setFormSession((session) => session + 1);
    setLoanDate(getLocalDateString());
    setIsSaving(false);
    setFeedback(null);
    setIsFormOpen(true);
  }

  function closeForm() {
    setIsFormOpen(false);
  }

  function handleSaveLoan(values) {
    if (submitLock.current) {
      return;
    }

    submitLock.current = true;
    setIsSaving(true);

    try {
      const nextData = addLoan(data, values);
      saveLibrary(nextData);
      closeForm();
      setFeedback({
        type: "success",
        message: "Peminjaman berhasil disimpan. Stok tersedia telah diperbarui.",
      });
    } catch (error) {
      submitLock.current = false;
      setFeedback({
        type: "error",
        message: error instanceof Error ? error.message : "Peminjaman tidak dapat disimpan.",
      });
    } finally {
      setIsSaving(false);
    }
  }

  function handleReturnLoan() {
    if (!isReady || !pendingReturn || returnLock.current) {
      return;
    }

    returnLock.current = true;

    try {
      const nextData = returnLoan(data, pendingReturn.id);
      saveLibrary(nextData);
      setPendingReturn(null);
      setFeedback({
        type: "success",
        message: "Pengembalian berhasil dicatat. Jumlah eksemplar tersedia telah dihitung ulang.",
      });
    } catch (error) {
      setPendingReturn(null);
      setFeedback({
        type: "error",
        message: error instanceof Error ? error.message : "Pengembalian tidak dapat diproses.",
      });
    } finally {
      returnLock.current = false;
    }
  }

  const columns = [
    {
      key: "id",
      label: "ID Transaksi",
      render: (loan) => (
        <code className="loan-id" title={loan.id}>
          {loan.id}
        </code>
      ),
    },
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
      key: "status",
      label: "Status",
      render: (loan) => <StatusBadge status={loan.status} />,
    },
    {
      key: "returnedAt",
      label: "Tanggal pengembalian",
      render: (loan) =>
        loan.returnedAt ? formatCalendarDate(loan.returnedAt) : "—",
    },
    {
      key: "actions",
      label: "Aksi",
      render: (loan) =>
        loan.returnedAt === null ? (
          <Button
            className="loan-return-action"
            onClick={() => {
              setFeedback(null);
              setPendingReturn(loan);
            }}
            aria-label={`Proses pengembalian buku ${loan.bookTitle} untuk ${loan.memberName}`}
          >
            Proses Pengembalian
          </Button>
        ) : (
          <span className="loan-return-complete">Selesai</span>
        ),
    },
  ];

  const totalForMode = isReady
    ? listMode === "active"
      ? data.loans.filter((loan) => loan.returnedAt === null).length
      : data.loans.length
    : 0;

  return (
    <AppShell activePage="peminjaman">
      <PageHeader
        eyebrow="TRANSAKSI"
        title="Peminjaman"
        description="Catat peminjaman buku dan pantau tanggal jatuh tempo."
        action={
          <Button onClick={openForm} disabled={!isReady}>
            Tambah Peminjaman
          </Button>
        }
      />

      {feedback && (
        <div className="loans-feedback">
          <FeedbackMessage type={feedback.type}>{feedback.message}</FeedbackMessage>
        </div>
      )}

      {isReady ? (
        <>
          <div className="loans-list-controls">
            <div className="loans-filter-group" role="group" aria-label="Filter daftar peminjaman">
              <Button
                variant={listMode === "active" ? "primary" : "secondary"}
                aria-pressed={listMode === "active"}
                onClick={() => setListMode("active")}
              >
                Peminjaman Aktif
              </Button>
              <Button
                variant={listMode === "all" ? "primary" : "secondary"}
                aria-pressed={listMode === "all"}
                onClick={() => setListMode("all")}
              >
                Semua Transaksi
              </Button>
            </div>
            <div className="loans-toolbar">
              <SearchInput
                label="Cari peminjaman"
                placeholder="Cari ID, anggota, buku, tanggal, atau status"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                onClear={() => setSearch("")}
              />
              <p className="loans-result-count" aria-live="polite">
                Menampilkan {filteredLoans.length} dari {totalForMode} transaksi
                {listMode === "active" ? " aktif" : ""}
              </p>
            </div>
          </div>

          <section
            className="panel loan-table-panel"
            aria-label={listMode === "active" ? "Daftar peminjaman aktif" : "Semua transaksi peminjaman"}
          >
            <DataTable
              columns={columns}
              rows={filteredLoans}
              label={listMode === "active" ? "Daftar peminjaman aktif" : "Semua transaksi peminjaman"}
              emptyTitle={
                search.trim()
                  ? "Peminjaman tidak ditemukan"
                  : listMode === "active"
                    ? "Belum ada peminjaman aktif"
                    : "Belum ada peminjaman"
              }
              emptyDescription={
                search.trim()
                  ? "Coba kata kunci ID, nama anggota, judul buku, tanggal, atau status yang berbeda."
                  : listMode === "active"
                    ? "Semua pengembalian yang diproses akan muncul pada tab Semua Transaksi."
                    : "Transaksi yang dicatat akan muncul di daftar ini."
              }
            />
          </section>
        </>
      ) : (
        <section className="panel placeholder-panel">
          <EmptyState
            title={status === "loading" ? "Memuat data peminjaman" : "Daftar peminjaman belum tersedia"}
            description={
              status === "loading"
                ? "Data sedang dibaca dari penyimpanan browser."
                : "Periksa pesan penyimpanan sebelum melanjutkan."
            }
          />
        </section>
      )}

      <Modal
        open={isFormOpen}
        title="Tambah Peminjaman"
        onClose={closeForm}
        className="loan-form-modal"
      >
        {isReady && (
          <LoanForm
            key={formSession}
            library={data}
            members={members}
            books={availableBooks}
            loanDate={loanDate}
            isSaving={isSaving}
            onSubmit={handleSaveLoan}
            onCancel={closeForm}
          />
        )}
      </Modal>

      <ReturnDialog
        loan={pendingReturn}
        onConfirm={handleReturnLoan}
        onCancel={() => setPendingReturn(null)}
      />
    </AppShell>
  );
}
