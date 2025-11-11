// src/components/Layout.jsx
import React from "react";

export default function Layout({ children }) {
  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Top nav / header (adjust as needed) */}
        <header className="flex items-center justify-between mb-6">
          <div className="text-xl font-bold">Melcorvin Chua Macaliag</div>
          <nav className="space-x-4 text-sm text-gray-300">
            {/* keep links simple; your router will handle routes */}
            <a className="hover:underline" href="/">Home</a>
            <a className="hover:underline" href="/students">Students</a>
            <a className="hover:underline" href="/subjects">Subjects</a>
            <a className="hover:underline" href="/grades">Grades</a>
          </nav>
        </header>

        {/* render page content */}
        <main>
          {children}
        </main>
        
      </div>
    </div>
  );
}
