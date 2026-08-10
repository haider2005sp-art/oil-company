'use client';
import { useState } from 'react';

// الترتيب هنا مطابق تماماً لما طلبه المستخدم في القسم 24 من المتطلبات
const MENU = [
  { label: 'Dashboard', href: '/admin' },
  {
    label: 'Company',
    children: [
      { label: 'Company Info', href: '/admin/company' },
      { label: 'Leadership', href: '/admin/company/leadership' },
      { label: 'Statistics', href: '/admin/company/statistics' },
      { label: 'Locations', href: '/admin/company/locations' },
    ],
  },
  { label: 'Operations', href: '/admin/operations' },
  { label: 'Services', href: '/admin/services' },
  { label: 'Projects', href: '/admin/projects' },
  { label: 'Technology', href: '/admin/technology' },
  { label: 'Sustainability', href: '/admin/sustainability' },
  { label: 'News', href: '/admin/news' },
  {
    label: 'Careers',
    children: [
      { label: 'Jobs', href: '/admin/careers/jobs' },
      { label: 'Applications', href: '/admin/careers/applications' },
    ],
  },
  { label: 'Messages', href: '/admin/messages' },
  { label: 'Media Library', href: '/admin/media' },
  { label: 'Users & Roles', href: '/admin/users' },
  { label: 'Activity Logs', href: '/admin/logs' },
  { label: 'SEO', href: '/admin/seo' },
  {
    label: 'Settings',
    children: [
      { label: 'General', href: '/admin/settings' },
      { label: 'AI Integration', href: '/admin/settings/ai' },
      { label: 'Security', href: '/admin/settings/security' },
    ],
  },
];

function MenuGroup({ item }) {
  const [open, setOpen] = useState(false);
  if (!item.children) {
    return (
      <a href={item.href} className="block px-4 py-2.5 text-sm rounded-md text-gray-300 hover:bg-white/5 hover:text-gold transition">
        {item.label}
      </a>
    );
  }
  return (
    <div>
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-4 py-2.5 text-sm rounded-md text-gray-300 hover:bg-white/5 hover:text-gold transition"
      >
        <span>{item.label}</span>
        <span className={`transition-transform ${open ? 'rotate-180' : ''}`}>⌄</span>
      </button>
      {open && (
        <div className="ms-4 border-e border-white/10 pe-2">
          {item.children.map((c) => (
            <a key={c.href} href={c.href} className="block px-4 py-2 text-xs text-gray-400 hover:text-gold">
              {c.label}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AdminSidebar() {
  return (
    <aside className="hidden md:flex w-64 shrink-0 flex-col bg-black border-e border-white/10 h-screen sticky top-0 overflow-y-auto">
      <div className="px-5 py-6 flex items-center gap-2 border-b border-white/10">
        <div className="w-8 h-8 rounded-full border border-gold flex items-center justify-center text-gold text-xs font-bold">[L]</div>
        <span className="font-display font-semibold">[COMPANY NAME]</span>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-1">
        {MENU.map((item) => (
          <MenuGroup key={item.label} item={item} />
        ))}
      </nav>
    </aside>
  );
}
