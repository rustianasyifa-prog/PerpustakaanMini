import assert from "node:assert/strict";
import { test } from "node:test";
import {
  addMember,
  addBook,
  addLoan,
  createEmptyLibrary,
  deleteBook,
  deleteMember,
  getAvailableCopies,
  getBorrowedCopies,
  getOverdueLoans,
  getLoanStatus,
  returnLoan,
  updateMember,
  updateBook,
  validateLibraryData,
  validateLoanInput,
} from "./library.js";
import { getLocalDateString } from "./dates.js";

function createLibraryWithActiveLoan() {
  return {
    version: 1,
    books: [{ id: "book-1", title: "Judul lama", author: "Penulis lama", totalCopies: 2 }],
    members: [{ id: "member-1", name: "Anggota uji" }],
    loans: [
      {
        id: "loan-1",
        bookId: "book-1",
        memberId: "member-1",
        loanDate: "2026-12-01",
        dueDate: "2026-12-10",
        returnedAt: null,
      },
    ],
  };
}

function createLoanLibrary(totalCopies = 2) {
  return {
    version: 1,
    books: [{ id: "book-1", title: "Judul uji", author: "Penulis uji", totalCopies }],
    members: [{ id: "member-1", name: "Anggota uji" }],
    loans: [],
  };
}

function validLoanInput(overrides = {}) {
  return {
    memberId: "member-1",
    bookId: "book-1",
    loanDate: "2026-12-18",
    dueDate: "2026-12-20",
    ...overrides,
  };
}

test("menambahkan buku yang sudah dinormalisasi dan menghitung stok tersedia", () => {
  const library = addBook(createEmptyLibrary(), {
    title: "  Judul uji  ",
    author: "",
    totalCopies: "2",
  });

  assert.equal(library.books.length, 1);
  assert.equal(library.books[0].title, "Judul uji");
  assert.equal(library.books[0].author, "");
  assert.equal(library.books[0].totalCopies, 2);
  assert.ok(library.books[0].id);
  assert.equal(getAvailableCopies(library, library.books[0].id), 2);
});

test("menolak judul kosong dan jumlah eksemplar yang tidak valid", () => {
  const library = createEmptyLibrary();

  assert.throws(() => addBook(library, { title: " ", author: "", totalCopies: 0 }), /Judul buku wajib diisi/);
  assert.throws(() => addBook(library, { title: "Judul", author: "", totalCopies: "" }), /bilangan bulat/);
  assert.throws(() => addBook(library, { title: "Judul", author: "", totalCopies: -1 }), /tidak boleh negatif/);
  assert.throws(() => addBook(library, { title: "Judul", author: "", totalCopies: 1.5 }), /bilangan bulat/);
});

test("mengizinkan edit stok yang cukup tetapi menolak stok di bawah pinjaman aktif", () => {
  const library = createLibraryWithActiveLoan();
  const updatedLibrary = updateBook(library, "book-1", {
    title: "Judul baru",
    author: "Penulis baru",
    totalCopies: "1",
  });

  assert.equal(updatedLibrary.books[0].title, "Judul baru");
  assert.equal(getBorrowedCopies(updatedLibrary, "book-1"), 1);
  assert.equal(getAvailableCopies(updatedLibrary, "book-1"), 0);
  assert.throws(
    () => updateBook(library, "book-1", { title: "Judul baru", author: "", totalCopies: 0 }),
    /tidak boleh lebih kecil/,
  );
});

test("memblokir penghapusan buku terkait transaksi dan menghapus buku tanpa transaksi", () => {
  const library = createLibraryWithActiveLoan();
  const returnedLibrary = createLibraryWithActiveLoan();
  returnedLibrary.loans[0].returnedAt = "2026-12-08";
  const unrelatedBook = {
    id: "book-2",
    title: "Buku lain",
    author: "",
    totalCopies: 0,
  };
  library.books.push(unrelatedBook);

  assert.throws(() => deleteBook(library, "book-1"), /memiliki transaksi peminjaman/);
  assert.throws(() => deleteBook(returnedLibrary, "book-1"), /memiliki transaksi peminjaman/);

  const updatedLibrary = deleteBook(library, "book-2");
  assert.deepEqual(updatedLibrary.books.map((book) => book.id), ["book-1"]);
  assert.equal(updatedLibrary.loans.length, 1);
});

test("menambahkan, memperbarui, dan menghapus anggota tanpa mengubah buku", () => {
  const library = createEmptyLibrary();
  library.books.push({
    id: "book-1",
    title: "Judul tersimpan",
    author: "Penulis uji",
    totalCopies: 2,
  });

  const addedLibrary = addMember(library, { name: "  Anggota Uji  " });
  const member = addedLibrary.members[0];
  assert.equal(member.name, "Anggota Uji");
  assert.ok(member.id);

  const updatedLibrary = updateMember(addedLibrary, member.id, { name: "Nama Diperbarui" });
  assert.equal(updatedLibrary.members[0].name, "Nama Diperbarui");
  assert.equal(updatedLibrary.members[0].id, member.id);

  const deletedLibrary = deleteMember(updatedLibrary, member.id);
  assert.deepEqual(deletedLibrary.members, []);
  assert.deepEqual(deletedLibrary.books, library.books);
});

test("menolak nama anggota kosong atau bukan teks", () => {
  const library = createEmptyLibrary();

  assert.throws(() => addMember(library, { name: "  " }), /Nama anggota wajib diisi/);
  assert.throws(() => addMember(library, { name: 12 }), /harus berupa teks/);
});

test("menolak ID anggota duplikat saat menambahkan anggota", () => {
  const library = createEmptyLibrary();
  library.members.push({ id: "member-duplicate", name: "Anggota lama" });
  const originalCrypto = Object.getOwnPropertyDescriptor(globalThis, "crypto");

  try {
    Object.defineProperty(globalThis, "crypto", {
      configurable: true,
      value: { randomUUID: () => "member-duplicate" },
    });

    assert.throws(
      () => addMember(library, { name: "Anggota baru" }),
      /ID anggota duplikat/,
    );
  } finally {
    if (originalCrypto) {
      Object.defineProperty(globalThis, "crypto", originalCrypto);
    } else {
      delete globalThis.crypto;
    }
  }
});

test("memblokir penghapusan anggota dengan transaksi aktif atau selesai", () => {
  const activeLoanLibrary = createLibraryWithActiveLoan();
  const returnedLoanLibrary = createLibraryWithActiveLoan();
  returnedLoanLibrary.loans[0].returnedAt = "2026-12-08";

  assert.throws(
    () => deleteMember(activeLoanLibrary, "member-1"),
    /memiliki transaksi peminjaman/,
  );
  assert.throws(
    () => deleteMember(returnedLoanLibrary, "member-1"),
    /memiliki transaksi peminjaman/,
  );

  const unrelatedMember = {
    id: "member-2",
    name: "Anggota tanpa transaksi",
  };
  activeLoanLibrary.members.push(unrelatedMember);
  const updatedLibrary = deleteMember(activeLoanLibrary, unrelatedMember.id);

  assert.deepEqual(updatedLibrary.members.map((member) => member.id), ["member-1"]);
  assert.equal(updatedLibrary.loans.length, 1);
});

test("membuat satu peminjaman aktif dan mengurangi stok melalui transaksi", () => {
  const library = createLoanLibrary(2);
  const updatedLibrary = addLoan(library, validLoanInput());
  const loan = updatedLibrary.loans[0];

  assert.equal(updatedLibrary.loans.length, 1);
  assert.equal(loan.memberId, "member-1");
  assert.equal(loan.bookId, "book-1");
  assert.equal(loan.returnedAt, null);
  assert.equal("quantity" in loan, false);
  assert.equal(getBorrowedCopies(updatedLibrary, "book-1"), 1);
  assert.equal(getAvailableCopies(updatedLibrary, "book-1"), 1);
  assert.equal(getLoanStatus(loan, "2026-12-18"), "Aktif");
  assert.equal(getAvailableCopies(library, "book-1"), 2);
});

test("menolak peminjaman tanpa relasi valid atau saat stok habis", () => {
  const library = createLoanLibrary(1);
  const missingSelections = validateLoanInput(
    library,
    validLoanInput({ memberId: "", bookId: "" }),
  );
  assert.match(missingSelections.memberId, /Pilih anggota/);
  assert.match(missingSelections.bookId, /Pilih buku/);

  assert.throws(
    () => addLoan(library, validLoanInput({ memberId: "member-tidak-ada" })),
    /Pilih anggota/,
  );
  assert.throws(
    () => addLoan(library, validLoanInput({ bookId: "book-tidak-ada" })),
    /Pilih buku/,
  );

  const fullyBorrowedLibrary = addLoan(library, validLoanInput());
  assert.equal(getAvailableCopies(fullyBorrowedLibrary, "book-1"), 0);
  assert.throws(
    () => addLoan(fullyBorrowedLibrary, validLoanInput()),
    /tidak memiliki eksemplar tersedia/,
  );
});

test("memvalidasi tanggal dan menolak jatuh tempo sebelum tanggal pinjam", () => {
  const library = createLoanLibrary();

  assert.throws(
    () => addLoan(library, validLoanInput({ loanDate: "2026-02-30" })),
    /Tanggal peminjaman wajib diisi dengan tanggal yang valid/,
  );
  assert.throws(
    () => addLoan(library, validLoanInput({ dueDate: "" })),
    /Tanggal jatuh tempo wajib diisi dengan tanggal yang valid/,
  );
  assert.throws(
    () => addLoan(library, validLoanInput({ dueDate: "2026-12-17" })),
    /tidak boleh lebih awal/,
  );
  assert.throws(
    () =>
      validateLibraryData({
        ...library,
        loans: [
          {
            id: "loan-invalid",
            memberId: "member-1",
            bookId: "book-1",
            loanDate: "2026-12-18",
            dueDate: "2026-12-17",
            returnedAt: null,
          },
        ],
      }),
    /jatuh tempo tidak boleh lebih awal/,
  );
});

test("menolak ID transaksi duplikat", () => {
  const library = addLoan(createLoanLibrary(), validLoanInput());
  const originalCrypto = Object.getOwnPropertyDescriptor(globalThis, "crypto");

  try {
    Object.defineProperty(globalThis, "crypto", {
      configurable: true,
      value: { randomUUID: () => library.loans[0].id },
    });

    assert.throws(
      () => addLoan(library, validLoanInput()),
      /ID peminjaman duplikat/,
    );
  } finally {
    if (originalCrypto) {
      Object.defineProperty(globalThis, "crypto", originalCrypto);
    } else {
      delete globalThis.crypto;
    }
  }
});

test("mengembalikan peminjaman aktif dan menghitung ulang eksemplar tersedia", () => {
  const library = createLibraryWithActiveLoan();
  library.loans.push({
    id: "loan-2",
    bookId: "book-1",
    memberId: "member-1",
    loanDate: "2026-12-02",
    dueDate: "2026-12-11",
    returnedAt: null,
  });

  const updatedLibrary = returnLoan(library, "loan-1", "2026-12-08");

  assert.equal(updatedLibrary.loans.length, 2);
  assert.equal(updatedLibrary.loans[0].returnedAt, "2026-12-08");
  assert.equal(updatedLibrary.loans[1].returnedAt, null);
  assert.deepEqual(updatedLibrary.loans[1], library.loans[1]);
  assert.equal(getLoanStatus(updatedLibrary.loans[0]), "Dikembalikan");
  assert.equal(getBorrowedCopies(updatedLibrary, "book-1"), 1);
  assert.equal(getAvailableCopies(updatedLibrary, "book-1"), 1);
  assert.equal(library.loans[0].returnedAt, null);
});

test("tanggal pengembalian otomatis memakai tanggal lokal dan menolak pengembalian tidak valid", () => {
  const library = createLibraryWithActiveLoan();
  const updatedLibrary = returnLoan(library, "loan-1");

  assert.equal(updatedLibrary.loans[0].returnedAt, getLocalDateString());
  assert.throws(
    () => returnLoan(library, "loan-tidak-ada", "2026-12-08"),
    /tidak ditemukan/,
  );
  assert.throws(
    () => returnLoan(library, "loan-1", "2026-02-30"),
    /Tanggal pengembalian harus berupa tanggal kalender yang valid/,
  );
  assert.throws(
    () => returnLoan(updatedLibrary, "loan-1", "2026-12-09"),
    /sudah dikembalikan/,
  );
});

test("laporan hanya mencakup pinjaman aktif yang melewati jatuh tempo dan mengurutkannya", () => {
  const library = createLoanLibrary(5);
  library.loans = [
    {
      id: "due-today",
      ...validLoanInput({ loanDate: "2026-12-01", dueDate: "2026-12-18" }),
      returnedAt: null,
    },
    {
      id: "one-day-late",
      ...validLoanInput({ loanDate: "2026-12-01", dueDate: "2026-12-17" }),
      returnedAt: null,
    },
    {
      id: "three-days-late",
      ...validLoanInput({ loanDate: "2026-12-01", dueDate: "2026-12-15" }),
      returnedAt: null,
    },
    {
      id: "returned-late",
      ...validLoanInput({ loanDate: "2026-12-01", dueDate: "2026-12-10" }),
      returnedAt: "2026-12-17",
    },
    {
      id: "not-yet-due",
      ...validLoanInput({ loanDate: "2026-12-01", dueDate: "2026-12-19" }),
      returnedAt: null,
    },
  ];
  const originalLoans = library.loans.map((loan) => ({ ...loan }));

  const overdueLoans = getOverdueLoans(library, "2026-12-18");

  assert.deepEqual(
    overdueLoans.map(({ id, daysOverdue }) => ({ id, daysOverdue })),
    [
      { id: "three-days-late", daysOverdue: 3 },
      { id: "one-day-late", daysOverdue: 1 },
    ],
  );
  assert.deepEqual(library.loans, originalLoans);

  const returnedLibrary = returnLoan(library, "one-day-late", "2026-12-18");
  assert.deepEqual(
    getOverdueLoans(returnedLibrary, "2026-12-18").map((loan) => loan.id),
    ["three-days-late"],
  );
  assert.equal(library.loans.find((loan) => loan.id === "one-day-late").returnedAt, null);
});

