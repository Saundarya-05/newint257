
import "./globals.css";
import Navbar from "@/components/Navbar";

export const metadata = { title: "P24 – Is This Internship Real?", description: "Explore and evaluate internship opportunities." };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        <main className="mx-auto min-h-screen max-w-6xl px-5 py-8">{children}</main>
        <footer className="border-t-4 border-lpu bg-lpu-black py-5 text-center text-sm text-neutral-300">
          P24 – Is This Internship Real? · <span className="text-lpu">Lovely Professional University</span>
        </footer>
      </body>
    </html>
  );
}