// Bygger dist/ til Firebase Hosting med Google-login og hashet adgangsliste.
// Brug: node tools/build-hosting.mjs            (læser .env.local / .env / process.env)
//       node tools/build-hosting.mjs --no-auth  (bygger dist/ uden login til lokal prøve)
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const rod = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export function laesEnvFiler(base = rod) {
  const samlet = {};
  for (const fil of ['.env', '.env.local']) {
    const sti = join(base, fil);
    if (!existsSync(sti)) continue;
    for (const raaLinje of readFileSync(sti, 'utf8').split(/\r?\n/)) {
      const linje = raaLinje.trim();
      if (!linje || linje.startsWith('#')) continue;
      const eq = linje.indexOf('=');
      if (eq < 1) continue;
      const noegle = linje.slice(0, eq).trim();
      let vaerdi = linje.slice(eq + 1).trim();
      if (
        (vaerdi.startsWith('"') && vaerdi.endsWith('"')) ||
        (vaerdi.startsWith("'") && vaerdi.endsWith("'"))
      ) {
        vaerdi = vaerdi.slice(1, -1);
      }
      samlet[noegle] = vaerdi;
    }
  }
  return { ...samlet, ...process.env };
}

export function sha256Hex(tekst) {
  return createHash('sha256').update(tekst, 'utf8').digest('hex');
}

export function bygAuthConfig(env) {
  const paakraevet = [
    'FIREBASE_API_KEY',
    'FIREBASE_AUTH_DOMAIN',
    'FIREBASE_PROJECT_ID',
    'FIREBASE_APP_ID',
  ];
  const mangler = paakraevet.filter(k => !String(env[k] || '').trim());
  if (mangler.length) {
    throw new Error(
      `Mangler miljøvariabler til Firebase: ${mangler.join(', ')}.\n` +
        'Opret .env.local ud fra .env.example eller sæt dem som GitHub Secrets.'
    );
  }

  const raaListe = String(env.FIREBASE_ALLOWED_EMAILS || '').trim();
  if (!raaListe) {
    throw new Error(
      'Mangler FIREBASE_ALLOWED_EMAILS.\n' +
        'Angiv én eller flere komma-separerede e-mails (eller @domæne.dk), eller * for alle Google-konti.'
    );
  }

  const dele = raaListe
    .split(/[\s,;]+/)
    .map(x => x.trim().toLowerCase())
    .filter(Boolean);

  const allowAnyGoogleAccount = dele.includes('*');
  const allowedEmailHashes = [];
  const allowedDomainHashes = [];

  if (!allowAnyGoogleAccount) {
    for (const post of dele) {
      if (post.startsWith('@') && post.length > 3 && post.includes('.')) {
        allowedDomainHashes.push(sha256Hex(post));
      } else if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(post)) {
        allowedEmailHashes.push(sha256Hex(post));
      } else {
        throw new Error(`Ugyldig post i FIREBASE_ALLOWED_EMAILS: "${post}"`);
      }
    }
    if (!allowedEmailHashes.length && !allowedDomainHashes.length) {
      throw new Error('FIREBASE_ALLOWED_EMAILS indeholder ingen gyldige adresser.');
    }
  }

  return {
    apiKey: env.FIREBASE_API_KEY.trim(),
    authDomain: env.FIREBASE_AUTH_DOMAIN.trim(),
    projectId: env.FIREBASE_PROJECT_ID.trim(),
    appId: env.FIREBASE_APP_ID.trim(),
    allowAnyGoogleAccount,
    allowedEmailHashes: [...new Set(allowedEmailHashes)],
    allowedDomainHashes: [...new Set(allowedDomainHashes)],
  };
}

function hoved() {
  const udenAuth = process.argv.includes('--no-auth');
  const springDataOver = process.argv.includes('--skip-data');

  if (!springDataOver) {
    execFileSync(process.execPath, [join(rod, 'tools/build.mjs')], { stdio: 'inherit' });
  }

  const dist = join(rod, 'dist');
  rmSync(dist, { recursive: true, force: true });
  cpSync(join(rod, 'simulator'), dist, { recursive: true });

  const env = laesEnvFiler(rod);
  const config = udenAuth ? null : bygAuthConfig(env);

  writeFileSync(
    join(dist, 'js/auth-config.js'),
    `// Genereret af tools/build-hosting.mjs\nwindow.DPS_AUTH_CONFIG = ${JSON.stringify(config, null, 2)};\n`
  );

  if (config) {
    const adgang = config.allowAnyGoogleAccount
      ? 'alle verificerede Google-konti'
      : `${config.allowedEmailHashes.length} e-mail(s) og ${config.allowedDomainHashes.length} domæne(r)`;
    console.log(`Hosting-build klar i dist/ (projekt: ${config.projectId}, adgang: ${adgang}).`);
  } else {
    console.log('Hosting-build klar i dist/ (uden Google-login).');
  }
}

if (resolve(process.argv[1] || '') === fileURLToPath(import.meta.url)) {
  try {
    hoved();
  } catch (err) {
    console.error(`Fejl: ${err.message}`);
    process.exit(1);
  }
}
