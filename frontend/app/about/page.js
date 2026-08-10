import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';

export const metadata = { title: 'About Us | [COMPANY NAME]' };

export default function AboutPage() {
  const sections = [
    { title: 'من نحن', text: '[COMPANY NAME] شركة نفط وغاز متكاملة تعمل عبر كامل سلسلة القيمة النفطية.' },
    { title: 'الرؤية', text: 'أن نكون الشركة الرائدة إقليمياً في قطاع الطاقة المتكاملة والمستدامة.' },
    { title: 'الرسالة', text: 'تقديم حلول طاقة موثوقة وآمنة وصديقة للبيئة لعملائنا وشركائنا حول العالم.' },
    { title: 'القيم', text: 'السلامة، النزاهة، الابتكار، الاستدامة، الاحترافية.' },
  ];

  return (
    <>
      <Navbar />
      <section className="pt-40 pb-20 px-6 max-w-5xl mx-auto">
        <h1 className="font-display text-4xl md:text-5xl font-bold mb-4 gold-gradient-text">من نحن</h1>
        <p className="text-gray-400 mb-16 max-w-2xl">
          نبذة شاملة عن [COMPANY NAME]: تاريخنا، رؤيتنا، رسالتنا، وقيمنا التي توجّه كل ما نقوم به.
        </p>

        <div className="grid md:grid-cols-2 gap-8 mb-20">
          {sections.map((s) => (
            <div key={s.title} className="card">
              <h2 className="text-xl font-semibold text-gold mb-3">{s.title}</h2>
              <p className="text-gray-300 leading-relaxed">{s.text}</p>
            </div>
          ))}
        </div>

        <div className="mb-20">
          <h2 className="section-heading">تاريخ الشركة</h2>
          <p className="text-gray-400 max-w-3xl">
            [يُدار هذا المحتوى من لوحة التحكم — Company Info] نبذة زمنية عن أهم محطات الشركة منذ
            التأسيس وحتى اليوم.
          </p>
        </div>

        <div>
          <h2 className="section-heading">القيادة والإدارة</h2>
          <div className="grid md:grid-cols-3 gap-6 mt-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="card text-center">
                <div className="w-20 h-20 rounded-full bg-white/5 mx-auto mb-4" />
                <h3 className="font-semibold">[اسم القائد {i}]</h3>
                <p className="text-sm text-gray-400">[المنصب]</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <Footer />
    </>
  );
}
