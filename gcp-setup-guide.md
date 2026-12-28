# Firebase Hosting & Custom Domain (`dps.bobend.dk`)

Denne guide forklarer, hvordan du hoster DPS-simulatoren på **Firebase Hosting** under **`dps.bobend.dk`** med **Google Sign-In** og en e-mail-adgangsliste (uden Firestore eller anden database).

Når du åbner `simulator/index.html` lokalt eller kører tests, er login slået fra, så alt fortsat virker offline. Når du bygger til hosting (`npm run build:hosting`), genereres `dist/` med Google-login aktiveret.

---

## 1. Opret Firebase-projekt og slå Google Sign-In til

1. Gå til [Firebase Console](https://console.firebase.google.com/) og klik **"Create a project"** (fx `dps-simulator`).
2. Vælg **Authentication** i venstremenuen → **Get started** → fanen **Sign-in method** → aktivér **Google** og gem.
3. Gå til **Project settings** (tandhjulet) → **Your apps** → klik web-ikonet (`</>`) og registrér en webapp (fx `DPS Simulator`).
4. Kopiér `apiKey`, `authDomain`, `projectId` og `appId` fra den viste konfiguration.

*(Firestore og Cloud Storage behøver ikke at blive slået til.)*

---

## 2. Konfigurér `.env.local`

Kopiér [`.env.example`](.env.example) til `.env.local` i projektets rodmappe og udfyld værdierne:

```env
FIREBASE_API_KEY=AIzaSy...
FIREBASE_AUTH_DOMAIN=dit-dps-projekt-id.firebaseapp.com
FIREBASE_PROJECT_ID=dit-dps-projekt-id
FIREBASE_APP_ID=1:123456789:web:abcde...

# Komma-separerede Google-konti eller domæner (@eksempel.dk). Brug * for alle Google-konti.
FIREBASE_ALLOWED_EMAILS=dig@eksempel.dk,kollega@eksempel.dk
```

> **Sikkerhedsnote:** `tools/build-hosting.mjs` hasher adresserne i `FIREBASE_ALLOWED_EMAILS` med SHA-256, så rå e-mailadresser ikke ligger i klartekst i `dist/js/auth-config.js`. Da Firebase Hosting serverer statiske filer uden backend, fungerer login-porten som en klient-side adgangsbegrænsning foran simulatoren.

---

## 3. Tilknyt domænet `dps.bobend.dk`

1. Gå til **Hosting** i Firebase Console → **Get started** → **Add custom domain**.
2. Indtast **`dps.bobend.dk`**.
3. Opret de viste DNS-records hos din DNS-udbyder for `bobend.dk`:
   - **Type**: `A` (eller `TXT` til verifikation først, derefter `A` / `CNAME` som anvist)
   - **Name/Host**: `dps`
   - **Value/Target**: IP-adresserne fra Firebase
4. Firebase udsteder automatisk et gratis **SSL-certifikat (HTTPS)** til `dps.bobend.dk`.

---

## 4. Tilføj `dps.bobend.dk` til autoriserede login-domæner

1. Gå til Firebase Console → **Authentication** → **Settings** → **Authorized domains**.
2. Klik **Add domain** og tilføj **`dps.bobend.dk`**.

*(Uden dette trin afviser Google login på `dps.bobend.dk` med `auth/unauthorized-domain`.)*

---

## 5. Deploy manuelt fra terminalen

Installer Firebase CLI globalt (kun første gang) og log ind:

```bash
npm install -g firebase-tools
firebase login
```

Byg og deploy derefter med ét skript:

```bash
npm run deploy
```

Skriptet bygger først simulatoren og `dist/` med `tools/build-hosting.mjs` og kører derefter `firebase deploy --only hosting --project <FIREBASE_PROJECT_ID>`.

---

## 6. Automatisk deploy via GitHub Actions

Workflowet [`.github/workflows/firebase-deploy.yml`](.github/workflows/firebase-deploy.yml) deployer automatisk til Firebase Hosting ved push til `main`.

Kør opsætningsscriptet for at oprette en Service Account i Google Cloud og synkronisere både `GOOGLE_APPLICATION_CREDENTIALS` og variablerne fra `.env.local` som GitHub Secrets:

**Linux / macOS:**

```bash
chmod +x setup-firebase-sa.sh
./setup-firebase-sa.sh <dit-dps-projekt-id> --sync-env
```

**Windows (PowerShell):**

```powershell
.\setup-firebase-sa.ps1 -ProjectId <dit-dps-projekt-id> -SyncEnv
```

*(Uden `--sync-env` / `-SyncEnv` oprettes kun `GOOGLE_APPLICATION_CREDENTIALS`, og de øvrige fem `FIREBASE_*`-secrets sættes manuelt i GitHub under **Settings → Secrets and variables → Actions**.)*

### Opdatering af adgangslisten senere

- **Ved GitHub Actions:** Ret `FIREBASE_ALLOWED_EMAILS` under GitHub Secrets og kør workflowet **Deploy to Firebase Hosting** (eller push til `main`).
- **Lokalt:** Ret `FIREBASE_ALLOWED_EMAILS` i `.env.local` og kør `npm run deploy`.
