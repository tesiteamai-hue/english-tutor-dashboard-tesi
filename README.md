# 🎓 English Tutor Dashboard

Dashboard personale per studenti di inglese con AI integrata.

---

## ✅ Setup su Replit (passo dopo passo)

### 1. Importa il progetto
- Vai su [replit.com](https://replit.com) → **Create Repl** → **Import from GitHub** (o usa "Upload folder")
- Scegli template **Node.js** se chiesto

### 2. Configura Supabase (database + auth gratuito)
1. Vai su [supabase.com](https://supabase.com) → crea un nuovo progetto
2. Nel menu laterale → **SQL Editor** → incolla il contenuto di `supabase-schema.sql` → esegui
3. Vai in **Settings → API** e copia:
   - `Project URL` → sarà `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public key` → sarà `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role secret key` → sarà `SUPABASE_SERVICE_ROLE_KEY`

### 3. Ottieni la Claude API key
1. Vai su [console.anthropic.com](https://console.anthropic.com)
2. **API Keys** → crea una nuova chiave
3. Sarà `ANTHROPIC_API_KEY`

### 4. Configura le variabili d'ambiente su Replit
Nel pannello **Secrets** (🔒) di Replit, aggiungi:
```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
ANTHROPIC_API_KEY=sk-ant-...
WEBHOOK_SECRET=una_stringa_segreta_a_tua_scelta
```

### 5. Installa e avvia
Nel terminale Replit:
```bash
npm install
npm run dev
```

---

## 🔗 Configurare Make.com (webhook)

Nel tuo scenario Make esistente, dopo aver salvato su Google Drive aggiungi:

**Modulo: HTTP → Make a Request**
- URL: `https://[tuo-replit-url]/api/webhook`
- Method: `POST`
- Headers: `x-webhook-secret: [la tua WEBHOOK_SECRET]`
- Body (JSON):
```json
{
  "user_email": "email dell'utente",
  "lesson_date": "{{now}}",
  "duration_minutes": 30,
  "topic": "argomento lezione",
  "transcript": "trascritto completo GPT",
  "raw_report": "report grezzo",
  "google_drive_url": "link al file Drive"
}
```

---

## 🏗️ Struttura del progetto

```
english-tutor-dashboard/
├── app/
│   ├── page.tsx              # Login / Signup
│   ├── dashboard/page.tsx    # Dashboard principale (4 sezioni)
│   └── api/webhook/route.ts  # Endpoint per Make.com
├── lib/
│   ├── supabase.ts           # Client Supabase + tipi
│   └── mockData.ts           # Dati demo
├── supabase-schema.sql       # Schema DB da incollare in Supabase
└── .env.local.example        # Template variabili d'ambiente
```

---

## 📊 Funzionalità

| Sezione | Cosa mostra |
|---|---|
| **Panoramica** | Stats, score ultima lezione, grafici progressi, link rapidi |
| **Lezioni** | Lista report con dettagli, score, punti forza/deboli, link Drive |
| **Suggerimenti** | Consigli AI personalizzati, spuntabili come completati |
| **Esercizi** | Multiple choice, fill in the blank, writing con AI feedback |

---

## 🚀 Per andare in produzione

1. Su Replit usa **Deployments** → **Reserved VM** per tenerlo sempre online
2. Oppure esporta su Vercel: `vercel deploy` (gratuito)
3. Configura un dominio custom da Supabase Auth Settings
