// Bygger dist/ og deployer til Firebase Hosting.
// Brug: node tools/deploy.mjs [--non-interactive]
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { laesEnvFiler, rod } from './build-hosting.mjs';

const env = laesEnvFiler(rod);
const projectId = String(env.FIREBASE_PROJECT_ID || '').trim();

if (!projectId) {
  console.error(
    'Fejl: FIREBASE_PROJECT_ID mangler. Udfyld .env.local (se .env.example) eller sæt miljøvariablen.'
  );
  process.exit(1);
}

execFileSync(process.execPath, [join(rod, 'tools/build-hosting.mjs')], {
  stdio: 'inherit',
  env,
});

const ekstra = process.argv.slice(2);
const firebaseCmd = process.platform === 'win32' ? 'firebase.cmd' : 'firebase';

execFileSync(firebaseCmd, ['deploy', '--only', 'hosting', '--project', projectId, ...ekstra], {
  stdio: 'inherit',
  cwd: rod,
  env,
});
