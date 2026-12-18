"use client";

import ConfirmDialog from "../ui/ConfirmDialog";

export default function ReturnDialog({ loan, onConfirm, onCancel }) {
  const description = loan
    ? `Catat pengembalian buku "${loan.bookTitle}" oleh ${loan.memberName}? Tanggal pengembalian akan mengikuti tanggal lokal saat Anda mengonfirmasi.`
    : "";

  return (
    <ConfirmDialog
      open={Boolean(loan)}
      title="Konfirmasi Pengembalian"
      description={description}
      confirmLabel="Proses Pengembalian"
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  );
}
