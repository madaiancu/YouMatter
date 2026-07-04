import { motion } from 'framer-motion';
import { Layout } from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Smartphone,
  Instagram,
  MessageSquare,
  Shield,
  Camera,
  Lock,
  FileText,
  AlertTriangle,
  CheckCircle,
  ExternalLink,
  Copy,
  Ban
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Link } from 'react-router-dom';
import { Breadcrumbs } from '@/components/navigation/Breadcrumbs';
import { NextResource } from '@/components/navigation/NextResource';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 }
};

const platforms = [
  {
    name: "Instagram",
    icon: Instagram,
    color: "from-pink-500 to-purple-500",
    steps: [
      "Deschide profilul persoanei sau mesajul",
      "Apasa pe cele 3 puncte din colt",
      "Selecteaza Raporteaza sau Blocheaza",
      "Urmeaza pasii pentru a specifica motivul"
    ]
  },
  {
    name: "TikTok",
    icon: Smartphone,
    color: "from-gray-900 to-gray-700",
    steps: [
      "Tine apasat pe video sau comentariu",
      "Apasa Raporteaza",
      "Selecteaza categoria potrivita",
      "Adauga detalii suplimentare daca este nevoie"
    ]
  },
  {
    name: "WhatsApp",
    icon: MessageSquare,
    color: "from-green-500 to-green-600",
    steps: [
      "Deschide conversatia cu persoana",
      "Apasa pe numele persoanei in partea de sus",
      "Deruleaza in jos si selecteaza Raporteaza contact",
      "Poti alege sa si blochezi persoana"
    ]
  },
  {
    name: "Facebook",
    icon: Smartphone,
    color: "from-blue-600 to-blue-700",
    steps: [
      "Apasa pe cele 3 puncte de pe postare/comentariu",
      "Selecteaza Gaseste asistenta sau raporteaza",
      "Alege motivul raportarii",
      "Urmeaza instructiunile pentru finalizare"
    ]
  }
];

const privacySettings = [
  {
    platform: "Instagram",
    settings: [
      "Cont privat: Setări → Confidențialitate → Cont privat",
      "Restricții comentarii: Setări → Confidențialitate → Comentarii",
      "Filtrare mesaje: Setări → Confidențialitate → Mesaje → Filtre"
    ]
  },
  {
    platform: "TikTok",
    settings: [
      "Cont privat: Profil → Setări → Confidențialitate",
      "Cine poate comenta: Confidențialitate → Comentarii",
      "Filtrare comentarii: Confidențialitate → Filtre"
    ]
  },
  {
    platform: "WhatsApp",
    settings: [
      "Ultima vizualizare: Setări → Cont → Confidențialitate",
      "Poză profil: Confidențialitate → Poză de profil",
      "Blocare contacte: Setări → Cont → Confidențialitate → Contacte blocate"
    ]
  }
];

const evidenceSteps = [
  {
    title: "Fă screenshot",
    description: "Capturează imaginea cu data și ora vizibile",
    tip: "Pe telefon: butonul de pornire + volum sau alt shortcut",
    icon: Camera
  },
  {
    title: "Salvează link-urile",
    description: "Copiază URL-ul postării sau profilului",
    tip: "Link-urile pot fi șterse de agresor, dar le ai salvate",
    icon: Copy
  },
  {
    title: "Notează detaliile",
    description: "Scrie data, ora, ce s-a întâmplat",
    tip: "Include numele conturilor implicate",
    icon: FileText
  },
  {
    title: "Păstrează în siguranță",
    description: "Salvează dovezile într-un folder sau trimite-le pe email",
    tip: "Poți avea nevoie de ele pentru școală sau poliție",
    icon: Lock
  }
];

const legalInfo = [
  {
    title: "Hărțuire online",
    description: "Mesaje repetate cu scop de intimidare sau amenințare",
    legal: "Poate constitui infracțiune conform Codului Penal (art. 208)"
  },
  {
    title: "Difuzare imagini intime",
    description: "Distribuirea de fotografii sau videoclipuri intime fără consimțământ",
    legal: "Infracțiune pedepsită cu închisoare (Legea 196/2003)"
  },
  {
    title: "Amenințări",
    description: "Amenințări cu violența sau alte consecințe grave",
    legal: "Infracțiune pedepsită conform art. 206 Cod Penal"
  },
  {
    title: "Furt de identitate",
    description: "Crearea de conturi false în numele altcuiva",
    legal: "Poate constitui fals informatic și fraudă"
  }
];

export default function Cyberbullying() {
  const [copiedPlatform, setCopiedPlatform] = useState<string | null>(null);
  const { toast } = useToast();

  const copySettings = (platform: string, settings: string[]) => {
    const text = settings.join('\n');
    navigator.clipboard.writeText(text);
    setCopiedPlatform(platform);
    toast({
      title: "Copiat!",
      description: `Setările pentru ${platform} au fost copiate.`
    });
    setTimeout(() => setCopiedPlatform(null), 2000);
  };

  return (
    <Layout>
      <div className="min-h-screen py-12 px-4">
        <motion.div
          className="container mx-auto max-w-6xl"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <Breadcrumbs items={[
            { label: 'Resurse', href: '/resurse' },
            { label: 'Cyberbullying' }
          ]} />

          
          <motion.div variants={itemVariants} className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 mb-6">
              <Smartphone className="h-4 w-4" />
              <span className="text-sm font-medium">Cyberbullying</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              Protejează-te <span className="gradient-text">online</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Cyberbullying-ul poate fi la fel de dureros ca bullying-ul fizic.
              Află cum să te protejezi, să raportezi și să colectezi dovezi.
            </p>
          </motion.div>

          
          <motion.div variants={itemVariants} className="mb-16">
            <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border-blue-200 dark:border-blue-800">
              <CardContent className="pt-6">
                <h2 className="text-2xl font-bold mb-4">Ce este cyberbullying-ul?</h2>
                <p className="text-muted-foreground mb-6">
                  Cyberbullying-ul reprezintă folosirea tehnologiei (telefoane, rețele sociale, jocuri online)
                  pentru a hărțui, intimida sau răni pe cineva în mod repetat.
                </p>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <h3 className="font-semibold">Include:</h3>
                    <ul className="space-y-1 text-muted-foreground">
                      <li>• Mesaje și comentarii răutăcioase</li>
                      <li>• Răspândirea de zvonuri online</li>
                      <li>• Excluderea intenționată din grupuri</li>
                      <li>• Partajarea de imagini jenante</li>
                      <li>• Crearea de conturi false pentru a răni</li>
                    </ul>
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-semibold">E diferit pentru că:</h3>
                    <ul className="space-y-1 text-muted-foreground">
                      <li>• Poate avea loc 24/7, oriunde</li>
                      <li>• Se poate răspândi rapid la mulți oameni</li>
                      <li>• Poate fi anonim</li>
                      <li>• Conținutul poate rămâne permanent online</li>
                      <li>• E greu de scăpat de el</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          
          <motion.div variants={itemVariants} className="mb-16">
            <h2 className="text-3xl font-bold text-center mb-8">Cum să raportezi pe fiecare platformă</h2>
            <div className="grid md:grid-cols-2 gap-6">
              {platforms.map((platform, index) => (
                <motion.div key={platform.name} whileHover={{ y: -5 }}>
                  <Card className="h-full hover:shadow-lg transition-all overflow-hidden">
                    <div className={`h-2 bg-gradient-to-r ${platform.color}`} />
                    <CardHeader>
                      <CardTitle className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg bg-gradient-to-r ${platform.color}`}>
                          <platform.icon className="h-5 w-5 text-white" />
                        </div>
                        {platform.name}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ol className="space-y-2">
                        {platform.steps.map((step, stepIndex) => (
                          <li key={stepIndex} className="flex items-start gap-3">
                            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium text-primary">
                              {stepIndex + 1}
                            </span>
                            <span className="text-muted-foreground text-sm">{step}</span>
                          </li>
                        ))}
                      </ol>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>

          
          <motion.div variants={itemVariants} className="mb-16">
            <h2 className="text-3xl font-bold text-center mb-8">Setări de confidențialitate</h2>
            <div className="grid md:grid-cols-3 gap-6">
              {privacySettings.map((platform, index) => (
                <Card key={platform.platform} className="h-full">
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span className="flex items-center gap-2">
                        <Lock className="h-5 w-5 text-primary" />
                        {platform.platform}
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copySettings(platform.platform, platform.settings)}
                      >
                        {copiedPlatform === platform.platform ? (
                          <CheckCircle className="h-4 w-4 text-green-500" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3">
                      {platform.settings.map((setting, settingIndex) => (
                        <li key={settingIndex} className="flex items-start gap-2 text-sm text-muted-foreground">
                          <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                          <span>{setting}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              ))}
            </div>
          </motion.div>

          
          <motion.div variants={itemVariants} className="mb-16">
            <h2 className="text-3xl font-bold text-center mb-8">Cum să colectezi dovezi</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {evidenceSteps.map((step, index) => (
                <motion.div key={index} whileHover={{ y: -5 }}>
                  <Card className="h-full hover:shadow-lg transition-all">
                    <CardHeader className="pb-2">
                      <div className="w-12 h-12 rounded-xl gradient-bg flex items-center justify-center mb-3">
                        <step.icon className="h-6 w-6 text-primary-foreground" />
                      </div>
                      <CardTitle className="text-lg">{step.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground text-sm mb-3">{step.description}</p>
                      <p className="text-xs text-primary bg-primary/10 p-2 rounded-lg">
                        💡 {step.tip}
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>

          
          <motion.div variants={itemVariants} className="mb-16">
            <h2 className="text-3xl font-bold text-center mb-8">Când este ilegal</h2>
            <Card className="bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800">
              <CardContent className="pt-6">
                <div className="flex items-start gap-4 mb-6">
                  <AlertTriangle className="h-6 w-6 text-red-500 flex-shrink-0" />
                  <p className="text-red-700 dark:text-red-400">
                    În România, anumite forme de cyberbullying sunt infracțiuni.
                    Dacă te afli într-una din aceste situații, spune unui adult și consideră contactarea poliției.
                  </p>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  {legalInfo.map((info, index) => (
                    <div key={index} className="bg-white dark:bg-gray-800 rounded-lg p-4">
                      <div className="flex items-start gap-3">
                        <Ban className="h-5 w-5 text-red-500 flex-shrink-0 mt-1" />
                        <div>
                          <h4 className="font-semibold mb-1">{info.title}</h4>
                          <p className="text-sm text-muted-foreground mb-2">{info.description}</p>
                          <p className="text-xs text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/30 p-2 rounded">
                            ⚖️ {info.legal}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          
          <motion.div variants={itemVariants} className="mb-16">
            <Card className="gradient-bg text-primary-foreground">
              <CardContent className="pt-8 pb-8">
                <h2 className="text-2xl font-bold text-center mb-6">Acțiuni rapide</h2>
                <div className="grid md:grid-cols-3 gap-6 text-center">
                  <div className="space-y-2">
                    <div className="w-16 h-16 mx-auto rounded-full bg-white/20 flex items-center justify-center">
                      <Ban className="h-8 w-8" />
                    </div>
                    <h3 className="font-semibold">Blochează</h3>
                    <p className="text-sm opacity-90">Blochează persoana care te hărțuiește pe toate platformele</p>
                  </div>
                  <div className="space-y-2">
                    <div className="w-16 h-16 mx-auto rounded-full bg-white/20 flex items-center justify-center">
                      <Camera className="h-8 w-8" />
                    </div>
                    <h3 className="font-semibold">Documentează</h3>
                    <p className="text-sm opacity-90">Fă screenshot la tot ce se întâmplă înainte de a șterge</p>
                  </div>
                  <div className="space-y-2">
                    <div className="w-16 h-16 mx-auto rounded-full bg-white/20 flex items-center justify-center">
                      <Shield className="h-8 w-8" />
                    </div>
                    <h3 className="font-semibold">Raportează</h3>
                    <p className="text-sm opacity-90">Raportează la platformă și spune unui adult de încredere</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          
          <motion.div variants={itemVariants} className="text-center">
            <h2 className="text-2xl font-bold mb-4">Ai nevoie de ajutor cu cyberbullying?</h2>
            <p className="text-muted-foreground mb-6">
              Dacă ești victima cyberbullying-ului, nu ești singur/ă. Vorbește cu cineva.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/chat">
                <Button size="lg" className="gradient-bg shadow-soft">
                  <MessageSquare className="h-5 w-5 mr-2" />
                  Vorbește cu YouMatter
                </Button>
              </Link>
              <Link to="/get-help">
                <Button size="lg" variant="outline">
                  <ExternalLink className="h-5 w-5 mr-2" />
                  Resurse de urgență
                </Button>
              </Link>
            </div>
          </motion.div>

          <NextResource currentPath="/cyberbullying" />
        </motion.div>
      </div>
    </Layout>
  );
}
