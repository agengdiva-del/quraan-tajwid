import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const androidDir = path.join(rootDir, 'android');
const resDir = path.join(androidDir, 'app', 'src', 'main', 'res');
const srcIconsDir = path.join(rootDir, 'resources', 'android');

if (!fs.existsSync(androidDir)) {
  console.error('[prepare-android] Folder android/ belum ada. Jalankan "npx cap add android" dulu.');
  process.exit(1);
}

// 1. Copy pre-generated royal-plum & gold launcher icons into all mipmap densities
const densities = ['mdpi', 'hdpi', 'xhdpi', 'xxhdpi', 'xxxhdpi'];
for (const density of densities) {
  const fromDir = path.join(srcIconsDir, `mipmap-${density}`);
  const toDir = path.join(resDir, `mipmap-${density}`);
  if (!fs.existsSync(fromDir)) continue;
  fs.mkdirSync(toDir, { recursive: true });
  for (const file of ['ic_launcher.png', 'ic_launcher_round.png', 'ic_launcher_foreground.png']) {
    const src = path.join(fromDir, file);
    if (fs.existsSync(src)) {
      fs.copyFileSync(src, path.join(toDir, file));
    }
  }
}
console.log('[prepare-android] Launcher icons copied (mdpi → xxxhdpi).');

// 2. Match adaptive icon background color to seamless royal plum canvas (#360A47)
const bgColorPath = path.join(srcIconsDir, 'bg_color.txt');
const bgHex = fs.existsSync(bgColorPath)
  ? fs.readFileSync(bgColorPath, 'utf8').trim() || '#360A47'
  : '#360A47';

const valuesDir = path.join(resDir, 'values');
fs.mkdirSync(valuesDir, { recursive: true });

fs.writeFileSync(
  path.join(valuesDir, 'ic_launcher_background.xml'),
  `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">${bgHex}</color>\n</resources>\n`,
  'utf8'
);

// 3. Ensure strings.xml carries the exact Indonesian app name
const stringsPath = path.join(valuesDir, 'strings.xml');
fs.writeFileSync(
  stringsPath,
  `<?xml version='1.0' encoding='utf-8'?>
<resources>
    <string name="app_name">EL ARJAWY AL-QURAN TAJWID</string>
    <string name="title_activity_main">EL ARJAWY AL-QURAN TAJWID</string>
    <string name="package_name">com.elarjawy.qurantajwid</string>
    <string name="custom_url_scheme">com.elarjawy.qurantajwid</string>
</resources>
`,
  'utf8'
);

// 4. Patch styles.xml window background & status/navigation bar colors for smooth launch
const stylesPath = path.join(valuesDir, 'styles.xml');
if (fs.existsSync(stylesPath)) {
  let styles = fs.readFileSync(stylesPath, 'utf8');
  if (!styles.includes('android:statusBarColor')) {
    styles = styles.replace(
      /(<style\s+name="AppTheme\.NoActionBar"[^>]*>[\s\S]*?)<\/style>/,
      `$1        <item name="android:windowBackground">${bgHex}</item>\n        <item name="android:statusBarColor">#431060</item>\n        <item name="android:navigationBarColor">#431060</item>\n    </style>`
    );
    fs.writeFileSync(stylesPath, styles, 'utf8');
    console.log('[prepare-android] Patched AppTheme.NoActionBar with royal plum bar colors.');
  }
}

// 5. Ensure INTERNET & ACCESS_NETWORK_STATE permissions in AndroidManifest.xml
const manifestPath = path.join(androidDir, 'app', 'src', 'main', 'AndroidManifest.xml');
if (fs.existsSync(manifestPath)) {
  let manifest = fs.readFileSync(manifestPath, 'utf8');
  if (!manifest.includes('android.permission.INTERNET')) {
    manifest = manifest.replace(
      '</manifest>',
      `    <uses-permission android:name="android.permission.INTERNET" />\n</manifest>`
    );
  }
  if (!manifest.includes('android.permission.ACCESS_NETWORK_STATE')) {
    manifest = manifest.replace(
      '</manifest>',
      `    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />\n</manifest>`
    );
  }
  fs.writeFileSync(manifestPath, manifest, 'utf8');
  console.log('[prepare-android] Verified AndroidManifest.xml permissions.');
}

// 6. Sync app versionName / versionCode from package.json & optional CI env var
const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));
const versionName = pkg.version || '1.0.0';
const versionCode = Number.parseInt(process.env.ANDROID_VERSION_CODE || '1', 10) || 1;
const gradlePath = path.join(androidDir, 'app', 'build.gradle');
if (fs.existsSync(gradlePath)) {
  let gradle = fs.readFileSync(gradlePath, 'utf8');
  gradle = gradle.replace(/versionCode\s+\d+/, `versionCode ${versionCode}`);
  gradle = gradle.replace(/versionName\s+["'][^"']+["']/, `versionName "${versionName}"`);

  // Optional release signing from GitHub Secrets (safe fallback if not provided)
  if (process.env.KEYSTORE_PATH && !gradle.includes('signingConfigs')) {
    const signingBlock = `    signingConfigs {
        release {
            storeFile file(System.getenv("KEYSTORE_PATH"))
            storePassword System.getenv("KEYSTORE_PASSWORD")
            keyAlias System.getenv("KEY_ALIAS")
            keyPassword System.getenv("KEY_PASSWORD")
        }
    }
`;
    gradle = gradle.replace(
      /(buildTypes\s*\{\s*release\s*\{)/,
      `${signingBlock}\n    $1\n            signingConfig signingConfigs.release`
    );
  }

  fs.writeFileSync(gradlePath, gradle, 'utf8');
  console.log(`[prepare-android] Synced version ${versionName} (${versionCode}).`);
}

console.log('[prepare-android] Android project ready for Gradle APK build.');
