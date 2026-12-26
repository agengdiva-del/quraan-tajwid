import fs from 'node:fs';
import path from 'node:path';

/**
 * Strips non-runtime reference attachments (like Turn-1 uploaded screenshots)
 * from dist/ so the packaged Android APK stays lightweight.
 */
const unusedDir = path.resolve(process.cwd(), 'dist/assets/aistudio');
if (fs.existsSync(unusedDir)) {
  fs.rmSync(unusedDir, { recursive: true, force: true });
  console.log('[apk:slim] Removed unused dist/assets/aistudio to shrink APK size.');
} else {
  console.log('[apk:slim] dist/assets/aistudio not present; nothing to remove.');
}
