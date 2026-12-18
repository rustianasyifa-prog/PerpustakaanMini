"use client";

import { useMemo, useState } from "react";
import {
  addBook,
  deleteBook,
  getAvailableCopies,
  getBorrowedCopies,
  hasBookTransactions,
  updateBook,
} from "../../lib/library";
import { useLibrary } from "../LibraryProvider";
import AppShell from "../layout/AppShell";
import PageHeader from "../layout/PageHeader";
import Button from "../ui/Button";
import ConfirmDialog from "../ui/ConfirmDialog";
import DataTable from "../ui/DataTable";
import EmptyState from "../ui/EmptyState";
import FeedbackMessage from "../ui/FeedbackMessage";
import Modal from "../ui/Modal";
import SearchInput from "../ui/SearchInput";
import BookForm from "./BookForm";

export default function BooksManagement() {
  const { status, data, saveLibrary } = useLibrary();
  const [search, setSearch] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState("add");
  const [editingBookId, setEditingBookId] = useState(null);
  const [formSession, setFormSession] = useState(0);
  const [bookToDelete, setBookToDelete] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const editingBook = data?.books.find((book) => book.id === editingBookId) ?? null;
  const isReady = status === "ready" && data !== null;
  const filteredBooks = useMemo(() => {
    if (!isReady) {
      return [];
    }

    const query = search.trim().toLocaleLowerCase("id");

    return data.books
      .filter((book) => {
        if (!query) {
          return true;
        }

        return `${book.title} ${book.author}`.toLocaleLowerCase("id").includes(query);
      })
      .map((book) => ({
        ...book,
        borrowedCopies: getBorrowedCopies(data, book.id),
        availableCopies: getAvailableCopies(data, book.id),
      }));
  }, [data, isReady, search]);

  function openAddForm() {
    setFormMode("add");
    setEditingBookId(null);
    setFormSession((session) => session + 1);
    setFeedback(null);
    setIsFormOpen(true);
  }

  function openEditForm(book) {
    setFormMode("edit");
    setEditingBookId(book.id);
    setFormSession((session) => session + 1);
    setFeedback(null);
    setIsFormOpen(true);
  }

  function closeForm() {
    setIsFormOpen(false);
    setEditingBookId(null);
  }

  function handleSaveBook(values) {
    try {
      if (formMode === "edit" && !editingBook) {
        throw new Error("Buku yang akan diubah tidak ditemukan. Tutup formulir dan muat ulang daftar.");
      }

      const nextData = formMode === "edit"
        ? updateBook(data, editingBook.id, values)
        : addBook(data, values);

      saveLibrary(nextData);
      closeForm();
      setFeedback({
        type: "success",
        message: formMode === "edit" ? "Perubahan buku berhasil disimpan." : "Buku berhasil ditambahkan.",
      });
    } catch (error) {
      setFeedback({
        type: "error",
        message: error instanceof Error ? error.message : "Buku tidak dapat disimpan.",
      });
    }
  }

  function requestDelete(book) {
    if (hasBookTransactions(data, book.id)) {
      setFeedback({
        type: "error",
        message: `Buku "${book.title}" memiliki transaksi peminjaman sehingga tidak dapat dihapus.`,
      });
      return;
    }

    setFeedback(null);
    setBookToDelete(book);
  }

  function confirmDelete() {
    if (!bookToDelete) {
      return;
    }

    try {
      saveLibrary(deleteBook(data, bookToDelete.id));
      setBookToDelete(null);
      setFeedback({
        type: "success",
        message: `Buku "${bookToDelete.title}" berhasil dihapus.`,
      });
    } catch (error) {
      setFeedback({
        type: "error",
        message: error instanceof Error ? error.message : "Buku tidak dapat dihapus.",
      });
    }
  }

  const columns = [
    { key: "title", label: "Judul" },
    {
      key: "author",
      label: "Penulis",
      render: (book) => book.author || "—",
    },
    { key: "totalCopies", label: "Jumlah seluruh eksemplar" },
    { key: "borrowedCopies", label: "Sedang dipinjam" },
    { key: "availableCopies", label: "Tersedia" },
    {
      key: "actions",
      label: "Aksi",
      render: (book) => (
        <div className="book-row-actions">
          <Button variant="secondary" onClick={() => openEditForm(book)}>
            Edit
          </Button>
          <Button
            variant="ghost"
            className="book-row-actions__delete"
            onClick={() => requestDelete(book)}
          >
            Hapus
          </Button>
        </div>
      ),
    },
  ];

  return (
    <AppShell activePage="buku">
      <PageHeader
        eyebrow="KOLEKSI"
        title="Buku"
        description="Kelola daftar judul dan jumlah eksemplar perpustakaan."
        action={
          <Button onClick={openAddForm} disabled={!isReady}>
            Tambah Buku
          </Button>
        }
      />

      {feedback && (
        <div className="books-feedback">
          <FeedbackMessage type={feedback.type}>{feedback.message}</FeedbackMessage>
        </div>
      )}

      {isReady ? (
        <>
          <div className="books-toolbar">
            <SearchInput
              label="Cari buku"
              placeholder="Cari judul atau penulis"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onClear={() => setSearch("")}
            />
            <p className="books-result-count" aria-live="polite">
              Menampilkan {filteredBooks.length} dari {data.books.length} buku
            </p>
          </div>

          <section className="panel book-table-panel" aria-label="Daftar buku">
            <DataTable
              columns={columns}
              rows={filteredBooks}
              label="Daftar buku"
              emptyTitle={search.trim() ? "Buku tidak ditemukan" : "Belum ada buku"}
              emptyDescription={
                search.trim()
                  ? "Coba kata kunci judul atau penulis yang berbeda."
                  : "Tambahkan buku untuk mulai mengelola koleksi perpustakaan."
              }
            />
          </section>
        </>
      ) : (
        <section className="panel placeholder-panel">
          <EmptyState
            title={status === "loading" ? "Memuat data buku" : "Daftar buku belum tersedia"}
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
        title={formMode === "edit" ? "Edit Buku" : "Tambah Buku"}
        onClose={closeForm}
        className="book-form-modal"
      >
        <BookForm
          key={formSession}
          initialBook={formMode === "edit" ? editingBook : null}
          minimumCopies={editingBook ? getBorrowedCopies(data, editingBook.id) : 0}
          onSubmit={handleSaveBook}
          onCancel={closeForm}
        />
      </Modal>

      <ConfirmDialog
        open={bookToDelete !== null}
        title="Hapus buku?"
        description={
          bookToDelete
            ? `Buku "${bookToDelete.title}" akan dihapus dari daftar. Tindakan ini tidak dapat dibatalkan.`
            : ""
        }
        confirmLabel="Hapus buku"
        onConfirm={confirmDelete}
        onCancel={() => setBookToDelete(null)}
      />
    </AppShell>
  );
}
