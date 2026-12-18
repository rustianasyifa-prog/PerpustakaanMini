import {
  getDaysOverdue,
  getLocalDateString,
  isValidCalendarDate,
} from "./dates.js";

export function createEmptyLibrary() {
  return {
    version: 1,
    books: [],
    members: [],
    loans: [],
  };
}

function assertRecord(record, label) {
  if (!record || typeof record !== "object" || Array.isArray(record)) {
    throw new Error(`${label} harus berupa objek.`);
  }
}

function assertString(value, label, { required = false } = {}) {
  if (typeof value !== "string" || (required && value.trim() === "")) {
    throw new Error(`${label} harus berupa teks${required ? " dan tidak boleh kosong" : ""}.`);
  }
}

function assertUniqueIds(records, label) {
  const ids = new Set();

  records.forEach((record, index) => {
    assertRecord(record, `${label} ke-${index + 1}`);
    assertString(record.id, `${label} ke-${index + 1} memiliki ID`, { required: true });

    if (ids.has(record.id)) {
      throw new Error(`ID ${label.toLowerCase()} "${record.id}" digunakan lebih dari satu kali.`);
    }

    ids.add(record.id);
  });
}

function assertDate(value, label) {
  if (!isValidCalendarDate(value)) {
    throw new Error(`${label} harus berupa tanggal kalender yang valid dengan format YYYY-MM-DD.`);
  }
}

export function validateLibraryData(data) {
  assertRecord(data, "Data perpustakaan");

  if (data.version !== 1) {
    throw new Error("Versi data perpustakaan tidak didukung.");
  }

  for (const collectionName of ["books", "members", "loans"]) {
    if (!Array.isArray(data[collectionName])) {
      throw new Error(`Bagian "${collectionName}" harus berupa daftar.`);
    }
  }

  assertUniqueIds(data.books, "Buku");
  assertUniqueIds(data.members, "Anggota");
  assertUniqueIds(data.loans, "Peminjaman");

  data.books.forEach((book, index) => {
    const label = `Buku ke-${index + 1}`;
    assertString(book.title, `${label}: judul`, { required: true });
    assertString(book.author, `${label}: penulis`);

    if (!Number.isInteger(book.totalCopies) || book.totalCopies < 0) {
      throw new Error(`${label}: jumlah seluruh eksemplar harus bilangan bulat tidak negatif.`);
    }
  });

  data.members.forEach((member, index) => {
    assertString(member.name, `Anggota ke-${index + 1}: nama`, { required: true });
  });

  const bookIds = new Set(data.books.map((book) => book.id));
  const memberIds = new Set(data.members.map((member) => member.id));
  const activeLoansByBook = new Map();

  data.loans.forEach((loan, index) => {
    const label = `Peminjaman ke-${index + 1}`;
    assertString(loan.bookId, `${label}: ID buku`, { required: true });
    assertString(loan.memberId, `${label}: ID anggota`, { required: true });
    assertDate(loan.loanDate, `${label}: tanggal pinjam`);
    assertDate(loan.dueDate, `${label}: tanggal jatuh tempo`);

    if (loan.dueDate < loan.loanDate) {
      throw new Error(`${label}: tanggal jatuh tempo tidak boleh lebih awal dari tanggal pinjam.`);
    }

    if (loan.returnedAt !== null) {
      assertDate(loan.returnedAt, `${label}: tanggal pengembalian`);
    }

    if (!bookIds.has(loan.bookId)) {
      throw new Error(`${label} merujuk buku yang tidak tersedia.`);
    }

    if (!memberIds.has(loan.memberId)) {
      throw new Error(`${label} merujuk anggota yang tidak tersedia.`);
    }

    if (loan.returnedAt === null) {
      activeLoansByBook.set(
        loan.bookId,
        (activeLoansByBook.get(loan.bookId) ?? 0) + 1,
      );
    }
  });

  data.books.forEach((book) => {
    const activeLoans = activeLoansByBook.get(book.id) ?? 0;

    if (activeLoans > book.totalCopies) {
      throw new Error(`Buku "${book.title}" memiliki peminjaman aktif melebihi jumlah eksemplarnya.`);
    }
  });

  return data;
}

export function getBorrowedCopies(data, bookId) {
  return data.loans.filter((loan) => loan.bookId === bookId && loan.returnedAt === null).length;
}

export function getAvailableCopies(data, bookId) {
  const book = data.books.find((item) => item.id === bookId);

  if (!book) {
    throw new Error("Buku yang diminta tidak ditemukan.");
  }

  const availableCopies = book.totalCopies - getBorrowedCopies(data, bookId);

  if (availableCopies < 0) {
    throw new Error(`Jumlah eksemplar tersedia untuk "${book.title}" tidak konsisten.`);
  }

  return availableCopies;
}

export function getLoanStatus(loan, today = getLocalDateString()) {
  if (loan.returnedAt !== null) {
    return "Dikembalikan";
  }

  return loan.dueDate < today ? "Terlambat" : "Aktif";
}

export function getOverdueLoans(data, today = getLocalDateString()) {
  if (!isValidCalendarDate(today)) {
    throw new Error("Tanggal laporan harus berupa tanggal kalender yang valid.");
  }

  return data.loans
    .filter((loan) => loan.returnedAt === null && loan.dueDate < today)
    .map((loan) => ({
      ...loan,
      daysOverdue: getDaysOverdue(loan.dueDate, today),
    }))
    .sort((firstLoan, secondLoan) => secondLoan.daysOverdue - firstLoan.daysOverdue);
}

export function validateBookInput(values, minimumCopies = 0) {
  const errors = {};

  if (!values || typeof values !== "object" || Array.isArray(values)) {
    return { title: "Data buku tidak valid." };
  }

  const title = typeof values.title === "string" ? values.title.trim() : "";
  const author = values.author ?? "";
  const rawCopies = values.totalCopies;
  const totalCopies =
    typeof rawCopies === "number"
      ? rawCopies
      : typeof rawCopies === "string" && rawCopies.trim() !== ""
        ? Number(rawCopies)
        : Number.NaN;

  if (!title) {
    errors.title = "Judul buku wajib diisi.";
  }

  if (typeof author !== "string") {
    errors.author = "Nama penulis harus berupa teks.";
  }

  if (!Number.isSafeInteger(totalCopies)) {
    errors.totalCopies = "Jumlah eksemplar harus berupa bilangan bulat.";
  } else if (totalCopies < 0) {
    errors.totalCopies = "Jumlah eksemplar tidak boleh negatif.";
  } else if (totalCopies < minimumCopies) {
    errors.totalCopies = `Jumlah seluruh eksemplar tidak boleh lebih kecil dari ${minimumCopies} eksemplar yang sedang dipinjam.`;
  }

  return errors;
}

export function normalizeBookInput(values, minimumCopies = 0) {
  const errors = validateBookInput(values, minimumCopies);
  const firstError = Object.values(errors)[0];

  if (firstError) {
    throw new Error(firstError);
  }

  return {
    title: values.title.trim(),
    author: (values.author ?? "").trim(),
    totalCopies: Number(values.totalCopies),
  };
}

function createBookId() {
  const randomUUID = globalThis.crypto?.randomUUID;

  if (typeof randomUUID !== "function") {
    throw new Error("Browser ini tidak mendukung pembuatan ID buku.");
  }

  return randomUUID.call(globalThis.crypto);
}

export function addBook(library, values) {
  const book = {
    id: createBookId(),
    ...normalizeBookInput(values),
  };

  return validateLibraryData({
    ...library,
    books: [...library.books, book],
  });
}

export function updateBook(library, bookId, values) {
  const existingBook = library.books.find((book) => book.id === bookId);

  if (!existingBook) {
    throw new Error("Buku yang akan diubah tidak ditemukan.");
  }

  const updatedBook = {
    ...existingBook,
    ...normalizeBookInput(values, getBorrowedCopies(library, bookId)),
  };

  return validateLibraryData({
    ...library,
    books: library.books.map((book) => (book.id === bookId ? updatedBook : book)),
  });
}

export function hasBookTransactions(library, bookId) {
  return library.loans.some((loan) => loan.bookId === bookId);
}

export function deleteBook(library, bookId) {
  const existingBook = library.books.find((book) => book.id === bookId);

  if (!existingBook) {
    throw new Error("Buku yang akan dihapus tidak ditemukan.");
  }

  if (hasBookTransactions(library, bookId)) {
    throw new Error(
      `Buku "${existingBook.title}" memiliki transaksi peminjaman sehingga tidak dapat dihapus.`,
    );
  }

  return validateLibraryData({
    ...library,
    books: library.books.filter((book) => book.id !== bookId),
  });
}

export function validateMemberInput(values) {
  if (!values || typeof values !== "object" || Array.isArray(values)) {
    return { name: "Data anggota tidak valid." };
  }

  if (typeof values.name !== "string") {
    return { name: "Nama anggota harus berupa teks." };
  }

  if (!values.name.trim()) {
    return { name: "Nama anggota wajib diisi." };
  }

  return {};
}

export function normalizeMemberInput(values) {
  const errors = validateMemberInput(values);
  const firstError = Object.values(errors)[0];

  if (firstError) {
    throw new Error(firstError);
  }

  return { name: values.name.trim() };
}

function createMemberId(library) {
  const randomUUID = globalThis.crypto?.randomUUID;

  if (typeof randomUUID !== "function") {
    throw new Error("Browser ini tidak mendukung pembuatan ID anggota.");
  }

  const memberId = randomUUID.call(globalThis.crypto);

  if (library.members.some((member) => member.id === memberId)) {
    throw new Error("ID anggota duplikat tidak dapat digunakan. Coba simpan kembali.");
  }

  return memberId;
}

export function addMember(library, values) {
  const normalizedMember = normalizeMemberInput(values);
  const member = {
    id: createMemberId(library),
    ...normalizedMember,
  };

  return validateLibraryData({
    ...library,
    members: [...library.members, member],
  });
}

export function updateMember(library, memberId, values) {
  const existingMember = library.members.find((member) => member.id === memberId);

  if (!existingMember) {
    throw new Error("Anggota yang akan diubah tidak ditemukan.");
  }

  const updatedMember = {
    ...existingMember,
    ...normalizeMemberInput(values),
  };

  return validateLibraryData({
    ...library,
    members: library.members.map((member) =>
      member.id === memberId ? updatedMember : member,
    ),
  });
}

export function hasMemberTransactions(library, memberId) {
  return library.loans.some((loan) => loan.memberId === memberId);
}

export function deleteMember(library, memberId) {
  const existingMember = library.members.find((member) => member.id === memberId);

  if (!existingMember) {
    throw new Error("Anggota yang akan dihapus tidak ditemukan.");
  }

  if (hasMemberTransactions(library, memberId)) {
    throw new Error(
      `Anggota "${existingMember.name}" memiliki transaksi peminjaman sehingga tidak dapat dihapus.`,
    );
  }

  return validateLibraryData({
    ...library,
    members: library.members.filter((member) => member.id !== memberId),
  });
}

export function validateLoanInput(library, values) {
  if (!values || typeof values !== "object" || Array.isArray(values)) {
    return {
      memberId: "Data peminjaman tidak valid.",
      bookId: "Data peminjaman tidak valid.",
      loanDate: "Data peminjaman tidak valid.",
      dueDate: "Data peminjaman tidak valid.",
    };
  }

  const errors = {};
  const memberExists =
    typeof values.memberId === "string" &&
    library.members.some((member) => member.id === values.memberId);
  const book =
    typeof values.bookId === "string"
      ? library.books.find((item) => item.id === values.bookId)
      : null;

  if (!memberExists) {
    errors.memberId = "Pilih anggota yang terdaftar.";
  }

  if (!book) {
    errors.bookId = "Pilih buku yang terdaftar.";
  } else if (getAvailableCopies(library, book.id) < 1) {
    errors.bookId = `Buku "${book.title}" tidak memiliki eksemplar tersedia.`;
  }

  if (!isValidCalendarDate(values.loanDate)) {
    errors.loanDate = "Tanggal peminjaman wajib diisi dengan tanggal yang valid.";
  }

  if (!isValidCalendarDate(values.dueDate)) {
    errors.dueDate = "Tanggal jatuh tempo wajib diisi dengan tanggal yang valid.";
  } else if (
    isValidCalendarDate(values.loanDate) &&
    values.dueDate < values.loanDate
  ) {
    errors.dueDate = "Tanggal jatuh tempo tidak boleh lebih awal dari tanggal peminjaman.";
  }

  return errors;
}

export function normalizeLoanInput(library, values) {
  const errors = validateLoanInput(library, values);
  const firstError = Object.values(errors)[0];

  if (firstError) {
    throw new Error(firstError);
  }

  return {
    memberId: values.memberId,
    bookId: values.bookId,
    loanDate: values.loanDate,
    dueDate: values.dueDate,
  };
}

function createLoanId(library) {
  const randomUUID = globalThis.crypto?.randomUUID;

  if (typeof randomUUID !== "function") {
    throw new Error("Browser ini tidak mendukung pembuatan ID peminjaman.");
  }

  const loanId = randomUUID.call(globalThis.crypto);

  if (library.loans.some((loan) => loan.id === loanId)) {
    throw new Error("ID peminjaman duplikat tidak dapat digunakan. Coba simpan kembali.");
  }

  return loanId;
}

export function addLoan(library, values) {
  const normalizedLoan = normalizeLoanInput(library, values);
  const loan = {
    id: createLoanId(library),
    ...normalizedLoan,
    returnedAt: null,
  };

  return validateLibraryData({
    ...library,
    loans: [...library.loans, loan],
  });
}

export function returnLoan(library, loanId, returnedAt = getLocalDateString()) {
  const existingLoan = library.loans.find((loan) => loan.id === loanId);

  if (!existingLoan) {
    throw new Error("Transaksi peminjaman yang akan dikembalikan tidak ditemukan.");
  }

  if (existingLoan.returnedAt !== null) {
    throw new Error("Transaksi peminjaman ini sudah dikembalikan.");
  }

  if (!isValidCalendarDate(returnedAt)) {
    throw new Error("Tanggal pengembalian harus berupa tanggal kalender yang valid.");
  }

  return validateLibraryData({
    ...library,
    loans: library.loans.map((loan) =>
      loan.id === loanId ? { ...loan, returnedAt } : loan,
    ),
  });
}
