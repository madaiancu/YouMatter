import { Link } from 'react-router-dom';
import { Shield, Heart } from 'lucide-react';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-muted/30 border-t border-border mt-auto">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Heart className="w-4 h-4 text-primary" />
            <span>© {currentYear} YouMatter. Toate drepturile rezervate.</span>
          </div>

          <div className="flex flex-wrap justify-center gap-4 text-sm">
            <Link to="/faq" className="text-muted-foreground hover:text-primary transition-colors">
              FAQ
            </Link>
            <Link to="/politica-confidentialitate" className="text-muted-foreground hover:text-primary transition-colors">
              Politica de confidențialitate
            </Link>
            <Link to="/politica-cookies" className="text-muted-foreground hover:text-primary transition-colors">
              Politica de cookies
            </Link>
            <Link to="/termeni" className="text-muted-foreground hover:text-primary transition-colors">
              Termeni și condiții
            </Link>
            <Link to="/contact" className="text-muted-foreground hover:text-primary transition-colors">
              Contact
            </Link>
          </div>

          <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/50 px-3 py-2 rounded-full">
            <Shield className="w-4 h-4 text-green-500" />
            <span>Conform GDPR & legislația din România</span>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-border/50 text-center text-xs text-muted-foreground">
          <p>
            YouMatter respectă Regulamentul General privind Protecția Datelor (GDPR) și Legea nr. 190/2018
            privind protecția persoanelor fizice în ceea ce privește prelucrarea datelor cu caracter personal.
          </p>
        </div>
      </div>
    </footer>
  );
}
