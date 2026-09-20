// Drawing adapted from public/app.js in the live sample; no DOM screenshots.
import { levelNumber, levelText, nextCopy, numberText, progress } from './cardModel';
import { CardSnapshot } from './types';

export async function renderCardCanvas(snapshot: CardSnapshot): Promise<HTMLCanvasElement> {
  const data = { ...snapshot.data };
  const name = snapshot.displayName?.trim() || 'Name unavailable';
  await document.fonts?.ready;
  const canvas = document.createElement('canvas');
  canvas.width = 1440; canvas.height = 1320;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('PNG export is unavailable in this browser.');
  const ink = '#12343b', lime = '#c5f36b', white = '#f4f8ee', muted = '#afc4bd';
  const rect = (x: number, y: number, w: number, h: number, r: number | number[], fill: string) => {
    ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
  };
  const text = (value: string, x: number, y: number, size = 28, color = white, weight = 500, maxWidth = 1250) => {
    ctx.fillStyle = color;
    let fontSize = size;
    do {
      ctx.font = `${Math.round(weight / 100) * 100} ${fontSize}px "Open Sans", Arial, sans-serif`;
      if (ctx.measureText(value).width <= maxWidth) break;
      fontSize--;
    } while (fontSize > 12);
    ctx.fillText(value, x, y, maxWidth);
  };
  const line = (x1: number, y1: number, x2: number, y2: number) => {
    ctx.strokeStyle = '#35545a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  };
  rect(0, 0, 1440, 1320, 36, ink);
  text('nowscripts.', 74, 90, 38, white, 750); text('ServiceNow University', 980, 90, 25, muted, 450, 390);
  rect(74, 160, 140, 152, [20, 20, 52, 20], lime);
  text('LEVEL', 107, 206, 21, ink, 700); text(levelNumber(data.level), 101, 275, 62, ink, 800, 98);
  text(name, 248, 219, 30, muted, 500, 1100); text(levelText(data.level), 248, 284, 48, white, 650, 1090);
  text(numberText(data.points), 74, 483, 132, white, 650, 950); text('Learning points', 78, 530, 28, muted, 450);
  line(1035, 383, 1035, 530); text(numberText(data.keys), 1100, 483, 98, white, 600, 266); text('Keys earned', 1100, 530, 28, muted, 450, 265);
  const percent = progress(data);
  if (percent != null) { rect(74, 586, 1292, 8, 4, '#35545a'); if (percent > 0) rect(74, 586, 1292 * percent / 100, 8, 4, lime); }
  text(nextCopy(data), 74, 639, 26, muted, 450, 1290);
  const cells = [['mainline', 'Mainline certifications'], ['micro', 'Micro-certifications'], ['accreditation', 'Accreditations'], ['suite', 'Suite credentials']] as const;
  cells.forEach(([key, label], index) => {
    const x = index % 2 === 0 ? 74 : 734, y = index < 2 ? 698 : 807;
    rect(x, y, 632, 91, 15, '#26464d'); text(numberText(data[key]), x + 26, y + 58, 39, lime, 650, 135);
    text(label, x + 175, y + 56, 25, '#d7e4de', 450, 430);
  });
  text(`Badges earned: ${numberText(data.badges)}`, 74, 941, 25, muted, 450, 1290); line(74, 965, 1366, 965);
  const totals = [['inprogress', 'In progress'], ['completed', 'Completed'], ['achievements', 'Achievements']] as const;
  totals.forEach(([key, label], index) => {
    const left = 74 + index * (1292 / 3), center = left + 1292 / 6;
    ctx.textAlign = 'center'; text(numberText(data[key]), center, 1058, 57, white, 650, 375); text(label, center, 1106, 27, muted, 450, 375);
    ctx.textAlign = 'left'; if (index > 0) line(left, 1005, left, 1120);
  });
  text('Every milestone counts.', 74, 1236, 23, '#8ea8a2', 450, 600);
  ctx.textAlign = 'right'; text(snapshot.partial ? 'PARTIAL BROWSER CAPTURE' : 'BROWSER CAPTURE', 1366, 1236, 21, '#8ea8a2', 500, 650); ctx.textAlign = 'left';
  return canvas;
}

export async function downloadCard(snapshot: CardSnapshot): Promise<void> {
  const canvas = await renderCardCanvas(snapshot);
  const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(value => value ? resolve(value) : reject(new Error('Could not create the PNG.')), 'image/png'));
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  const name = snapshot.displayName?.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'learner';
  anchor.download = `nowscripts-${name}-card.png`;
  document.body.append(anchor);
  try { anchor.click(); }
  finally { anchor.remove(); setTimeout(() => URL.revokeObjectURL(url), 30000); }
}
