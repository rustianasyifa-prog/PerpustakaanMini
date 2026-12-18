"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { readLibraryStorage, writeLibraryStorage } from "../lib/storage";

const LibraryContext = createContext(null);

function getErrorMessage(error) {
  return error instanceof Error ? error.message : "Terjadi kesalahan penyimpanan yang tidak diketahui.";
}

export function LibraryProvider({ children }) {
  const [libraryState, setLibraryState] = useState({
    status: "loading",
    data: null,
    error: null,
  });

  useEffect(() => {
    let isMounted = true;

    try {
      const data = readLibraryStorage();

      if (isMounted) {
        setLibraryState({ status: "ready", data, error: null });
      }
    } catch (error) {
      if (isMounted) {
        setLibraryState({
          status: "error",
          data: null,
          error: getErrorMessage(error),
        });
      }
    }

    return () => {
      isMounted = false;
    };
  }, []);

  const saveLibrary = useCallback(
    (data) => {
      if (libraryState.status !== "ready") {
        throw new Error("Data belum siap disimpan. Muat ulang halaman atau periksa pesan penyimpanan.");
      }

      try {
        const validData = writeLibraryStorage(data);
        setLibraryState({ status: "ready", data: validData, error: null });
      } catch (error) {
        setLibraryState((currentState) => ({
          ...currentState,
          error: getErrorMessage(error),
        }));
        throw error;
      }
    },
    [libraryState.status],
  );

  const value = { ...libraryState, saveLibrary };

  return (
    <LibraryContext.Provider value={value}>
      {libraryState.status === "loading" && (
        <div className="library-storage-message" role="status" aria-live="polite">
          Memuat data lokal…
        </div>
      )}
      {libraryState.error && (
        <div className="library-storage-message is-error" role="alert">
          Data lokal tidak dapat digunakan. Data lama tidak diubah. {libraryState.error}
        </div>
      )}
      {children}
    </LibraryContext.Provider>
  );
}

export function useLibrary() {
  const context = useContext(LibraryContext);

  if (!context) {
    throw new Error("useLibrary harus digunakan di dalam LibraryProvider.");
  }

  return context;
}
