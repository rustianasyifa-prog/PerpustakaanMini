"use client";

import { useState } from "react";
import { normalizeBookInput, validateBookInput } from "../../lib/library";
import Button from "../ui/Button";
import Input from "../ui/Input";

function getInitialValues(book) {
  return {
    title: book?.title ?? "",
    author: book?.author ?? "",
    totalCopies: book ? String(book.totalCopies) : "",
  };
}

export default function BookForm({
  initialBook,
  minimumCopies = 0,
  isSaving = false,
  onSubmit,
  onCancel,
}) {
  const [values, setValues] = useState(() => getInitialValues(initialBook));
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const errors = validateBookInput(values, minimumCopies);
  const showError = (field) => (submitted || touched[field] ? errors[field] : undefined);

  function updateField(event) {
    const { name, value } = event.target;
    setValues((currentValues) => ({ ...currentValues, [name]: value }));
  }

  function markTouched(event) {
    setTouched((currentTouched) => ({ ...currentTouched, [event.target.name]: true }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    setSubmitted(true);

    if (Object.keys(errors).length > 0) {
      return;
    }

    onSubmit(normalizeBookInput(values, minimumCopies));
  }

  return (
    <form className="book-form" noValidate onSubmit={handleSubmit}>
      <Input
        name="title"
        label="Judul buku"
        value={values.title}
        onChange={updateField}
        onBlur={markTouched}
        error={showError("title")}
        autoComplete="off"
        required
      />
      <Input
        name="author"
        label="Penulis (opsional)"
        hint="Boleh dikosongkan."
        value={values.author}
        onChange={updateField}
        onBlur={markTouched}
        error={showError("author")}
        autoComplete="off"
      />
      <Input
        name="totalCopies"
        label="Jumlah seluruh eksemplar"
        type="number"
        min={minimumCopies}
        step="1"
        value={values.totalCopies}
        onChange={updateField}
        onBlur={markTouched}
        error={showError("totalCopies")}
        hint={
          minimumCopies > 0
            ? `Minimal ${minimumCopies} eksemplar sedang dipinjam.`
            : "Masukkan bilangan bulat nol atau lebih."
        }
        required
      />
      <div className="book-form__actions">
        <Button variant="secondary" onClick={onCancel} disabled={isSaving}>
          Batal
        </Button>
        <Button type="submit" disabled={isSaving}>
          {isSaving ? "Menyimpan…" : initialBook ? "Simpan perubahan" : "Simpan buku"}
        </Button>
      </div>
    </form>
  );
}
