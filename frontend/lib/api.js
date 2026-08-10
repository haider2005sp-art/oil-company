// دالة موحّدة لكل طلبات لوحة الإدارة نحو الـ Backend.
// ترفق التوكن تلقائياً، وإن انتهت الجلسة (401) تُعيد التوجيه لصفحة الدخول.
export async function adminFetch(path, options = {}) {
  const token = localStorage.getItem('token');
  const res = await fetch(path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  });

  if (res.status === 401) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/admin/login';
    throw new Error('انتهت الجلسة، يرجى تسجيل الدخول مرة أخرى.');
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'حدث خطأ غير متوقع.');
  return data;
}

export function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = '/admin/login';
}
