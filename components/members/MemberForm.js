"use client";

import { useState } from "react";
import { normalizeMemberInput, validateMemberInput } from "../../lib/library";
import Button from "../ui/Button";
import Input from "../ui/Input";

export default function MemberForm({
  initialMember,
  isSaving = false,
  onSubmit,
  onCancel,
}) {
  const [name, setName] = useState(initialMember?.name ?? "");
  const [touched, setTouched] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const errors = validateMemberInput({ name });
  const nameError = submitted || touched ? errors.name : undefined;

  function handleSubmit(event) {
    event.preventDefault();
    setSubmitted(true);

    if (Object.keys(errors).length > 0) {
      return;
    }

    onSubmit(normalizeMemberInput({ name }));
  }

  return (
    <form className="member-form" noValidate onSubmit={handleSubmit}>
      <Input
        name="name"
        label="Nama anggota"
        value={name}
        onChange={(event) => setName(event.target.value)}
        onBlur={() => setTouched(true)}
        error={nameError}
        autoComplete="name"
        required
      />
      <div className="member-form__actions">
        <Button variant="secondary" onClick={onCancel} disabled={isSaving}>
          Batal
        </Button>
        <Button type="submit" disabled={isSaving}>
          {isSaving ? "Menyimpan…" : initialMember ? "Simpan perubahan" : "Simpan anggota"}
        </Button>
      </div>
    </form>
  );
}
