import { Layout } from '@/components/layout/Layout';
import { motion } from 'framer-motion';
import { Cookie, Settings, BarChart3, Megaphone, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function PoliticaCookies() {
  const resetCookieConsent = () => {
    localStorage.removeItem('cookie-consent');
    window.location.reload();
  };

  return (
    <Layout>
      <div className="min-h-screen py-12 px-4">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            <div className="text-center space-y-4">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10">
                <Cookie className="w-8 h-8 text-primary" />
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-foreground">
                Politica de Cookies
              </h1>
              <p className="text-muted-foreground">
                Ultima actualizare: {new Date().toLocaleDateString('ro-RO')}
              </p>
            </div>

            <div className="bg-card border border-border rounded-2xl p-6 md:p-8 space-y-8">
              <section className="space-y-4">
                <p className="text-muted-foreground leading-relaxed">
                  Cookie-urile sunt fișiere mici de text stocate pe dispozitivul tău când vizitezi site-ul nostru.
                  Acestea ne ajută să-ți oferim o experiență mai bună și să înțelegem cum folosești platforma.
                </p>
              </section>

              <section className="space-y-6">
                <h2 className="text-xl font-semibold text-foreground">Tipuri de cookie-uri folosite</h2>

                <div className="bg-green-500/5 border border-green-500/20 rounded-xl p-5">
                  <div className="flex items-start gap-4">
                    <div className="p-2 rounded-lg bg-green-500/10 shrink-0">
                      <Settings className="w-5 h-5 text-green-500" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="font-semibold text-foreground">Cookie-uri esențiale</h3>
                      <p className="text-sm text-muted-foreground">
                        Necesare pentru funcționarea site-ului. Includ cookie-uri pentru autentificare,
                        preferințe de limbă și securitate. Nu pot fi dezactivate.
                      </p>
                      <div className="flex flex-wrap gap-2 mt-3">
                        <span className="px-2 py-1 bg-muted rounded text-xs">session_id</span>
                        <span className="px-2 py-1 bg-muted rounded text-xs">auth_token</span>
                        <span className="px-2 py-1 bg-muted rounded text-xs">cookie-consent</span>
                        <span className="px-2 py-1 bg-muted rounded text-xs">theme</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-blue-500/5 border border-blue-500/20 rounded-xl p-5">
                  <div className="flex items-start gap-4">
                    <div className="p-2 rounded-lg bg-blue-500/10 shrink-0">
                      <BarChart3 className="w-5 h-5 text-blue-500" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="font-semibold text-foreground">Cookie-uri analitice</h3>
                      <p className="text-sm text-muted-foreground">
                        Ne ajută să înțelegem cum folosești platforma, ce pagini vizitezi cel mai des
                        și cum putem îmbunătăți experiența. Datele sunt anonimizate.
                      </p>
                      <div className="flex flex-wrap gap-2 mt-3">
                        <span className="px-2 py-1 bg-muted rounded text-xs">_ga</span>
                        <span className="px-2 py-1 bg-muted rounded text-xs">_gid</span>
                        <span className="px-2 py-1 bg-muted rounded text-xs">page_views</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-purple-500/5 border border-purple-500/20 rounded-xl p-5">
                  <div className="flex items-start gap-4">
                    <div className="p-2 rounded-lg bg-purple-500/10 shrink-0">
                      <Megaphone className="w-5 h-5 text-purple-500" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="font-semibold text-foreground">Cookie-uri de marketing</h3>
                      <p className="text-sm text-muted-foreground">
                        Folosite pentru a-ți arăta conținut relevant pe alte platforme.
                        YouMatter nu folosește în mod activ cookie-uri de marketing, dar unele
                        servicii terțe integrate le pot utiliza.
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              <section className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-amber-500/10">
                    <Info className="w-5 h-5 text-amber-500" />
                  </div>
                  <h2 className="text-xl font-semibold text-foreground">Cum îți gestionezi preferințele</h2>
                </div>
                <div className="pl-11 space-y-4 text-muted-foreground">
                  <p>
                    Poți modifica preferințele tale privind cookie-urile oricând:
                  </p>
                  <ul className="list-disc pl-5 space-y-2">
                    <li>Folosind butonul de mai jos pentru a reseta preferințele</li>
                    <li>Din setările browser-ului tău</li>
                    <li>Ștergând cookie-urile existente manual</li>
                  </ul>
                  <div className="pt-2">
                    <Button onClick={resetCookieConsent} variant="outline">
                      <Settings className="w-4 h-4 mr-2" />
                      Resetează preferințele cookie
                    </Button>
                  </div>
                </div>
              </section>

              <section className="space-y-4">
                <h2 className="text-xl font-semibold text-foreground">Durata de stocare</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left py-3 px-4 font-medium text-foreground">Tip cookie</th>
                        <th className="text-left py-3 px-4 font-medium text-foreground">Durată</th>
                      </tr>
                    </thead>
                    <tbody className="text-muted-foreground">
                      <tr className="border-b border-border/50">
                        <td className="py-3 px-4">Cookie-uri de sesiune</td>
                        <td className="py-3 px-4">Până la închiderea browser-ului</td>
                      </tr>
                      <tr className="border-b border-border/50">
                        <td className="py-3 px-4">Cookie-uri persistente</td>
                        <td className="py-3 px-4">1 an</td>
                      </tr>
                      <tr className="border-b border-border/50">
                        <td className="py-3 px-4">Cookie-uri analitice</td>
                        <td className="py-3 px-4">26 luni</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
}
