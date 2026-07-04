# YouMatter

YouMatter este o aplicație web destinată sprijinirii adolescenților care se confruntă cu bullying sau cyberbullying.

## Funcționalități principale

- resurse educaționale despre bullying și cyberbullying;
- monitorizarea stării emoționale;
- teste și chestionare;
- raportarea situațiilor de bullying;
- chat;
- panou pentru consilier;
- analizarea mesajelor raportate cu ajutorul unui modul bazat pe BERT.

## Tehnologii utilizate

- React
- TypeScript
- Node.js
- PostgreSQL
- Python

## Instalare

Pentru instalarea dependențelor frontend:

```bash
npm install
```

Pentru instalarea dependențelor backend:

```bash
cd backend
npm install
```

Pentru modulul de detecție bullying:

```bash
cd bullying-detection
pip install -r requirements-bert.txt
```

## Compilare

Pentru frontend:

```bash
npm run build
```

Pentru backend:

```bash
cd backend
npm run build
```

## Lansarea aplicației

Pentru pornirea backend-ului:

```bash
cd backend
npm run dev
```

Pentru pornirea frontend-ului, din directorul principal al proiectului:

```bash
npm run dev
```

Aplicația va fi disponibilă local la:

```text
http://localhost:5173
```