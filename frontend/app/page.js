import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Counter from '../components/Counter';
import ar from '../locales/ar.json';

const PLACEHOLDER_PROJECTS = [
  { name: 'مشروع تطوير حقل [X]', location: '[الموقع]', type: 'إنتاج', status: 'قيد التنفيذ' },
  { name: 'محطة معالجة [Y]', location: '[الموقع]', type: 'معالجة', status: 'مكتمل' },
  { name: 'خط أنابيب [Z]', location: '[الموقع]', type: 'نقل', status: 'التخطيط' },
];

const PLACEHOLDER_NEWS = [
  { title: 'عنوان الخبر الأول', date: '01/01/2026' },
  { title: 'عنوان الخبر الثاني', date: '15/01/2026' },
  { title: 'عنوان الخبر الثالث', date: '28/01/2026' },
];

export default function HomePage() {
  return (
    <>
      <Navbar />

      {/* HERO */}
      <section
        id="home"
        className="relative h-screen flex items-center justify-center text-center overflow-hidden"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,#1a2a2a,#0d0e10_70%)]" />
        <div className="absolute inset-0 bg-black/50" />
        <div className="relative z-10 px-6 max-w-4xl">
          <div className="text-gold tracking-[0.3em] text-xs mb-5">EXPLORATION · PRODUCTION · ENERGY</div>
          <h1 className="font-display text-4xl md:text-6xl font-bold leading-tight mb-6">
            {ar.hero.title}
          </h1>
          <p className="text-gray-300 text-lg max-w-2xl mx-auto mb-10">{ar.hero.subtitle}</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="#about" className="btn-gold">{ar.hero.cta1}</a>
            <a href="#services" className="btn-outline">{ar.hero.cta2}</a>
            <a href="#projects" className="btn-outline">{ar.hero.cta3}</a>
          </div>
        </div>
      </section>

      {/* OVERVIEW */}
      <section id="about" className="py-24 bg-charcoal-light text-center px-6">
        <h2 className="section-heading">{ar.overview.title}</h2>
        <p className="section-subheading mx-auto">{ar.overview.text}</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto mt-6">
          <div><Counter target={40} suffix="+" /><p className="text-gray-400 text-sm mt-2">{ar.stats.years}</p></div>
          <div><Counter target={125} suffix="+" /><p className="text-gray-400 text-sm mt-2">{ar.stats.projects}</p></div>
          <div><Counter target={12} suffix="+" /><p className="text-gray-400 text-sm mt-2">{ar.stats.countries}</p></div>
          <div><Counter target={5000} suffix="+" /><p className="text-gray-400 text-sm mt-2">{ar.stats.employees}</p></div>
        </div>
      </section>

      {/* OPERATIONS */}
      <section id="operations" className="py-24 px-6 max-w-7xl mx-auto text-center">
        <h2 className="section-heading">{ar.operations.title}</h2>
        <p className="section-subheading mx-auto">{ar.operations.subtitle}</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          {ar.operations.steps.map((step, i) => (
            <div key={step} className="card text-start">
              <div className="text-gold font-display text-2xl mb-2">{String(i + 1).padStart(2, '0')}</div>
              <div className="font-semibold">{step}</div>
            </div>
          ))}
        </div>
      </section>

      {/* PROJECTS */}
      <section id="projects" className="py-24 bg-charcoal-light px-6">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="section-heading">{ar.projects.title}</h2>
          <div className="grid md:grid-cols-3 gap-6 mt-10">
            {PLACEHOLDER_PROJECTS.map((p) => (
              <div key={p.name} className="card text-start">
                <div className="h-40 bg-gradient-to-br from-petrol to-charcoal rounded mb-4" />
                <h3 className="font-semibold text-lg mb-1">{p.name}</h3>
                <p className="text-sm text-gray-400 mb-1">{p.location} · {p.type}</p>
                <span className="inline-block text-xs px-2 py-1 rounded bg-gold/10 text-gold mb-4">{p.status}</span>
                <a href="#" className="block text-gold text-sm hover:underline">{ar.projects.viewProject} →</a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section id="services" className="py-24 px-6 max-w-7xl mx-auto text-center">
        <h2 className="section-heading">{ar.services.title}</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-10">
          {ar.services.items.map((s) => (
            <div key={s} className="card text-start">
              <div className="w-8 h-8 rounded-full border border-gold mb-3" />
              <div className="text-sm font-medium">{s}</div>
            </div>
          ))}
        </div>
      </section>

      {/* TECHNOLOGY */}
      <section id="technology" className="py-24 bg-charcoal-light px-6 text-center">
        <h2 className="section-heading">{ar.technology.title}</h2>
        <p className="section-subheading mx-auto">{ar.technology.subtitle}</p>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-6 max-w-4xl mx-auto mt-6">
          {ar.technology.items.map((t) => (
            <div key={t} className="p-6 border border-white/10 rounded hover:border-gold/40 transition">
              {t}
            </div>
          ))}
        </div>
      </section>

      {/* SUSTAINABILITY */}
      <section id="sustainability" className="py-24 px-6 max-w-7xl mx-auto text-center">
        <h2 className="section-heading">{ar.sustainability.title}</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-10">
          {ar.sustainability.items.map((s) => (
            <div key={s} className="card">{s}</div>
          ))}
        </div>
      </section>

      {/* NEWS */}
      <section id="news" className="py-24 bg-charcoal-light px-6">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="section-heading">{ar.news.title}</h2>
          <div className="grid md:grid-cols-3 gap-6 mt-10">
            {PLACEHOLDER_NEWS.map((n) => (
              <div key={n.title} className="card text-start">
                <div className="h-32 bg-gradient-to-br from-gold/20 to-charcoal rounded mb-4" />
                <p className="text-xs text-gray-500 mb-2">{n.date}</p>
                <h3 className="font-semibold mb-3">{n.title}</h3>
                <a href="#" className="text-gold text-sm hover:underline">{ar.news.readMore} →</a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section id="contact" className="py-28 text-center px-6 bg-gradient-to-b from-charcoal to-black">
        <h2 className="font-display text-3xl md:text-5xl font-bold mb-8 gold-gradient-text">
          {ar.cta.title}
        </h2>
        <a href="#" className="btn-gold">{ar.cta.button}</a>
      </section>

      <Footer />
    </>
  );
}
