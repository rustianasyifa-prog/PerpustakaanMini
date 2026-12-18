"use client";

import { useState } from "react";
import { normalizeLoanInput, validateLoanInput } from "../../lib/library";
import Button from "../ui/Button";
import Input from "../ui/Input";
import Select from "../ui/Select";

export default function LoanForm({
  library,
  members,
  books,
  loanDate,
  isSaving = false,
  onSubmit,
  onCancel,
}) {
  const [memberId, setMemberId] = useState("");
  const [bookId, setBookId] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const values = { memberId, bookId, loanDate, dueDate };
  const errors = validateLoanInput(library, values);
  const showError = (field) =>
    submitted || touched[field] ? errors[field] : undefined;
  const selectedBook = books.find((book) => book.id === bookId);
  const memberHint =
    members.length > 0
      ? "Pilih anggota dari daftar yang sudah terdaftar."
      : "Belum ada anggota. Tambahkan anggota melalui menu Anggota terlebih dahulu.";
  const bookHint =
    books.length === 0
      ? "Tidak ada buku dengan stok tersedia. Periksa koleksi pada menu Buku."
      : selectedBook
        ? `Tersedia ${selectedBook.availableCopies} eksemplar. Satu transaksi meminjam satu eksemplar.`
        : "Pilih buku dari daftar yang masih memiliki stok.";

  function markTouched(event) {
    setTouched((currentTouched) => ({
        ...currentTouched,
        [event.target.name]: true,
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    setSubmitted(true);

    if (Object.keys(errors).length > 0) {
      return;
    }

    onSubmit(normalizeLoanInput(library, values));
  }

  return (
    <form className="loan-form" noValidate onSubmit={handleSubmit}>
      <Select
        name="memberId"
        label="Anggota"
        value={memberId}
        onChange={(event) => setMemberId(event.target.value)}
        onBlur={markTouched}
        error={showError("memberId")}
        hint={memberHint}
        disabled={members.length === 0 || isSaving}
        required
      >
        <option value="">Pilih anggota</option>
        {members.map((member) => (
          <option key={member.id} value={member.id}>
            {member.name}
          </option>
        ))}
      </Select>
      <Select
        name="bookId"
        label="Buku"
        value={bookId}
        onChange={(event) => setBookId(event.target.value)}
        onBlur={markTouched}
        error={showError("bookId")}
        hint={bookHint}
        disabled={books.length === 0 || isSaving}
        required
      >
        <option value="">Pilih buku</option>
        {books.map((book) => (
          <option key={book.id} value={book.id}>
            {book.title} — {book.availableCopies} tersedia
          </option>
        ))}
      </Select>
      <Input
        name="loanDate"
        label="Tanggal peminjaman"
        type="date"
        value={loanDate}
        hint="Tanggal lokal hari ini diisi otomatis dan tidak dapat diubah."
        readOnly
        required
      />
      <Input
        name="dueDate"
        label="Tanggal jatuh tempo"
        type="date"
        value={dueDate}
        onChange={(event) => setDueDate(event.target.value)}
        onBlur={markTouched}
        error={showError("dueDate")}
        hint="Pilih tanggal yang sama atau setelah tanggal peminjaman."
        required
      />
      <div className="loan-form__actions">
        <Button variant="secondary" onClick={onCancel} disabled={isSaving}>
          Batal
        </Button>
        <Button type="submit" disabled={isSaving}>
          {isSaving ? "Menyimpan…" : "Simpan peminjaman"}
        </Button>
      </div>
    </form>
  );
}
