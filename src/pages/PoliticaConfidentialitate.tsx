import { Layout } from '@/components/layout/Layout';
import { motion } from 'framer-motion';
import { Shield, Database, Eye, Users, Cookie, UserCheck, Heart, Mail } from 'lucide-react';

export default function PoliticaConfidentialitate() {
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
                <Shield className="w-8 h-8 text-primary" />
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-foreground">
                Politica de Confidențialitate
              </h1>
              <p className="text-lg text-primary font-medium">YouMatter</p>
              <p className="text-muted-foreground">
                Ultima actualizare: {new Date().toLocaleDateString('ro-RO')}
              </p>
            </div>

            <div className="bg-card border border-border rounded-2xl p-6 md:p-8 space-y-8">
              <section className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Heart className="w-5 h-5 text-primary" />
                  </div>
                  <h2 className="text-xl font-semibold text-foreground">1. Ce este YouMatter</h2>
                </div>
                <div className="pl-11 space-y-3 text-muted-foreground">
                  <p>
                    YouMatter este o aplicație educațională care ajută elevii să semnaleze situații de bullying
                    și ajută școala să înțeleagă ce tipuri de probleme există, <strong>fără a identifica elevii</strong>.
                  </p>
                  <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
                    <p className="text-foreground">
                      Aplicația este destinată elevilor de gimnaziu și liceu <strong>(10–18 ani)</strong>.
                    </p>
                  </div>
                </div>
              </section>

              <section className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-blue-500/10">
                    <Database className="w-5 h-5 text-blue-500" />
                  </div>
                  <h2 className="text-xl font-semibold text-foreground">2. Ce date colectăm</h2>
                </div>
                <div className="pl-11 space-y-4 text-muted-foreground">
                  <p>Colectăm date necesare pentru cont și funcționarea aplicației:</p>
                  <ul className="list-disc pl-5 space-y-2">
                    <li>email și nume (poate fi pseudonim)</li>
                    <li>vârsta, clasa și școala</li>
                    <li>conversațiile din chat și înregistrările de mood</li>
                    <li>tipul situației raportate (verbal, fizic, online etc.)</li>
                  </ul>

                  <div className="bg-destructive/10 border border-destructive/20 rounded-xl p-4 mt-4">
                    <p className="font-semibold text-destructive mb-2">NU colectăm:</p>
                    <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
                      <li>CNP</li>
                      <li>adresă de domiciliu</li>
                      <li>număr de telefon</li>
                      <li>date inutile pentru identificare directă</li>
                    </ul>
                  </div>
                </div>
              </section>

              <section className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-green-500/10">
                    <Shield className="w-5 h-5 text-green-500" />
                  </div>
                  <h2 className="text-xl font-semibold text-foreground">3. Anonimat</h2>
                </div>
                <div className="pl-11 space-y-3 text-muted-foreground">
                  <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-4">
                    <p className="font-semibold text-green-600 dark:text-green-400 mb-2">
                      Raportările sunt anonime.
                    </p>
                  </div>
                  <p className="font-medium text-foreground">Profesorii și școala:</p>
                  <ul className="list-disc pl-5 space-y-2">
                    <li><strong>NU</strong> pot vedea cine a trimis o raportare</li>
                    <li><strong>NU</strong> pot identifica elevii</li>
                    <li>văd doar informații generale, statistice</li>
                  </ul>
                </div>
              </section>

              <section className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-purple-500/10">
                    <Eye className="w-5 h-5 text-purple-500" />
                  </div>
                  <h2 className="text-xl font-semibold text-foreground">4. Cine poate vedea datele</h2>
                </div>
                <div className="pl-11 space-y-3 text-muted-foreground">
                  <p>
                    Datele generale pot fi văzute de personalul școlii (profesori / consilieri) —
                    <strong> doar pentru prevenție și sprijin, nu pentru sancțiuni</strong>.
                  </p>
                  <div className="bg-destructive/10 border border-destructive/20 rounded-xl p-4">
                    <p className="font-semibold text-destructive mb-2">Datele NU sunt:</p>
                    <ul className="list-disc pl-5 space-y-1">
                      <li>vândute</li>
                      <li>distribuite către terți</li>
                      <li>folosite în scopuri comerciale</li>
                    </ul>
                  </div>
                </div>
              </section>

              <section className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-amber-500/10">
                    <Cookie className="w-5 h-5 text-amber-500" />
                  </div>
                  <h2 className="text-xl font-semibold text-foreground">5. Cookie-uri</h2>
                </div>
                <div className="pl-11 space-y-3 text-muted-foreground">
                  <p>YouMatter folosește doar:</p>
                  <ul className="list-disc pl-5 space-y-2">
                    <li>cookie-uri esențiale pentru funcționare</li>
                  </ul>
                  <div className="bg-destructive/10 border border-destructive/20 rounded-xl p-4 mt-3">
                    <p className="font-semibold text-destructive mb-2">âŒ Nu folosim:</p>
                    <ul className="list-disc pl-5 space-y-1">
                      <li>cookie-uri de marketing</li>
                      <li>tracking agresiv</li>
                      <li>publicitate personalizată</li>
                    </ul>
                  </div>
                </div>
              </section>

              <section className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-indigo-500/10">
                    <UserCheck className="w-5 h-5 text-indigo-500" />
                  </div>
                  <h2 className="text-xl font-semibold text-foreground">6. Drepturile tale</h2>
                </div>
                <div className="pl-11 space-y-3 text-muted-foreground">
                  <p>Conform GDPR, ai dreptul:</p>
                  <ul className="list-disc pl-5 space-y-2">
                    <li>să știi ce date sunt colectate</li>
                    <li>să ceri ștergerea contului</li>
                    <li>să ceri ștergerea datelor tale</li>
                    <li>să primești explicații clare</li>
                  </ul>
                  <div className="bg-muted/50 rounded-xl p-4 mt-3">
                    <p>
                      Pentru orice solicitare, ne poți contacta la:<br />
                      <strong>ðŸ“§ contact@youmatter.ro</strong>
                    </p>
                  </div>
                </div>
              </section>

              <section className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-pink-500/10">
                    <Heart className="w-5 h-5 text-pink-500" />
                  </div>
                  <h2 className="text-xl font-semibold text-foreground">7. Protecția minorilor</h2>
                </div>
                <div className="pl-11 space-y-3 text-muted-foreground">
                  <p>YouMatter este construită special pentru a:</p>
                  <ul className="list-disc pl-5 space-y-2">
                    <li>proteja elevii</li>
                    <li>reduce riscul de expunere</li>
                    <li>încuraja siguranța și încrederea</li>
                  </ul>
                </div>
              </section>

              <section className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-cyan-500/10">
                    <Mail className="w-5 h-5 text-cyan-500" />
                  </div>
                  <h2 className="text-xl font-semibold text-foreground">8. Contact</h2>
                </div>
                <div className="pl-11 space-y-3 text-muted-foreground">
                  <p>Pentru întrebări legate de confidențialitate:</p>
                  <div className="bg-muted/50 rounded-xl p-4 space-y-2">
                    <p><strong>ðŸ“§ Email:</strong> contact@youmatter.ro</p>
                    <p><strong>ðŸ« Proiect:</strong> YouMatter - Platformă Anti-Bullying</p>
                  </div>
                </div>
              </section>
            </div>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
}
