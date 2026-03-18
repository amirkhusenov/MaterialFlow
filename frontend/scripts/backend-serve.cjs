const fs = require('node:fs');
const path = require('node:path');
const { spawn, spawnSync } = require('node:child_process');

function canRun(binary) {
  const result = spawnSync(binary, ['-v'], {
    stdio: 'ignore',
    shell: false,
  });

  return !result.error && result.status === 0;
}

function getWingetPhpCandidates() {
  const localAppData = process.env.LOCALAPPDATA;

  if (!localAppData) {
    return [];
  }

  const packagesDir = path.join(localAppData, 'Microsoft', 'WinGet', 'Packages');

  if (!fs.existsSync(packagesDir)) {
    return [];
  }

  const dirs = fs
    .readdirSync(packagesDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name.startsWith('PHP.PHP.'))
    .map((entry) => path.join(packagesDir, entry.name, 'php.exe'))
    .filter((candidate) => fs.existsSync(candidate));

  return dirs;
}

function findPhpBinary() {
  const staticCandidates = [
    process.env.PHP_BIN,
    'php',
    path.join('C:\\', 'php', 'php.exe'),
    path.join('C:\\', 'xampp', 'php', 'php.exe'),
    path.join('C:\\', 'laragon', 'bin', 'php', 'php.exe'),
  ].filter(Boolean);

  const candidates = [...staticCandidates, ...getWingetPhpCandidates()];

  for (const candidate of candidates) {
    if (candidate.endsWith('.exe') && !fs.existsSync(candidate)) {
      continue;
    }

    if (canRun(candidate)) {
      return candidate;
    }
  }

  return null;
}

const phpBin = findPhpBinary();

if (!phpBin) {
  console.error('PHP не найден. Установите его:');
  console.error(
    'winget install --id PHP.PHP.8.3 --source winget --accept-package-agreements --accept-source-agreements',
  );
  process.exit(1);
}

const backendDir = path.resolve(__dirname, '..', '..', 'backend');
const vendorAutoload = path.join(backendDir, 'vendor', 'autoload.php');

if (!fs.existsSync(vendorAutoload)) {
  console.error('В backend отсутствуют зависимости composer (нет vendor/autoload.php).');
  console.error('Выполните в папке backend:');
  console.error(`"${phpBin}" composer.phar install`);
  console.error('или установите Composer и запустите: composer install');
  process.exit(1);
}

const child = spawn(phpBin, ['-S', '127.0.0.1:8000', '-t', 'public', 'server.php'], {
  cwd: backendDir,
  stdio: 'inherit',
  shell: false,
});

child.on('exit', (code) => {
  process.exit(code ?? 0);
});

child.on('error', (error) => {
  console.error('Не удалось запустить Laravel backend:', error.message);
  process.exit(1);
});
