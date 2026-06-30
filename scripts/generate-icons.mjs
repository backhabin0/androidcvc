/**
 * 아이콘 PNG 생성 스크립트
 * 실행: node scripts/generate-icons.mjs
 *
 * canvas 모듈이 없는 경우 수동으로 아이콘을 만들어야 합니다.
 * 또는 https://realfavicongenerator.net/ 에서 생성 가능합니다.
 */
import { createCanvas } from 'canvas';
import { writeFileSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const iconsDir = join(__dirname, '../public/icons');
mkdirSync(iconsDir, { recursive: true });

function createIcon(size) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');

  // 배경
  const radius = size * 0.167;
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.roundRect(0, 0, size, size, radius);
  ctx.fill();

  // 외부 원
  ctx.strokeStyle = '#3b82f6';
  ctx.lineWidth = size * 0.04;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size * 0.35, 0, Math.PI * 2);
  ctx.stroke();

  // B 글자 (BLE)
  ctx.fillStyle = '#3b82f6';
  ctx.font = `bold ${size * 0.45}px Arial`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('B', size / 2, size / 2);

  // 우상단 점 (신호)
  ctx.fillStyle = '#10b981';
  ctx.beginPath();
  ctx.arc(size * 0.72, size * 0.28, size * 0.06, 0, Math.PI * 2);
  ctx.fill();

  return canvas.toBuffer('image/png');
}

try {
  writeFileSync(join(iconsDir, 'icon-192.png'), createIcon(192));
  writeFileSync(join(iconsDir, 'icon-512.png'), createIcon(512));
  console.log('아이콘 생성 완료: public/icons/icon-192.png, icon-512.png');
} catch (e) {
  console.error('canvas 모듈이 없습니다. npm install canvas 후 다시 실행하거나,');
  console.error('수동으로 아이콘을 public/icons/ 폴더에 추가해주세요.');
  console.error('(192x192, 512x512 PNG 파일)');
}
