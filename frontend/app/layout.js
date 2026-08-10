import './globals.css';

export const metadata = {
  title: '[COMPANY NAME] | Oil, Gas & Energy',
  description: '[COMPANY NAME] - Integrated Oil & Gas Exploration, Production, Refining, Transportation and Energy company.',
};

// اللغة الافتراضية هنا "ar" — التبديل الفعلي بين اللغات يتم عبر
// middleware / [lang] segment سيُضاف في الخطوة القادمة (i18n routing كامل)
export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl">
      <body className="bg-charcoal text-white font-sans antialiased">{children}</body>
    </html>
  );
}
