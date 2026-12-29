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

// 1. Copy pre-generated royal-plum & gold launcher icons into all mipmap densities (fail loudly if missing)
const densities = ['mdpi', 'hdpi', 'xhdpi', 'xxhdpi', 'xxxhdpi'];
const iconFiles = ['ic_launcher.png', 'ic_launcher_round.png', 'ic_launcher_foreground.png'];
let copiedIcons = 0;

for (const density of densities) {
  const fromDir = path.join(srcIconsDir, `mipmap-${density}`);
  const toDir = path.join(resDir, `mipmap-${density}`);
  if (!fs.existsSync(fromDir)) {
    throw new Error(`[prepare-android] Folder ikon tidak ditemukan: ${fromDir}`);
  }
  fs.mkdirSync(toDir, { recursive: true });
  for (const file of iconFiles) {
    const src = path.join(fromDir, file);
    if (!fs.existsSync(src)) {
      throw new Error(`[prepare-android] File ikon tidak ditemukan: ${src}`);
    }
    fs.copyFileSync(src, path.join(toDir, file));
    copiedIcons += 1;
  }
}
console.log(`[prepare-android] ${copiedIcons} launcher icons copied (mdpi → xxxhdpi).`);

// 2. Write Android Adaptive Icon XML descriptors (Android 8+)
const anyDpiDir = path.join(resDir, 'mipmap-anydpi-v26');
fs.mkdirSync(anyDpiDir, { recursive: true });
const adaptiveIconXml = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background" />
    <foreground android:drawable="@mipmap/ic_launcher_foreground" />
</adaptive-icon>
`;
fs.writeFileSync(path.join(anyDpiDir, 'ic_launcher.xml'), adaptiveIconXml, 'utf8');
fs.writeFileSync(path.join(anyDpiDir, 'ic_launcher_round.xml'), adaptiveIconXml, 'utf8');

// 3. Copy custom splash drawables & remove default Capacitor placeholder splashes
const bgColorPath = path.join(srcIconsDir, 'bg_color.txt');
const bgHex = fs.existsSync(bgColorPath)
  ? fs.readFileSync(bgColorPath, 'utf8').trim() || '#360A47'
  : '#360A47';

const drawableDir = path.join(resDir, 'drawable');
fs.mkdirSync(drawableDir, { recursive: true });

for (const splashFile of ['splash.png', 'ic_splash_logo.png']) {
  const srcSplash = path.join(srcIconsDir, 'drawable', splashFile);
  if (fs.existsSync(srcSplash)) {
    fs.copyFileSync(srcSplash, path.join(drawableDir, splashFile));
  }
}

// Remove orientation-specific default Capacitor splash placeholders so Android uses our single lightweight drawable/splash.png
for (const entry of fs.readdirSync(resDir, { withFileTypes: true })) {
  if (entry.isDirectory() && /^drawable-(port|land)-/.test(entry.name)) {
    const target = path.join(resDir, entry.name, 'splash.png');
    if (fs.existsSync(target)) {
      fs.unlinkSync(target);
    }
  }
}
console.log('[prepare-android] Custom splash logo drawables applied (redundant placeholders removed).');

// 4. Match adaptive icon background color to seamless royal plum canvas (#360A47)
const valuesDir = path.join(resDir, 'values');
fs.mkdirSync(valuesDir, { recursive: true });

fs.writeFileSync(
  path.join(valuesDir, 'ic_launcher_background.xml'),
  `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">${bgHex}</color>\n</resources>\n`,
  'utf8'
);

// 5. Ensure strings.xml carries the exact app name (escaped apostrophe for Android aapt2)
const stringsPath = path.join(valuesDir, 'strings.xml');
fs.writeFileSync(
  stringsPath,
  `<?xml version='1.0' encoding='utf-8'?>
<resources>
    <string name="app_name">elArjawy Qur\\'an Tajwid</string>
    <string name="title_activity_main">elArjawy Qur\\'an Tajwid</string>
    <string name="package_name">com.elarjawy.qurantajwid</string>
    <string name="custom_url_scheme">com.elarjawy.qurantajwid</string>
</resources>
`,
  'utf8'
);

// 6. Patch styles.xml window background & status/navigation bar colors for smooth launch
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

// 7. Configure Android 12+ native SplashScreen icon (API 31+)
const valuesV31Dir = path.join(resDir, 'values-v31');
fs.mkdirSync(valuesV31Dir, { recursive: true });
fs.writeFileSync(
  path.join(valuesV31Dir, 'styles.xml'),
  `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="AppTheme.NoActionBarLaunch" parent="Theme.SplashScreen">
        <item name="android:background">@drawable/splash</item>
        <item name="android:windowSplashScreenBackground">${bgHex}</item>
        <item name="android:windowSplashScreenAnimatedIcon">@drawable/ic_splash_logo</item>
        <item name="android:statusBarColor">#431060</item>
        <item name="android:navigationBarColor">#431060</item>
        <item name="postSplashScreenTheme">@style/AppTheme.NoActionBar</item>
    </style>
</resources>
`,
  'utf8'
);

// 8. Verify AndroidManifest.xml permissions and explicit launcher icon attributes
const manifestPath = path.join(androidDir, 'app', 'src', 'main', 'AndroidManifest.xml');
if (fs.existsSync(manifestPath)) {
  let manifest = fs.readFileSync(manifestPath, 'utf8');
  if (!manifest.includes('android:icon=')) {
    manifest = manifest.replace('<application', '<application android:icon="@mipmap/ic_launcher"');
  }
  if (!manifest.includes('android:roundIcon=')) {
    manifest = manifest.replace('<application', '<application android:roundIcon="@mipmap/ic_launcher_round"');
  }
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
  console.log('[prepare-android] Verified AndroidManifest.xml icons and permissions.');
}

// 9. Sync app versionName / versionCode from package.json & optional CI env var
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

console.log('[prepare-android] Android project ready with custom logo, adaptive icons, and splash screen.');
