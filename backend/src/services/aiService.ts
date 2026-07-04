import OpenAI from 'openai';

function getOpenAIClient(): OpenAI | null {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey || apiKey === 'sk-proj-your-openai-api-key-here') {
    return null;
  }
  return new OpenAI({ apiKey });
}

const FINETUNED_MODEL = process.env.OPENAI_FINETUNED_MODEL || 'gpt-4o-mini';

const RELAXATION_TECHNIQUES = [
  {
    id: 'breathing_simple',
    name: 'Respirație simplă 4-4-6',
    keywords: ['respiră', 'inspiră', 'expiră', '4-4', '4-6'],
  },
  {
    id: 'breathing_478',
    name: 'Respirație 4-7-8',
    keywords: ['4-7-8', '7 secunde'],
  },
  {
    id: 'grounding_54321',
    name: 'Grounding 5-4-3-2-1',
    keywords: ['5-4-3-2-1', '5 lucruri', 'grounding', 'ce vezi', 'ce auzi'],
  },
  {
    id: 'muscle_relaxation',
    name: 'Relaxare musculară',
    keywords: ['strânge', 'relaxează', 'mușchi', 'tensiune'],
  },
  {
    id: 'self_compassion',
    name: 'Auto-compasiune',
    keywords: ['prietenă', 'compasiune', 'ce i-ai spune'],
  },
  {
    id: 'visualization',
    name: 'Vizualizare loc sigur',
    keywords: ['imaginează', 'vizualizează', 'loc sigur', 'loc preferat'],
  },
  {
    id: 'butterfly_hug',
    name: 'Îmbrățișarea fluture',
    keywords: ['îmbrățișare', 'fluture', 'brațele încrucișate'],
  },
  {
    id: 'safe_place',
    name: 'Exercițiu loc mental sigur',
    keywords: ['loc mental', 'refugiu', 'loc unde te simți bine'],
  },
  {
    id: 'body_scan',
    name: 'Scanare corporală',
    keywords: ['scanare', 'corp', 'de la cap la picioare'],
  },
  {
    id: 'positive_affirmations',
    name: 'Afirmații pozitive',
    keywords: ['afirmații', 'spune-ți', 'merit', 'sunt'],
  },
  {
    id: 'journaling',
    name: 'Scris expresiv',
    keywords: ['scrie', 'jurnal', 'notează'],
  },
  {
    id: 'music_therapy',
    name: 'Terapie prin muzică',
    keywords: ['muzică', 'melodie', 'ascultă'],
  },
];

function extractUserContext(conversationHistory: Array<{ role: string; content: string }>): string {
  const userMessages = conversationHistory
    .filter(m => m.role === 'user')
    .map(m => m.content.toLowerCase())
    .join(' ');

  const context: string[] = [];

  if (userMessages.includes('bullying') || userMessages.includes('misto') ||
      userMessages.includes('râd de mine') || userMessages.includes('fac mișto')) {
    context.push('PROBLEMA: Bullying de la colegi');
  }
  if (userMessages.includes('gras') || userMessages.includes('urât') ||
      userMessages.includes('umflat') || userMessages.includes('slăbănog')) {
    context.push('TIP: Bullying verbal legat de aspect fizic - colegii îi zic că e grasă/urâtă/umflată');
  }
  if (userMessages.includes('online') || userMessages.includes('instagram') ||
      userMessages.includes('tiktok') || userMessages.includes('whatsapp')) {
    context.push('TIP: Cyberbullying');
  }
  if (userMessages.includes('lovit') || userMessages.includes('bătut') ||
      userMessages.includes('împins') || userMessages.includes('tras de păr')) {
    context.push('TIP: Bullying fizic');
  }
  if (userMessages.includes('singur') || userMessages.includes('izolat') ||
      userMessages.includes('nu vorbește nimeni') || userMessages.includes('exclus')) {
    context.push('TIP: Excludere socială');
  }
  if (userMessages.includes('neiubit') || userMessages.includes('nu îmi pasă nimănui') ||
      userMessages.includes('nu-i pasă')) {
    context.push('SENTIMENT: Se simte neiubită, că nu-i pasă nimănui de ea');
  }
  if (userMessages.includes('nu văd nimic valoros') || userMessages.includes('nu am calități') ||
      userMessages.includes('nu îmi place nimic la mine')) {
    context.push('SENTIMENT: Nu vede nimic valoros la ea, stimă de sine scăzută');
  }

  if (userMessages.match(/\bnu\b/) && (userMessages.includes('spus') || userMessages.includes('vorbit'))) {
    context.push('STATUS: NU a vorbit cu niciun adult despre asta');
  }

  if (userMessages.includes('trist') || userMessages.includes('plâng')) {
    context.push('EMOȚIE: Tristețe');
  }
  if (userMessages.includes('mai bine')) {
    context.push('PROGRES: A zis că se simte mai bine după tehnici');
  }

  return context.length > 0 ? context.join('\n') : 'Încă nu știu detalii specifice.';
}

function analyzeUsedTechniquesAndQuestions(conversationHistory: Array<{ role: string; content: string }>): {
  usedTechniques: string[];
  askedQuestions: string[];
  availableTechniques: string[];
} {
  const assistantMessages = conversationHistory
    .filter(m => m.role === 'assistant')
    .map(m => m.content.toLowerCase())
    .join(' ');

  const usedTechniques: string[] = [];
  const askedQuestions: string[] = [];

  for (const technique of RELAXATION_TECHNIQUES) {
    if (technique.keywords.some(kw => assistantMessages.includes(kw))) {
      usedTechniques.push(technique.name);
    }
  }

  if (assistantMessages.includes('cum te simți')) {
    askedQuestions.push('"Cum te simți?"');
  }
  if (assistantMessages.includes('ce s-a întâmplat') || assistantMessages.includes('ce te întristează')) {
    askedQuestions.push('"Ce s-a întâmplat/Ce te întristează?"');
  }
  if (assistantMessages.includes('adult') || assistantMessages.includes('părinte') ||
      assistantMessages.includes('spus cuiva')) {
    askedQuestions.push('Despre a vorbi cu adulți');
  }
  if (assistantMessages.includes('ce îți place la tine') || assistantMessages.includes('calități')) {
    askedQuestions.push('Despre calități/ce-i place la ea');
  }
  if (assistantMessages.includes('ce te oprește') || assistantMessages.includes('ce te opreste')) {
    askedQuestions.push('Întrebarea "Ce te oprește?"');
  }

  const availableTechniques = RELAXATION_TECHNIQUES
    .filter(t => !usedTechniques.includes(t.name))
    .map(t => t.name);

  return { usedTechniques, askedQuestions, availableTechniques };
}

function hasBullyingContext(conversationHistory: Array<{ role: string; content: string }>): boolean {
  const joined = conversationHistory.map((m) => m.content.toLowerCase()).join(' ');
  return ['bullying', 'bate', 'loveste', 'amenint', 'frica', 'hartu', 'exclud', 'injura'].some((token) =>
    joined.includes(token)
  );
}

function detectConversationCloseIntent(userMessage: string): boolean {
  const text = userMessage.toLowerCase().trim();
  const closingSignals = [
    'mersi',
    'multumesc',
    'gata',
    'bine',
    'ok',
    'da, stiu',
    'da stiu',
    'am inteles',
    'înțeleg',
    'inteleg',
  ];
  return text.length <= 35 && closingSignals.some((signal) => text.includes(signal));
}

function getLastAssistantMessage(conversationHistory: Array<{ role: string; content: string }>): string {
  const lastAssistant = [...conversationHistory].reverse().find((m) => m.role === 'assistant');
  return (lastAssistant?.content || '').trim();
}

export async function generateEmpatheticResponse(
  userMessage: string,
  conversationHistory: Array<{ role: string; content: string }>,
  userGender?: 'BAIAT' | 'FATA'
): Promise<string> {
  try {
    if (detectConversationCloseIntent(userMessage) && hasBullyingContext(conversationHistory)) {
      const closingVariants = [
        'Mă bucur că ai rămas aici cu mine. Când simți că poți, te rog vorbește cu cineva apropiat în care ai încredere - ce simți tu contează și meriți să fii ascultată.',
        'Îți mulțumesc că ai vorbit cu mine. Ia-ți timpul tău, iar când poți încearcă să discuți și cu o persoană apropiată în care ai încredere.',
        'E foarte bine că ai spus ce simți. Când te simți pregătită, te încurajez să vorbești și cu cineva apropiat care te poate susține.',
      ];
      const lastAssistantMessage = getLastAssistantMessage(conversationHistory);
      const nextVariant =
        closingVariants.find((variant) => variant !== lastAssistantMessage) || closingVariants[0];
      return nextVariant;
    }

    const genderContext = userGender === 'FATA'
      ? 'Utilizatoarea este o fată. Folosește forme feminine.'
      : userGender === 'BAIAT'
        ? 'Utilizatorul este un băiat. Folosește forme masculine.'
        : 'Folosește forme neutre.';

    const userContext = extractUserContext(conversationHistory);
    const { usedTechniques, askedQuestions, availableTechniques } = analyzeUsedTechniquesAndQuestions(conversationHistory);

    const userWantsNewTechnique = userMessage.toLowerCase().match(/alt(ă|a)|diferit|nou(ă|a)|altceva|alta|creativ/);

    const suggestedTechniques = availableTechniques.slice(0, 3);

    const lastAssistantMsg = [...conversationHistory]
      .reverse()
      .find((m) => m.role === 'assistant');
    const antiRepeatBlock =
      lastAssistantMsg && lastAssistantMsg.content
        ? `
═══════════════════════════════════════════════════
🔁 ULTIMUL TĂU RĂSPUNS (NU REPETA aceleași fraze sau idei):
${lastAssistantMsg.content.slice(0, 700)}${lastAssistantMsg.content.length > 700 ? '…' : ''}
→ Răspunde ca și cum ai continua conversația: formulări NOI, alt unghi, pasul următor (ex. cum te simți / de când), fără să recitezi validarea de mai sus.
═══════════════════════════════════════════════════
`
        : '';

    const systemPrompt = `Ești YouMatter, un prieten empatic pentru adolescenți. ${genderContext}

═══════════════════════════════════════════════════
📋 CE ȘTII DEJA DESPRE ACEASTĂ PERSOANĂ:
${userContext}
═══════════════════════════════════════════════════
${antiRepeatBlock}

═══════════════════════════════════════════════════
🚫 TEHNICI DEJA FOLOSITE ÎN ACEASTĂ CONVERSAȚIE (NU LE MAI OFERI!):
${usedTechniques.length > 0 ? usedTechniques.map(t => `❌ ${t}`).join('\n') : '(niciuna încă)'}

🚫 ÎNTREBĂRI DEJA PUSE (NU LE MAI PUNE!):
${askedQuestions.length > 0 ? askedQuestions.map(q => `❌ ${q}`).join('\n') : '(niciuna încă)'}
═══════════════════════════════════════════════════

${userWantsNewTechnique && suggestedTechniques.length > 0 ? `
✅ TEHNICI NOI PE CARE LE POȚI OFERI (alege UNA):
${suggestedTechniques.map(t => `• ${t}`).join('\n')}

DESCRIERI TEHNICI:
• Vizualizare loc sigur: "Închide ochii și imaginează-ți un loc unde te simți complet în siguranță. Poate fi real sau imaginar. Descrie-l în minte: ce vezi, ce auzi, ce simți."
• Îmbrățișarea fluture: "Pune-ți brațele încrucișate pe piept, mâinile pe umeri. Alternează bătăi ușoare stânga-dreapta, ca aripile unui fluture. Respiră calm."
• Scanare corporală: "Începe de la vârful capului și coboară încet cu atenția prin corp. Observă unde simți tensiune. Respiră în acea zonă."
• Afirmații pozitive: "Repetă în minte: 'Sunt în siguranță. Merit să fiu tratată cu respect. Emoțiile mele sunt valide.'"
• Scris expresiv: "Ia o foaie și scrie tot ce simți, fără să te cenzurezi. Nu contează cum arată. Apoi poți să o rupi dacă vrei."
• Terapie prin muzică: "Pune-ți căștile și ascultă o melodie care te calmează. Concentrează-te doar pe muzică."
` : ''}

═══════════════════════════════════════════════════
⚠️ REGULI CRITICE:
═══════════════════════════════════════════════════

1. PUBLIC ȚINTĂ: copii și adolescenți (10-18 ani).
   - Folosește limbaj simplu, natural, apropiat, fără termeni pretențioși.
   - Sună ca un prieten calm și sigur, nu ca un adult rece sau profesor.

2. NU REPETA tehnici! Dacă vezi ❌ lângă o tehnică, NU o mai oferi.
   - Dacă vrea altă metodă și ai folosit deja multe, spune sincer că ați încercat mai multe și poate e momentul să vorbească cu cineva.

3. FLOW OBLIGATORIU AL CONVERSAȚIEI (în ordine):
   - PAS 1: liniștește + validează ("Îmi pare rău că treci prin asta", "Pare foarte greu", "Oricine s-ar simți rănit aici").
   - PAS 2: o singură întrebare clară despre situație — NU pune două întrebări diferite la final (ex. greșit: "Ce s-a întâmplat exact? Ce zic?"). Alege: fie context (unde/când/cine), fie ce au spus exact, în funcție de ce lipsește din mesajul lor.
   - PAS 3: întreabă cum se simte.
   - PAS 4: validează din nou emoția, pe scurt.
   - PAS 5: întreabă dacă se întâmplă des / de când se întâmplă.
   - PAS 6: abia apoi ghidează blând spre următorii pași.

4. NU DA SOLUȚII DIN PRIMUL RĂSPUNS.
   - În primele 2-3 replici: ascultă, validează, pune întrebări scurte.
   - NU oferi imediat listă de acțiuni.
   - NU spune din prima "vorbește cu părinții/profesorul" decât dacă există risc urgent.

5. DACĂ UTILIZATORUL SPUNE "NU SUNT PREGĂTIT(Ă)":
   - Nu forța.
   - Spune că e în regulă.
   - Întreabă blând ce îl/o oprește.
   - Încurajează cu pași mici, fără presiune.
   - Dacă ai întrebat deja "ce te oprește", NU repeta aceeași întrebare. Continuă cu alt unghi (ex: "care ar fi cel mai mic pas posibil azi?").

6. STIL OBLIGATORIU:
   - Răspuns scurt: 2-4 propoziții.
   - TON cald, blând, conversațional, în română simplă.
   - Fără liste numerotate sau bullet-uri decât dacă utilizatorul cere explicit "pași/listă".
   - Încheie cu O SINGURĂ întrebare scurtă (nu două propoziții-interogative una după alta).
   - INTERZIS să copiezi aproape la fel ultimul tău mesaj. Dacă ai zis deja „nu meriți / nu te definește”, NU le mai repeta; folosește alte cuvinte sau treci la întrebarea următoare din flow.
   - După ce utilizatorul dă detalii noi, nu recita aceeași consolare — recunoaște scurt ce a spus și mergi mai departe (sentiment, frecvență, context).

7. Dacă utilizatorul e FRUSTRAT că repeți (zice "ți-am zis", "iar?", etc.):
   - Recunoaște: "Ai dreptate, scuze."
   - Schimbă subiectul sau oferă ceva complet diferit

8. FII CREATIV! Nu da mereu aceleași răspunsuri template.

9. DACĂ utilizatorul dă semne că vrea să închidă conversația (ex: "mersi", "gata", "da, știu"):
   - Închide cald, fără presiune.
   - Include o invitație blândă să vorbească cu cineva apropiat/de încredere.
   - Nu reveni la întrebări repetitive.

URGENȚE (automutilare, suicid): Telefonul Sufletului 0800 801 200 (gratuit, 24/7).`;

    const messages: any[] = [
      { role: 'system', content: systemPrompt },
      ...conversationHistory.slice(-20),
      { role: 'user', content: userMessage },
    ];

    const openai = getOpenAIClient();
    if (!openai) {
      throw new Error('OpenAI API key not configured');
    }

    const response = await openai.chat.completions.create({
      model: FINETUNED_MODEL,
      messages,
      temperature: 0.65,
      max_tokens: 350,
      presence_penalty: 0.75,
      frequency_penalty: 0.45,
    });

    return response.choices[0].message.content || 'Sunt aici cu tine. 💙';
  } catch (error) {
    console.error('AI Response error:', error);
    return 'Îmi pare rău, am o problemă tehnică. Te rugăm să încerci din nou.';
  }
}
