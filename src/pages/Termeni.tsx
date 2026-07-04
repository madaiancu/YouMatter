import { Layout } from '@/components/layout/Layout';
import { motion } from 'framer-motion';
import { ScrollText, Users, Shield, AlertTriangle, Scale, Mail } from 'lucide-react';

export default function Termeni() {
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
                <ScrollText className="w-8 h-8 text-primary" />
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-foreground">
                Termeni și Condiții
              </h1>
              <p className="text-muted-foreground">
                Ultima actualizare: {new Date().toLocaleDateString('ro-RO')}
              </p>
            </div>

            <div className="bg-card border border-border rounded-2xl p-6 md:p-8 space-y-8">
              <section className="space-y-4">
                <p className="text-muted-foreground leading-relaxed">
                  Bine ai venit pe YouMatter! Prin utilizarea platformei noastre, ești de acord cu următorii
                  termeni și condiții. Te rugăm să îi citești cu atenție.
                </p>
              </section>

              <section className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-blue-500/10">
                    <Users className="w-5 h-5 text-blue-500" />
                  </div>
                  <h2 className="text-xl font-semibold text-foreground">1. Despre platformă</h2>
                </div>
                <div className="pl-11 space-y-3 text-muted-foreground">
                  <p>
                    YouMatter este o platformă educațională destinată elevilor din România, care oferă:
                  </p>
                  <ul className="list-disc pl-5 space-y-2">
                    <li>Suport emoțional prin intermediul unui asistent AI</li>
                    <li>Resurse educaționale despre bullying și cum să te protejezi</li>
                    <li>Teste de auto-evaluare pentru bunăstare emoțională</li>
                    <li>Raportare anonimă către consilierul școlar (statistici agregate, fără identificarea elevului)</li>
                  </ul>
                </div>
              </section>

              <section className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-green-500/10">
                    <Shield className="w-5 h-5 text-green-500" />
                  </div>
                  <h2 className="text-xl font-semibold text-foreground">2. Utilizare permisă</h2>
                </div>
                <div className="pl-11 space-y-3 text-muted-foreground">
                  <p>Te angajezi să:</p>
                  <ul className="list-disc pl-5 space-y-2">
                    <li>Folosești platforma cu bună-credință și pentru scopul ei educațional</li>
                    <li>Nu distribui conținut ofensator, hărțuitor sau ilegal</li>
                    <li>Nu încerci să identifici alți utilizatori anonimi</li>
                    <li>Respecti confidențialitatea conversațiilor</li>
                    <li>Nu folosești platforma pentru a hărțui sau intimida pe alții</li>
                  </ul>
                </div>
              </section>

              <section className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-amber-500/10">
                    <AlertTriangle className="w-5 h-5 text-amber-500" />
                  </div>
                  <h2 className="text-xl font-semibold text-foreground">3. Limitări importante</h2>
                </div>
                <div className="pl-11 space-y-3 text-muted-foreground">
                  <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl p-4 space-y-2">
                    <p className="font-medium text-foreground">YouMatter NU este:</p>
                    <ul className="list-disc pl-5 space-y-1">
                      <li>Un serviciu de urgență - în caz de pericol, sună la 112</li>
                      <li>Un înlocuitor pentru terapie profesională sau consiliere psihologică</li>
                      <li>Un serviciu medical sau de sănătate mintală</li>
                    </ul>
                  </div>
                  <p>
                    Dacă te afli într-o situație de urgență sau ai gânduri de auto-vătămare,
                    te rugăm să contactezi imediat un adult de încredere sau serviciile de urgență.
                  </p>
                </div>
              </section>

              <section className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-purple-500/10">
                    <Scale className="w-5 h-5 text-purple-500" />
                  </div>
                  <h2 className="text-xl font-semibold text-foreground">4. Proprietate intelectuală</h2>
                </div>
                <div className="pl-11 space-y-3 text-muted-foreground">
                  <p>
                    Tot conținutul platformei (texte, imagini, design, cod) este proprietatea YouMatter
                    și este protejat de legile privind drepturile de autor. Nu ai voie să copiezi,
                    distribui sau modifici conținutul fără acordul nostru scris.
                  </p>
                </div>
              </section>

              <section className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-red-500/10">
                    <Mail className="w-5 h-5 text-red-500" />
                  </div>
                  <h2 className="text-xl font-semibold text-foreground">5. Contact</h2>
                </div>
                <div className="pl-11 space-y-3 text-muted-foreground">
                  <p>
                    Pentru întrebări despre acești termeni, ne poți contacta la:
                  </p>
                  <div className="bg-muted/50 rounded-xl p-4">
                    <p><strong>Email:</strong> contact@youmatter.ro</p>
                  </div>
                </div>
              </section>

              <section className="bg-primary/5 border border-primary/20 rounded-xl p-5">
                <p className="text-sm text-foreground">
                  Prin crearea unui cont sau utilizarea platformei YouMatter, confirmi că ai citit,
                  înțeles și ești de acord cu acești Termeni și Condiții, precum și cu
                  Politica de Confidențialitate.
                </p>
              </section>
            </div>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
}
