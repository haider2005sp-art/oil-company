'use client';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import AdminSidebar from '../../components/admin/AdminSidebar';
import AdminTopbar from '../../components/admin/AdminTopbar';

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const isLoginPage = pathname === '/admin/login';
  const [checked, setChecked] = useState(false);

  // Auth Guard بسيط: أي صفحة إدارية غير صفحة الدخول تتطلب توكن صالح
  useEffect(() => {
    if (isLoginPage) return;
    const token = localStorage.getItem('token');
    if (!token) {
      window.location.href = '/admin/login';
      return;
    }
    setChecked(true);
  }, [isLoginPage, pathname]);

  if (isLoginPage) return children;
  if (!checked) return null; // تجنّب وميض المحتوى قبل التحقق من الجلسة

  return (
    <div className="min-h-screen flex bg-[#0b0c0e] text-white" dir="rtl">
      <AdminSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <AdminTopbar />
        <main className="p-6 md:p-8 overflow-x-hidden">{children}</main>
      </div>
    </div>
  );
}
