import ar from '../locales/ar.json';

export default function Footer() {
  const t = ar.footer;
  const nav = ar.nav;

  return (
    <footer className="bg-black border-t border-white/10 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-4 gap-10">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-9 h-9 rounded-full border border-gold flex items-center justify-center text-gold font-display font-bold">
              [L]
            </div>
            <span className="font-display font-bold text-lg">[COMPANY NAME]</span>
          </div>
          <p className="text-gray-400 text-sm leading-relaxed">{t.about}</p>
        </div>

        <div>
          <h4 className="text-gold font-semibold mb-4">{t.quickLinks}</h4>
          <ul className="space-y-2 text-sm text-gray-400">
            <li><a href="#about" className="hover:text-gold">{nav.about}</a></li>
            <li><a href="#projects" className="hover:text-gold">{nav.projects}</a></li>
            <li><a href="#news" className="hover:text-gold">{nav.news}</a></li>
            <li><a href="#" className="hover:text-gold">{nav.careers}</a></li>
          </ul>
        </div>

        <div>
          <h4 className="text-gold font-semibold mb-4">{t.services}</h4>
          <ul className="space-y-2 text-sm text-gray-400">
            {ar.services.items.slice(0, 4).map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-gold font-semibold mb-4">{t.contact}</h4>
          <ul className="space-y-2 text-sm text-gray-400">
            <li>[PHONE]</li>
            <li>[EMAIL]</li>
            <li>[ADDRESS]</li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 mt-12 pt-6 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-gray-500">
        <span>© {new Date().getFullYear()} [COMPANY NAME]. {t.rights}.</span>
        <div className="flex gap-6">
          <a href="#" className="hover:text-gold">Privacy Policy</a>
          <a href="#" className="hover:text-gold">Terms & Conditions</a>
        </div>
      </div>
    </footer>
  );
}
