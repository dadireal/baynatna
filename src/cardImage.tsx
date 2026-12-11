import { renderToStaticMarkup } from 'react-dom/server';
import { Avatar } from './Deco';

const bidi = (s: string) => `\u2068${s}\u2069`;

function drawHeart(x: CanvasRenderingContext2D, cx: number, cy: number, s: number) {
  x.save();
  x.translate(cx, cy);
  x.beginPath();
  x.moveTo(0, s * 0.36);
  x.bezierCurveTo(-s * 0.56, -s * 0.02, -s * 0.52, -s * 0.44, -s * 0.22, -s * 0.44);
  x.bezierCurveTo(-s * 0.06, -s * 0.44, 0, -s * 0.28, 0, -s * 0.22);
  x.bezierCurveTo(0, -s * 0.28, s * 0.06, -s * 0.44, s * 0.22, -s * 0.44);
  x.bezierCurveTo(s * 0.52, -s * 0.44, s * 0.56, -s * 0.02, 0, s * 0.36);
  x.closePath();
  x.fillStyle = '#D9482B';
  x.fill();
  x.restore();
}

export async function makeCard(o: {
  nick: string;
  avatar: string;
  creator: string;
  score: number;
  title: string;
}): Promise<string> {
  await Promise.all([
    document.fonts.load('800 68px Cairo'),
    document.fonts.load('800 128px Cairo'),
    document.fonts.load('700 38px Almarai'),
    document.fonts.ready,
  ]).catch(() => {});

  const W = 1080;
  const H = 1350;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const x = c.getContext('2d')!;
  x.direction = 'rtl';
  x.textAlign = 'center';

  // Deep editorial ink background
  x.fillStyle = '#18181B';
  x.fillRect(0, 0, W, H);

  // Subtle top architectural luminance lift (restrained, no loud colored blobs)
  const lift = x.createRadialGradient(W / 2, 0, 40, W / 2, 0, 760);
  lift.addColorStop(0, 'rgba(250, 247, 242, 0.06)');
  lift.addColorStop(1, 'rgba(250, 247, 242, 0)');
  x.fillStyle = lift;
  x.fillRect(0, 0, W, H);

  // Crisp hairline inset frame
  x.save();
  x.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  x.lineWidth = 2;
  x.beginPath();
  x.roundRect(40, 40, W - 80, H - 80, 40);
  x.stroke();
  x.restore();

  // Crisp brand mark
  x.fillStyle = '#FAF7F2';
  x.font = '800 64px Cairo, Tahoma, sans-serif';
  const brandText = 'بتتي و بتتا';
  const tw = x.measureText(brandText).width;
  const heartSize = 42;
  const gap = 20;
  x.fillText(brandText, W / 2 + (heartSize + gap) / 2, 136);
  drawHeart(x, W / 2 - (tw + gap) / 2, 118, heartSize);

  x.fillStyle = 'rgba(250, 247, 242, 0.56)';
  x.font = '700 20px Cairo, Tahoma, sans-serif';
  x.fillText('B E T T I  &  B E T T A', W / 2, 174);

  // Load crisp Avatar SVG and draw inside clean alabaster framed ring
  const svg = renderToStaticMarkup(<Avatar id={o.avatar} size={240} />).replace(
    '<svg',
    '<svg xmlns="http://www.w3.org/2000/svg"',
  );
  const img = new Image();
  await new Promise<void>(resolve => {
    img.onload = () => resolve();
    img.onerror = () => resolve();
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });

  const ay = 340;
  x.beginPath();
  x.arc(W / 2, ay, 134, 0, Math.PI * 2);
  x.fillStyle = 'rgba(250, 247, 242, 0.1)';
  x.fill();

  x.save();
  x.shadowColor = 'rgba(0, 0, 0, 0.35)';
  x.shadowBlur = 24;
  x.shadowOffsetY = 10;
  x.beginPath();
  x.arc(W / 2, ay, 126, 0, Math.PI * 2);
  x.fillStyle = '#FAF7F2';
  x.fill();
  x.restore();

  // Clipped 240x240 avatar
  x.save();
  x.beginPath();
  x.arc(W / 2, ay, 118, 0, Math.PI * 2);
  x.clip();
  x.drawImage(img, W / 2 - 118, ay - 118, 236, 236);
  x.restore();

  // BiDi-safe participant nickname & creator challenge prompt
  x.fillStyle = '#FAF7F2';
  x.font = '800 56px Cairo, Tahoma, sans-serif';
  x.fillText(bidi(o.nick), W / 2, 540, 920);

  x.fillStyle = 'rgba(250, 247, 242, 0.72)';
  x.font = '700 34px Almarai, Tahoma, sans-serif';
  x.fillText(`قد إيش تعرف ${bidi(o.creator)}؟`, W / 2, 598, 920);

  // Crisp editorial gold score ring
  const cy = 874;
  const ringR = 214;
  const pct = Math.max(0, Math.min(100, Math.round(o.score)));

  x.lineWidth = 36;
  x.lineCap = 'round';
  x.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  x.beginPath();
  x.arc(W / 2, cy, ringR, 0, Math.PI * 2);
  x.stroke();

  if (pct > 0) {
    x.strokeStyle = '#D49B2A';
    x.beginPath();
    x.arc(W / 2, cy, ringR, -Math.PI / 2, -Math.PI / 2 + (pct / 100) * Math.PI * 2);
    x.stroke();
  }

  x.save();
  x.shadowColor = 'rgba(0, 0, 0, 0.28)';
  x.shadowBlur = 24;
  x.shadowOffsetY = 8;
  x.beginPath();
  x.arc(W / 2, cy, 176, 0, Math.PI * 2);
  x.fillStyle = '#FAF7F2';
  x.fill();
  x.restore();

  x.lineWidth = 2;
  x.strokeStyle = '#E7DFD5';
  x.beginPath();
  x.arc(W / 2, cy, 170, 0, Math.PI * 2);
  x.stroke();

  x.fillStyle = '#18181B';
  x.font = '800 120px Cairo, Tahoma, sans-serif';
  x.fillText(`${pct}%`, W / 2, cy + 42);

  // Bold title & correct count pill
  x.fillStyle = '#FAF7F2';
  x.font = '800 62px Cairo, Tahoma, sans-serif';
  x.fillText(o.title, W / 2, 1188, 920);

  const correctCount = Math.max(0, Math.min(10, Math.round(pct / 10)));
  const countText = `جبت ${correctCount} من 10 صح`;
  x.font = '700 32px Almarai, Tahoma, sans-serif';
  const pillW = Math.min(880, Math.max(480, x.measureText(countText).width + 72));
  const pillH = 64;
  const pillX = (W - pillW) / 2;
  const pillY = 1224;

  x.fillStyle = 'rgba(255, 255, 255, 0.09)';
  x.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  x.lineWidth = 1.5;
  x.beginPath();
  x.roundRect(pillX, pillY, pillW, pillH, 32);
  x.fill();
  x.stroke();

  x.fillStyle = '#FAF7F2';
  x.fillText(countText, W / 2, pillY + 43, pillW - 40);

  return c.toDataURL('image/png');
}
