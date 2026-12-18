"use client";

import { useMemo, useState } from "react";
import {
  addMember,
  deleteMember,
  hasMemberTransactions,
  updateMember,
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
import MemberForm from "./MemberForm";

export default function MembersManagement() {
  const { status, data, saveLibrary } = useLibrary();
  const [search, setSearch] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState("add");
  const [editingMemberId, setEditingMemberId] = useState(null);
  const [formSession, setFormSession] = useState(0);
  const [memberToDelete, setMemberToDelete] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const editingMember = data?.members.find((member) => member.id === editingMemberId) ?? null;
  const isReady = status === "ready" && data !== null;
  const filteredMembers = useMemo(() => {
    if (!isReady) {
      return [];
    }

    const query = search.trim().toLocaleLowerCase("id");

    return data.members.filter((member) =>
      member.name.toLocaleLowerCase("id").includes(query),
    );
  }, [data, isReady, search]);

  function openAddForm() {
    setFormMode("add");
    setEditingMemberId(null);
    setFormSession((session) => session + 1);
    setFeedback(null);
    setIsFormOpen(true);
  }

  function openEditForm(member) {
    setFormMode("edit");
    setEditingMemberId(member.id);
    setFormSession((session) => session + 1);
    setFeedback(null);
    setIsFormOpen(true);
  }

  function closeForm() {
    setIsFormOpen(false);
    setEditingMemberId(null);
  }

  function handleSaveMember(values) {
    try {
      if (formMode === "edit" && !editingMember) {
        throw new Error("Anggota yang akan diubah tidak ditemukan. Tutup formulir dan muat ulang daftar.");
      }

      const nextData = formMode === "edit"
        ? updateMember(data, editingMember.id, values)
        : addMember(data, values);

      saveLibrary(nextData);
      closeForm();
      setFeedback({
        type: "success",
        message:
          formMode === "edit"
            ? "Perubahan anggota berhasil disimpan."
            : "Anggota berhasil ditambahkan.",
      });
    } catch (error) {
      setFeedback({
        type: "error",
        message: error instanceof Error ? error.message : "Anggota tidak dapat disimpan.",
      });
    }
  }

  function requestDelete(member) {
    if (hasMemberTransactions(data, member.id)) {
      setFeedback({
        type: "error",
        message: `Anggota "${member.name}" memiliki transaksi peminjaman sehingga tidak dapat dihapus.`,
      });
      return;
    }

    setFeedback(null);
    setMemberToDelete(member);
  }

  function confirmDelete() {
    if (!memberToDelete) {
      return;
    }

    try {
      saveLibrary(deleteMember(data, memberToDelete.id));
      setMemberToDelete(null);
      setFeedback({
        type: "success",
        message: `Anggota "${memberToDelete.name}" berhasil dihapus.`,
      });
    } catch (error) {
      setFeedback({
        type: "error",
        message: error instanceof Error ? error.message : "Anggota tidak dapat dihapus.",
      });
    }
  }

  const columns = [
    { key: "name", label: "Nama" },
    {
      key: "actions",
      label: "Aksi",
      render: (member) => (
        <div className="member-row-actions">
          <Button variant="secondary" onClick={() => openEditForm(member)}>
            Edit
          </Button>
          <Button
            variant="ghost"
            className="member-row-actions__delete"
            onClick={() => requestDelete(member)}
          >
            Hapus
          </Button>
        </div>
      ),
    },
  ];

  return (
    <AppShell activePage="anggota">
      <PageHeader
        eyebrow="DATA PERPUSTAKAAN"
        title="Anggota"
        description="Kelola daftar anggota perpustakaan."
        action={
          <Button onClick={openAddForm} disabled={!isReady}>
            Tambah Anggota
          </Button>
        }
      />

      {feedback && (
        <div className="members-feedback">
          <FeedbackMessage type={feedback.type}>{feedback.message}</FeedbackMessage>
        </div>
      )}

      {isReady ? (
        <>
          <div className="members-toolbar">
            <SearchInput
              label="Cari anggota"
              placeholder="Cari nama anggota"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onClear={() => setSearch("")}
            />
            <p className="members-result-count" aria-live="polite">
              Menampilkan {filteredMembers.length} dari {data.members.length} anggota
            </p>
          </div>

          <section className="panel member-table-panel" aria-label="Daftar anggota">
            <DataTable
              columns={columns}
              rows={filteredMembers}
              label="Daftar anggota"
              emptyTitle={search.trim() ? "Anggota tidak ditemukan" : "Belum ada anggota"}
              emptyDescription={
                search.trim()
                  ? "Coba kata kunci nama yang berbeda."
                  : "Tambahkan anggota untuk mulai mengelola daftar perpustakaan."
              }
            />
          </section>
        </>
      ) : (
        <section className="panel placeholder-panel">
          <EmptyState
            title={status === "loading" ? "Memuat data anggota" : "Daftar anggota belum tersedia"}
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
        title={formMode === "edit" ? "Edit Anggota" : "Tambah Anggota"}
        onClose={closeForm}
        className="member-form-modal"
      >
        <MemberForm
          key={formSession}
          initialMember={formMode === "edit" ? editingMember : null}
          onSubmit={handleSaveMember}
          onCancel={closeForm}
        />
      </Modal>

      <ConfirmDialog
        open={memberToDelete !== null}
        title="Hapus anggota?"
        description={
          memberToDelete
            ? `Anggota "${memberToDelete.name}" akan dihapus dari daftar. Tindakan ini tidak dapat dibatalkan.`
            : ""
        }
        confirmLabel="Hapus anggota"
        onConfirm={confirmDelete}
        onCancel={() => setMemberToDelete(null)}
      />
    </AppShell>
  );
}
