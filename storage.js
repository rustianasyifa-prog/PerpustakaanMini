import { createEmptyLibrary, validateLibraryData } from "./library.js";

export const LIBRARY_STORAGE_KEY = "perpustakaan-mini:v1";

function getBrowserStorage() {
  if (typeof window === "undefined") {
    throw new Error("Penyimpanan lokal hanya dapat digunakan di browser.");
  }

  try {
    return window.localStorage;
  } catch {
    throw new Error("Penyimpanan lokal browser tidak dapat diakses.");
  }
}

export function readLibraryStorage() {
  let serializedData;

  try {
    serializedData = getBrowserStorage().getItem(LIBRARY_STORAGE_KEY);
  } catch {
    throw new Error(
      "Data perpustakaan tidak dapat dibaca dari browser. Pastikan penyimpanan lokal diizinkan.",
    );
  }

  if (serializedData === null) {
    return createEmptyLibrary();
  }

  let parsedData;

  try {
    parsedData = JSON.parse(serializedData);
  } catch {
    throw new Error("Data perpustakaan tersimpan bukan JSON yang valid. Data lama tidak diubah.");
  }

  try {
    return validateLibraryData(parsedData);
  } catch (error) {
    throw new Error(`Format data perpustakaan tidak valid: ${error.message} Data lama tidak diubah.`);
  }
}

export function writeLibraryStorage(data) {
  const validData = validateLibraryData(data);
  let serializedData;

  try {
    serializedData = JSON.stringify(validData);
  } catch {
    throw new Error("Data perpustakaan tidak dapat diubah menjadi format penyimpanan.");
  }

  try {
    getBrowserStorage().setItem(LIBRARY_STORAGE_KEY, serializedData);
  } catch {
    throw new Error(
      "Data perpustakaan tidak dapat disimpan di browser. Periksa ruang penyimpanan dan coba lagi.",
    );
  }

  return validData;
}
