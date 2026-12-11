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
  x.fillStyle = '#FFC857';
  x.fill();
  x.lineWidth = 3.5;
  x.strokeStyle = '#FFFFFF';
  x.stroke();
  x.restore();
}

function drawSparkle(x: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string, alpha: number) {
  x.save();
  x.globalAlpha = alpha;
  x.fillStyle = color;
  x.beginPath();
  x.moveTo(cx, cy - r);
  x.quadraticCurveTo(cx + r * 0.16, cy - r * 0.16, cx + r, cy);
  x.quadraticCurveTo(cx + r * 0.16, cy + r * 0.16, cx, cy + r);
  x.quadraticCurveTo(cx - r * 0.16, cy + r * 0.16, cx - r, cy);
  x.quadraticCurveTo(cx - r * 0.16, cy - r * 0.16, cx, cy - r);
  x.closePath();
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

  // Warm coral gradient background
  const bg = x.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#EC5F48');
  bg.addColorStop(0.55, '#DF5138');
  bg.addColorStop(1, '#C43D25');
  x.fillStyle = bg;
  x.fillRect(0, 0, W, H);

  // Soft ambient accent circles
  const topGlow = x.createRadialGradient(W * 0.85, H * 0.08, 20, W * 0.85, H * 0.08, 420);
  topGlow.addColorStop(0, 'rgba(255, 224, 178, 0.28)');
  topGlow.addColorStop(1, 'rgba(255, 224, 178, 0)');
  x.fillStyle = topGlow;
  x.fillRect(0, 0, W, H);

  const botGlow = x.createRadialGradient(W * 0.12, H * 0.92, 20, W * 0.12, H * 0.92, 460);
  botGlow.addColorStop(0, 'rgba(255, 200, 87, 0.22)');
  botGlow.addColorStop(1, 'rgba(255, 200, 87, 0)');
  x.fillStyle = botGlow;
  x.fillRect(0, 0, W, H);

  // Subtle decorative border & corner geometric sparkles
  x.save();
  x.strokeStyle = 'rgba(255, 255, 255, 0.18)';
  x.lineWidth = 3;
  x.beginPath();
  x.roundRect(36, 36, W - 72, H - 72, 46);
  x.stroke();
  x.restore();

  drawSparkle(x, 150, 140, 18, '#FFC857', 0.72);
  drawSparkle(x, 930, 175, 14, '#FFFFFF', 0.55);
  drawSparkle(x, 165, 1080, 14, '#FFFFFF', 0.45);
  drawSparkle(x, 915, 1040, 20, '#FFC857', 0.65);

  // Crisp brand mark
  x.fillStyle = '#FFFFFF';
  x.font = '800 66px Cairo, Tahoma, sans-serif';
  const brandText = 'بيناتنا';
  const tw = x.measureText(brandText).width;
  const heartSize = 46;
  const gap = 22;
  x.fillText(brandText, W / 2 + (heartSize + gap) / 2, 134);
  drawHeart(x, W / 2 - (tw + gap) / 2, 114, heartSize);

  x.fillStyle = 'rgba(255, 241, 230, 0.92)';
  x.font = '700 22px Cairo, Tahoma, sans-serif';
  x.fillText('B A Y N A T N A', W / 2, 174);

  // Load crisp Avatar SVG and draw inside clean white framed ring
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

  const ay = 338;
  // Soft outer halo
  x.beginPath();
  x.arc(W / 2, ay, 144, 0, Math.PI * 2);
  x.fillStyle = 'rgba(255, 255, 255, 0.2)';
  x.fill();

  // White ring with soft drop shadow
  x.save();
  x.shadowColor = 'rgba(130, 32, 16, 0.25)';
  x.shadowBlur = 28;
  x.shadowOffsetY = 12;
  x.beginPath();
  x.arc(W / 2, ay, 130, 0, Math.PI * 2);
  x.fillStyle = '#FFFFFF';
  x.fill();
  x.restore();

  // Clipped 240x240 avatar
  x.save();
  x.beginPath();
  x.arc(W / 2, ay, 120, 0, Math.PI * 2);
  x.clip();
  x.drawImage(img, W / 2 - 120, ay - 120, 240, 240);
  x.restore();

  // BiDi-safe participant nickname & creator challenge prompt
  x.fillStyle = '#FFFFFF';
  x.font = '800 58px Cairo, Tahoma, sans-serif';
  x.fillText(bidi(o.nick), W / 2, 542, 920);

  x.fillStyle = 'rgba(255, 246, 240, 0.94)';
  x.font = '700 36px Almarai, Tahoma, sans-serif';
  x.fillText(`كم تعرف ${bidi(o.creator)}؟`, W / 2, 602, 920);

  // Crisp gold score ring
  const cy = 876;
  const ringR = 216;
  const pct = Math.max(0, Math.min(100, Math.round(o.score)));

  x.beginPath();
  x.arc(W / 2, cy, 248, 0, Math.PI * 2);
  x.fillStyle = 'rgba(255, 255, 255, 0.14)';
  x.fill();

  x.lineWidth = 42;
  x.lineCap = 'round';
  x.strokeStyle = 'rgba(255, 255, 255, 0.28)';
  x.beginPath();
  x.arc(W / 2, cy, ringR, 0, Math.PI * 2);
  x.stroke();

  if (pct > 0) {
    const ringGrad = x.createLinearGradient(W / 2 - ringR, cy - ringR, W / 2 + ringR, cy + ringR);
    ringGrad.addColorStop(0, '#FFE082');
    ringGrad.addColorStop(1, '#FFC857');
    x.strokeStyle = ringGrad;
    x.beginPath();
    x.arc(W / 2, cy, ringR, -Math.PI / 2, -Math.PI / 2 + (pct / 100) * Math.PI * 2);
    x.stroke();
  }

  x.save();
  x.shadowColor = 'rgba(130, 32, 16, 0.16)';
  x.shadowBlur = 22;
  x.shadowOffsetY = 8;
  x.beginPath();
  x.arc(W / 2, cy, 178, 0, Math.PI * 2);
  x.fillStyle = '#FFFFFF';
  x.fill();
  x.restore();

  x.lineWidth = 4;
  x.strokeStyle = '#FFF1E6';
  x.beginPath();
  x.arc(W / 2, cy, 172, 0, Math.PI * 2);
  x.stroke();

  x.fillStyle = '#D94E34';
  x.font = '800 124px Cairo, Tahoma, sans-serif';
  x.fillText(`${pct}%`, W / 2, cy + 44);

  // Bold title & correct count pill
  x.fillStyle = '#FFFFFF';
  x.font = '800 66px Cairo, Tahoma, sans-serif';
  x.fillText(o.title, W / 2, 1192, 920);

  const correctCount = Math.max(0, Math.min(10, Math.round(pct / 10)));
  const countText = `أجبت إجابة صحيحة على ${correctCount} من 10 أسئلة`;
  x.font = '700 34px Almarai, Tahoma, sans-serif';
  const pillW = Math.min(880, Math.max(520, x.measureText(countText).width + 72));
  const pillH = 66;
  const pillX = (W - pillW) / 2;
  const pillY = 1226;

  x.fillStyle = 'rgba(255, 255, 255, 0.18)';
  x.beginPath();
  x.roundRect(pillX, pillY, pillW, pillH, 33);
  x.fill();

  x.fillStyle = '#FFFFFF';
  x.fillText(countText, W / 2, pillY + 44, pillW - 40);

  return c.toDataURL('image/png');
}
