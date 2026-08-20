import "./globals.css";

export const metadata = {
  title: "L'Oreal Beauty Genius Atelier",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
