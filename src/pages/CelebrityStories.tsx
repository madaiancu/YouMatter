import { motion } from 'framer-motion';
import { Layout } from '@/components/layout/Layout';
import { Breadcrumbs } from '@/components/navigation/Breadcrumbs';
import { NextResource } from '@/components/navigation/NextResource';
import { Star, Heart, Quote, ArrowRight } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
};

interface CelebrityStory {
  name: string;
  image: string;
  profession: string;
  story: string;
  quote: string;
  lesson: string;
}

const celebrityStories: CelebrityStory[] = [
  {
    name: "Selena Gomez",
    image: "/images/celebrities/selena-gomez.jpg",
    profession: "Cântăreață & Actriță",
    story: "Selena a fost criticată pe rețelele sociale pentru aspect, relații și sănătate. A vorbit deschis despre lupus, anxietate și presiunea publică, arătând că nu trebuie să te conformezi așteptărilor celorlalți.",
    quote: "Nu trebuie să fii ca toți ceilalți. Nu trebuie să te potrivești. Trebuie doar să fii tu.",
    lesson: "A învățat să-și accepte vulnerabilitățile și să le transforme în putere. Astăzi ajută milioane de tineri prin fundația sa."
  },
  {
    name: "Demi Lovato",
    image: "/images/celebrities/demi-lovato.jpg",
    profession: "Cântăreață & Activist",
    story: "Demi a fost hărțuită în școală pentru greutatea sa. Colegii o numeau 'grasă' și o excludeau din grupuri. A dezvoltat tulburări alimentare și s-a luptat cu depresia. Dar a găsit puterea să-și spună povestea.",
    quote: "Cicatricile tale te fac frumos. Prin luptele tale devii mai puternic.",
    lesson: "A transformat durerea în muzică și activism, devenind vocea a milioane de tineri care se luptă cu aceleași probleme."
  },
  {
    name: "Ed Sheeran",
    image: "/images/celebrities/ed-sheeran.jpg",
    profession: "Cântăreț & Compozitor",
    story: "Ed a fost hărțuit pentru părul roșu, ochelari și pentru că era 'ciudat'. Nu avea prieteni și petrecea pauzele singur. Muzica a devenit refugiul său - a învățat chitară și a început să compună.",
    quote: "Sunt ciudat, sunt un ciudat. Dar și tu ești. Toți suntem ciudați într-un fel.",
    lesson: "Tocmai 'ciudățeniile' sale l-au făcut unic. Astăzi este unul dintre cei mai de succes artiști din lume."
  },
  {
    name: "Lady Gaga",
    image: "/images/celebrities/lady-gaga.jpg",
    profession: "Cântăreață & Activist",
    story: "Stefani (Lady Gaga) a fost aruncată într-un coș de gunoi de colegii de liceu. O numeau urâtă, ciudată, nebună. Dar a refuzat să renunțe la visul ei de a face muzică.",
    quote: "Nu te lăsa intimidat să taci. Nu te lăsa convins să devii victimă. Nu accepta definiția pe care alții ți-o dau.",
    lesson: "A creat fundația Born This Way pentru a combate bullying-ul și a ajutat milioane de tineri să-și accepte unicitatea."
  },
  {
    name: "Taylor Swift",
    image: "/images/celebrities/taylor-swift.webp",
    profession: "Cântăreață & Compozitoare",
    story: "Taylor a fost exclusă și izolată în școală pentru că era 'prea înaltă', 'prea ciudată' și pentru că asculta muzică country. Nimeni nu voia să stea lângă ea la prânz.",
    quote: "Dacă ești destul de norocos să fii diferit, nu te schimba niciodată.",
    lesson: "A canalizat singurătatea în muzică. Acum are milioane de fani care o iubesc tocmai pentru autenticitatea ei."
  },
  {
    name: "Shawn Mendes",
    image: "/images/celebrities/shawn-mendes.jpg",
    profession: "Cântăreț",
    story: "La începutul carierei, Shawn a primit critici online pentru videoclipurile postate pe rețelele sociale. A continuat să creeze muzică și să rămână autentic, deși mulți îl descurajau.",
    quote: "Cel mai greu lucru este să fii tu însuți într-o lume care încearcă constant să te facă altcineva.",
    lesson: "Perseverența și autenticitatea l-au transformat dintr-un adolescent hărțuit într-o vedetă internațională."
  },
  {
    name: "Zendaya",
    image: "/images/celebrities/zendaya-new.jpg",
    profession: "Actriță & Model",
    story: "Zendaya a fost discriminată și hărțuită pentru culoarea pielii și pentru părul ei natural. A fost făcută să se simtă că nu aparține nicăieri.",
    quote: "Frumusețea începe în momentul în care decizi să fii tu însuți.",
    lesson: "A devenit un simbol al diversității și încurajează tinerii să-și celebreze diferențele în loc să le ascundă."
  },
  {
    name: "Justin Timberlake",
    image: "/images/celebrities/justin-timberlake.png",
    profession: "Cântăreț & Actor",
    story: "Justin a fost hărțuit pentru că era 'prea sensibil' și pentru că îi plăcea să cânte și să danseze - lucruri considerate 'de fete' de colegii săi.",
    quote: "Oamenii care te fac să te simți rău despre tine însuți sunt cei care se simt rău despre ei înșiși.",
    lesson: "A dovedit că sensibilitatea și talentul artistic sunt superputeri, nu slăbiciuni."
  }
];

export default function CelebrityStories() {
  const breadcrumbItems = [
    { label: 'Resurse', href: '/resurse' },
    { label: 'Povești Inspiraționale', href: '/povesti-vedete' }
  ];

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-b from-background via-background to-muted/20">
        <div className="container mx-auto px-4 py-8">
          <Breadcrumbs items={breadcrumbItems} />

          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-12"
          >
            <motion.div variants={itemVariants} className="text-center max-w-4xl mx-auto pt-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary mb-6">
                <Star className="h-4 w-4" />
                <span className="text-sm font-medium">Povești Reale de Succes</span>
              </div>
              <h1 className="text-4xl md:text-5xl font-bold mb-6">
                Vedete Care Au <span className="gradient-text">Depășit Bullying-ul</span>
              </h1>
              <p className="text-xl text-muted-foreground leading-relaxed">
                Aceste celebrități au trecut prin aceleași experiențe ca tine. Au fost hărțuite,
                excluse și făcute să se simtă nedemne. Dar au găsit puterea să continue - și au reușit.
              </p>
            </motion.div>

            <motion.div variants={itemVariants}>
              <Card className="bg-gradient-to-r from-primary/10 via-primary/5 to-accent/10 border-primary/20">
                <CardContent className="p-6 md:p-8 text-center">
                  <Heart className="h-10 w-10 text-primary mx-auto mb-4" />
                  <p className="text-lg md:text-xl font-medium text-foreground">
                    Mulți oameni cunoscuți au trecut prin bullying. Poveștile lor arată că situația se poate schimba.
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div variants={itemVariants} className="grid gap-8 md:grid-cols-2">
              {celebrityStories.map((celebrity, index) => (
                <motion.div
                  key={celebrity.name}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1, duration: 0.5 }}
                >
                  <Card className="h-full overflow-hidden hover:shadow-xl transition-all duration-300 group border-border/50 hover:border-primary/30">
                    <CardContent className="p-0">
                      <div className="relative h-48 bg-gradient-to-br from-primary/20 to-accent/20 overflow-hidden">
                        <img
                          src={celebrity.image}
                          alt={celebrity.name}
                          className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent" />
                        <div className="absolute bottom-4 left-4 right-4">
                          <h3 className="text-2xl font-bold text-foreground">{celebrity.name}</h3>
                          <p className="text-sm text-muted-foreground">{celebrity.profession}</p>
                        </div>
                      </div>

                      <div className="p-6 space-y-4">
                        <p className="text-muted-foreground leading-relaxed">
                          {celebrity.story}
                        </p>

                        <div className="relative pl-4 border-l-2 border-primary/50 bg-muted/30 p-4 rounded-r-lg">
                          <Quote className="absolute -top-2 -left-3 h-6 w-6 text-primary bg-background rounded-full p-1" />
                          <p className="text-foreground italic font-medium">
                            "{celebrity.quote}"
                          </p>
                        </div>

                        <div className="flex items-start gap-3 pt-2">
                          <ArrowRight className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                          <p className="text-sm text-muted-foreground">
                            <span className="font-semibold text-foreground">Ce a învățat: </span>
                            {celebrity.lesson}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>

            <motion.div variants={itemVariants}>
              <Card className="bg-gradient-to-r from-accent/10 via-primary/10 to-accent/10 border-none">
                <CardContent className="p-8 text-center space-y-4">
                  <h2 className="text-2xl font-bold text-foreground">
                    Nu ești singur în asta
                  </h2>
                  <p className="text-muted-foreground max-w-2xl mx-auto">
                    Dacă treci prin bullying acum, merită să ceri ajutor. Poți începe cu un mesaj aici
                    sau poți explora resursele educaționale.
                  </p>
                  <div className="flex flex-wrap justify-center gap-4 pt-4">
                    <a
                      href="/chat"
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-full gradient-bg text-primary-foreground font-medium hover:opacity-90 transition-opacity"
                    >
                      <Heart className="h-5 w-5" />
                      Vorbește cu Cineva
                    </a>
                    <a
                      href="/resurse"
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-muted text-foreground font-medium hover:bg-muted/80 transition-colors"
                    >
                      Descoperă Mai Multe Resurse
                    </a>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div variants={itemVariants}>
              <NextResource currentPath="/povesti-vedete" />
            </motion.div>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
}
