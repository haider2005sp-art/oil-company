'use client';
import { useEffect, useState } from 'react';

export default function AdminTopbar() {
  const [user, setUser] = useState(null);
  const [dark, setDark] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;
    fetch('/api/auth/me', { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((data) => setUser(data.user))
      .catch(() => {});
  }, []);

  return (
    <header className="h-16 border-b border-white/10 flex items-center justify-between px-6 sticky top-0 bg-[#0b0c0e]/95 backdrop-blur z-10">
      <input
        type="text"
        placeholder="بحث..."
        className="bg-white/5 border border-white/10 rounded px-4 py-2 text-sm w-64 outline-none focus:border-gold"
      />
      <div className="flex items-center gap-5">
        <button
          onClick={() => setDark((d) => !d)}
          className="text-xs text-gray-400 border border-white/10 rounded px-2 py-1 hover:border-gold"
        >
          {dark ? 'Dark' : 'Light'}
        </button>
        <button className="relative text-gray-400 hover:text-gold" aria-label="notifications">
          🔔
          <span className="absolute -top-1 -end-1 w-2 h-2 rounded-full bg-gold" />
        </button>
        <div className="flex items-center gap-2 text-sm">
          <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
            {user?.fullName?.[0] || 'A'}
          </div>
          <span className="text-gray-300 hidden sm:inline">{user?.fullName || '...'}</span>
        </div>
      </div>
    </header>
  );
}
