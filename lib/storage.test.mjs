import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { getAvailableCopies, validateLibraryData } from "./library.js";
import {
  formatCalendarDate,
  getCalendarDaysBetween,
  getDaysOverdue,
} from "./dates.js";
import { LIBRARY_STORAGE_KEY, readLibraryStorage, writeLibraryStorage } from "./storage.js";

const originalWindow = globalThis.window;

function createMemoryStorage(initialData = {}) {
  const values = new Map(Object.entries(initialData));

  return {
    getItem(key) {
      return values.has(key) ? values.get(key) : null;
    },
    setItem(key, value) {
      values.set(key, String(value));
    },
    getRawValue(key) {
      return values.get(key);
    },
  };
}

function setBrowserStorage(storage) {
  globalThis.window = { localStorage: storage };
}

function createSampleLibrary() {
  return {
    version: 1,
    books: [{ id: "book-1", title: "Judul uji", author: "Penulis uji", totalCopies: 2 }],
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

afterEach(() => {
  if (originalWindow === undefined) {
    delete globalThis.window;
  } else {
    globalThis.window = originalWindow;
  }
});

test("membaca kondisi awal kosong tanpa menulis ke localStorage", () => {
  const storage = createMemoryStorage();
  setBrowserStorage(storage);

  assert.deepEqual(readLibraryStorage(), {
    version: 1,
    books: [],
    members: [],
    loans: [],
  });
  assert.equal(storage.getRawValue(LIBRARY_STORAGE_KEY), undefined);
});

test("menulis dan membaca kembali satu kumpulan data tervalidasi", () => {
  const storage = createMemoryStorage();
  setBrowserStorage(storage);
  const library = createSampleLibrary();

  writeLibraryStorage(library);

  assert.deepEqual(readLibraryStorage(), library);
  assert.equal(getAvailableCopies(library, "book-1"), 1);
});

test("menolak JSON rusak tanpa mengganti nilai lama", () => {
  const originalValue = "{rusak";
  const storage = createMemoryStorage({ [LIBRARY_STORAGE_KEY]: originalValue });
  setBrowserStorage(storage);

  assert.throws(readLibraryStorage, /bukan JSON yang valid/);
  assert.equal(storage.getRawValue(LIBRARY_STORAGE_KEY), originalValue);
});

test("menolak data dengan relasi anggota yang tidak tersedia", () => {
  const library = createSampleLibrary();
  library.loans[0].memberId = "member-tidak-ada";

  assert.throws(() => validateLibraryData(library), /merujuk anggota yang tidak tersedia/);
});

test("menolak kegagalan penulisan localStorage dengan pesan jelas", () => {
  setBrowserStorage({
    getItem() {
      return null;
    },
    setItem() {
      throw new Error("Quota exceeded");
    },
  });

  assert.throws(
    () => writeLibraryStorage(createSampleLibrary()),
    (error) => {
      assert.match(error.message, /Periksa ruang penyimpanan/);
      assert.doesNotMatch(error.message, /Quota exceeded/);
      return true;
    },
  );
});

test("menjelaskan kegagalan membaca localStorage tanpa menampilkan error teknis", () => {
  setBrowserStorage({
    getItem() {
      throw new Error("SecurityError");
    },
    setItem() {
      throw new Error("Penyimpanan tidak boleh ditulis setelah gagal dibaca.");
    },
  });

  assert.throws(
    readLibraryStorage,
    (error) => {
      assert.match(error.message, /Pastikan penyimpanan lokal diizinkan/);
      assert.doesNotMatch(error.message, /SecurityError/);
      return true;
    },
  );
});

test("menghitung selisih dan keterlambatan dalam hari kalender", () => {
  assert.equal(getCalendarDaysBetween("2026-12-10", "2026-12-18"), 8);
  assert.equal(getDaysOverdue("2026-12-18", "2026-12-18"), 0);
  assert.equal(getDaysOverdue("2026-12-17", "2026-12-18"), 1);
  assert.equal(getDaysOverdue("2026-12-15", "2026-12-18"), 3);
});

test("memformat tanggal kalender dalam Bahasa Indonesia tanpa pergeseran zona waktu", () => {
  assert.equal(formatCalendarDate("2026-12-18"), "18 Des 2026");
  assert.equal(formatCalendarDate("2026-01-01"), "1 Jan 2026");
  assert.throws(() => formatCalendarDate("2026-02-30"), /Tanggal harus valid/);
});
