import { Bookmark } from 'lucide-react';

interface HeaderProps {
  savedCount: number;
  onOpenSaved: () => void;
}

const NAV_LINKS = [
  { href: '#calculator', label: 'Calculator' },
  { href: '#affordability', label: 'Affordability' },
  { href: '#prepayment', label: 'Prepayment' },
  { href: '#compare', label: 'Compare' },
  { href: '#schedule', label: 'Schedule' },
];

export function Header({ savedCount, onOpenSaved }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#E1E6EB]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <a
          href="#calculator"
          className="text-xl font-bold tracking-tight text-[#0E1726] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B6E4F] rounded-sm"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          SahiEMI
        </a>

        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#475467]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap shrink-0 py-1 hover:text-[#0E1726] border-b-2 border-transparent hover:border-[#0B6E4F] transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B6E4F] rounded-sm"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <button
          type="button"
          onClick={onOpenSaved}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#0B6E4F] hover:bg-[#095940] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B6E4F]"
        >
          <Bookmark className="w-4 h-4" aria-hidden="true" />
          <span>{savedCount > 0 ? `Saved Plans (${savedCount})` : 'Saved Plans'}</span>
        </button>
      </div>
    </header>
  );
}
