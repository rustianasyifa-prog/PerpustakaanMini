import "./globals.css";
import { LibraryProvider } from "../components/LibraryProvider";

export const metadata = {
  title: {
    default: "Perpustakaan Mini",
    template: "%s | Perpustakaan Mini",
  },
  description: "Demo lokal pengelolaan perpustakaan mini.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>
        <LibraryProvider>{children}</LibraryProvider>
      </body>
    </html>
  );
}
