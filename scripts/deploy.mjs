import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const run = (cmd, args) => execFileSync(cmd, args, { encoding: 'utf8' }).trim();
const commit = run('git', ['rev-parse', 'HEAD']);
if (run('git', ['branch', '--show-current']) !== 'main' || run('git', ['status', '--porcelain'])) {
  throw new Error('Deploy from a clean main checkout.');
}
if (run('git', ['ls-remote', 'origin', 'refs/heads/main']).split(/\s+/)[0] !== commit) {
  throw new Error('The local commit and origin/main must match.');
}
execFileSync('npm', ['run', 'verify'], { stdio: 'inherit' });
if (JSON.parse(readFileSync('dist/build-info.json', 'utf8')).commit !== commit) {
  throw new Error('Build does not match the intended commit.');
}

// Keep credentials out of the source tree, bundle, and build subprocesses.
const studio = JSON.parse(readFileSync('../website/wlkr.config.json', 'utf8'));
if (studio.zone !== 'wlkr.si' || !/^[a-f0-9]{32}$/.test(studio.account)) {
  throw new Error('Check the WLKR.SI account in the studio checkout.');
}
let token;
try {
  token = execFileSync(
    'op',
    [
      'item',
      'get',
      'Cloudflare API token (agents)',
      '--vault',
      'Agents',
      '--fields',
      'credential',
      '--reveal',
    ],
    {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    },
  ).trim();
} catch {
  throw new Error('Could not read the studio deployment credential.');
}
if (!token) throw new Error('Missing deployment credential.');
execFileSync('node_modules/.bin/wrangler', ['deploy', '--config', 'wrangler.jsonc', '--keep-vars'], {
  stdio: 'inherit',
  env: {
    ...process.env,
    WRANGLER_SEND_METRICS: 'false',
    CLOUDFLARE_ACCOUNT_ID: studio.account,
    CLOUDFLARE_API_TOKEN: token,
  },
});
