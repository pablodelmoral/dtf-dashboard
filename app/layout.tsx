import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DTF Job Tracker — Serigraphie Express",
  description: "Live log of every DTF job sent to the press, with costing.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">
        <div className="mx-auto max-w-7xl px-6 py-8">
          <header className="mb-8 flex items-end justify-between">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">
                DTF Job Tracker
              </h1>
              <p className="text-sm text-gray-500">
                Sérigraphie Express · Live press log
              </p>
            </div>
            <nav className="flex gap-4 text-sm">
              <a href="/" className="text-gray-700 hover:text-gray-900">
                Jobs
              </a>
              <a href="/inventory" className="text-gray-700 hover:text-gray-900">
                Inventory
              </a>
            </nav>
          </header>
          {children}
        </div>
      </body>
    </html>
  );
}
