// Écrans des deux téléphones, dessinés en Canvas 2D (style de l'application ResyFlex) puis utilisés comme textures.
import * as THREE from 'three';
import {QR, QR_N} from './scene';

export const CW = 540, CH = 1166;
const OR = '#f28c1b', OR_D = '#c96a08', INK = '#1b1e27', GREY = '#6b7280', LINE = '#e8e3dc', GREEN = '#16a34a', GREEN_L = '#dcfce7', BG = '#fbf8f4';
const HEAD = 'Poppins', SANS = 'Inter';

type Ctx = CanvasRenderingContext2D;
const rr = (g: Ctx, x: number, y: number, w: number, h: number, r: number) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const txt = (g: Ctx, s: string, x: number, y: number, font: string, color: string, align: CanvasTextAlign = 'left') => { g.font = font; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'alphabetic'; g.fillText(s, x, y); };
const wrap = (g: Ctx, s: string, x: number, y: number, maxW: number, lh: number, font: string, color: string, align: CanvasTextAlign = 'left') => {
  g.font = font; const words = s.split(' '); let line = ''; let yy = y;
  for (const w of words) { const test = line ? line + ' ' + w : w; if (g.measureText(test).width > maxW && line) { txt(g, line, x, yy, font, color, align); line = w; yy += lh; } else line = test; }
  if (line) txt(g, line, x, yy, font, color, align); return yy;
};
const check = (g: Ctx, cx: number, cy: number, r: number, bg: string, fg = '#fff') => {
  g.fillStyle = bg; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
  g.strokeStyle = fg; g.lineWidth = r * 0.2; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(cx - r * 0.42, cy + r * 0.02); g.lineTo(cx - r * 0.1, cy + r * 0.34); g.lineTo(cx + r * 0.45, cy - r * 0.3); g.stroke();
};
const statusBar = (g: Ctx, dark = false) => {
  txt(g, '14:32', 34, 40, `600 22px ${SANS}`, dark ? '#fff' : INK);
  g.fillStyle = dark ? '#fff' : INK; for (let i = 0; i < 4; i++) g.fillRect(430 + i * 9, 34 - i * 5, 6, 6 + i * 5); rr(g, 474, 20, 36, 18, 5); g.fill();
};
const appHeader = (g: Ctx, mark: HTMLImageElement, title?: string) => {
  g.fillStyle = '#fff'; g.fillRect(0, 0, CW, 130); statusBar(g);
  g.drawImage(mark, 28, 62, 72, 44); txt(g, 'Resy', 110, 98, `700 32px ${HEAD}`, INK); g.font = `700 32px ${HEAD}`; const w = g.measureText('Resy').width; txt(g, 'Flex', 110 + w, 98, `700 32px ${HEAD}`, OR);
  g.fillStyle = LINE; g.fillRect(0, 129, CW, 2);
  if (title) txt(g, title, 34, 196, `700 34px ${HEAD}`, INK);
};
const card = (g: Ctx, x: number, y: number, w: number, h: number, fill = '#fff') => { g.save(); g.shadowColor = 'rgba(30,20,10,0.12)'; g.shadowBlur = 24; g.shadowOffsetY = 8; g.fillStyle = fill; rr(g, x, y, w, h, 26); g.fill(); g.restore(); };
const button = (g: Ctx, label: string, y: number, color: string, h = 84, x = 30, w = CW - 60, size = 28) => {
  g.save(); g.shadowColor = 'rgba(200,100,0,0.28)'; g.shadowBlur = 18; g.shadowOffsetY = 6; g.fillStyle = color; rr(g, x, y, w, h, 22); g.fill(); g.restore();
  txt(g, label, x + w / 2, y + h / 2 + size * 0.36, `700 ${size}px ${HEAD}`, '#fff', 'center');
};
const navBar = (g: Ctx, active = 3) => {
  g.fillStyle = '#fff'; g.fillRect(0, CH - 96, CW, 96); g.fillStyle = LINE; g.fillRect(0, CH - 96, CW, 2);
  ['Accueil', 'Recherche', 'Explorer', 'Réservations', 'Compte'].forEach((s, i) => {
    const x = 54 + i * 108; g.strokeStyle = i === active ? OR : '#9ca3af'; g.lineWidth = 3; g.beginPath(); g.arc(x, CH - 62, 11, 0, Math.PI * 2); g.stroke();
    txt(g, s, x, CH - 26, `500 15px ${SANS}`, i === active ? OR : '#9ca3af', 'center');
  });
};
const qrDraw = (g: Ctx, x: number, y: number, size: number) => {
  g.fillStyle = '#fff'; g.fillRect(x - 14, y - 14, size + 28, size + 28); const m = size / QR_N; g.fillStyle = INK;
  for (let j = 0; j < QR_N; j++) for (let i = 0; i < QR_N; i++) if (QR[j][i]) g.fillRect(x + i * m, y + j * m, m + 0.6, m + 0.6);
};

export type Imgs = {detail: HTMLImageElement; mark: HTMLImageElement};
const make = (draw: (g: Ctx) => void) => {
  const c = document.createElement('canvas'); c.width = CW; c.height = CH; const g = c.getContext('2d')!;
  g.fillStyle = BG; g.fillRect(0, 0, CW, CH); draw(g);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};

export const makeScreens = (im: Imgs) => {
  const detail = (pressed: boolean) => (g: Ctx) => {
    g.drawImage(im.detail, 0, 0, im.detail.width, 1880, 0, 52, CW, (1880 * CW) / im.detail.width);
    g.fillStyle = '#fff'; g.fillRect(0, 0, CW, 52); statusBar(g);
    g.fillStyle = '#fff'; g.fillRect(0, 940, CW, 132); g.fillStyle = LINE; g.fillRect(0, 940, CW, 2);
    txt(g, 'À partir de', 30, 975, `500 19px ${SANS}`, GREY); txt(g, '40 000 FCFA', 132, 976, `700 21px ${SANS}`, INK); txt(g, '/ nuit', 262, 975, `500 19px ${SANS}`, GREY);
    const s = pressed ? 0.95 : 1; const w = (CW - 60) * s, h = 74 * s;
    button(g, 'Demander la disponibilité', 992 + (74 - h) / 2, pressed ? OR_D : OR, h, (CW - w) / 2, w, 27 * s);
  };
  const T: Record<string, THREE.CanvasTexture> = {
    detail: make(detail(false)),
    pressed: make(detail(true)),
    sent: make((g) => {
      appHeader(g, im.mark, 'Ma demande');
      card(g, 30, 236, CW - 60, 420); g.strokeStyle = '#f6dcc0'; g.lineWidth = 12; g.beginPath(); g.arc(CW / 2, 380, 70, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = OR; g.lineCap = 'round'; g.beginPath(); g.arc(CW / 2, 380, 70, -Math.PI / 2, Math.PI * 0.75); g.stroke();
      txt(g, 'Demande envoyée', CW / 2, 512, `700 32px ${HEAD}`, INK, 'center');
      wrap(g, 'Le propriétaire confirme la disponibilité en 10 min maximum.', CW / 2, 560, 400, 32, `500 22px ${SANS}`, GREY, 'center');
      card(g, 30, 690, CW - 60, 150); g.drawImage(im.detail, 30, 210, 960, 560, 52, 712, 150, 106);
      txt(g, 'Séjour Abidjan', 224, 752, `700 24px ${HEAD}`, INK); txt(g, 'Classique', 224, 784, `700 24px ${HEAD}`, INK); txt(g, 'Cocody, Abidjan', 224, 816, `500 18px ${SANS}`, GREY);
      navBar(g);
    }),
    confirmed: make((g) => {
      appHeader(g, im.mark, 'Ma demande');
      card(g, 30, 236, CW - 60, 470, GREEN_L); check(g, CW / 2, 380, 78, GREEN);
      txt(g, 'Disponibilité', CW / 2, 524, `800 36px ${HEAD}`, GREEN, 'center'); txt(g, 'confirmée !', CW / 2, 568, `800 36px ${HEAD}`, GREEN, 'center');
      wrap(g, 'Réglez l’acompte de 30 % pour garantir votre séjour.', CW / 2, 620, 420, 32, `500 22px ${SANS}`, '#166534', 'center');
      button(g, 'Payer l’acompte', 760, OR); navBar(g);
    }),
    pay: make((g) => {
      appHeader(g, im.mark, 'Acompte 30 %');
      wrap(g, 'Le reste se règle à votre arrivée.', 34, 240, 460, 30, `500 22px ${SANS}`, GREY);
      [['Mobile Money', true], ['Portefeuille ResyFlex', false]].forEach(([s, on], i) => {
        const y = 290 + i * 128; card(g, 30, y, CW - 60, 104); g.strokeStyle = on ? OR : LINE; g.lineWidth = 3; rr(g, 30, y, CW - 60, 104, 26); g.stroke();
        g.fillStyle = on ? OR : '#fff'; g.strokeStyle = on ? OR : '#c9c3bb'; g.beginPath(); g.arc(80, y + 52, 15, 0, Math.PI * 2); g.fill(); g.stroke();
        txt(g, s as string, 116, y + 62, `600 25px ${HEAD}`, INK);
      });
      card(g, 30, 560, CW - 60, 170, '#fff4e8'); txt(g, 'Acompte sécurisé', 60, 616, `700 26px ${HEAD}`, OR_D);
      wrap(g, 'Conservé par ResyFlex jusqu’à votre arrivée.', 60, 656, 410, 30, `500 21px ${SANS}`, '#7c4a12');
      button(g, 'Payer 30 %', 780, OR); navBar(g);
    }),
    paid: make((g) => {
      appHeader(g, im.mark, 'Acompte 30 %');
      card(g, 30, 236, CW - 60, 470, '#fff4e8');
      g.strokeStyle = OR; g.lineWidth = 10; g.lineJoin = 'round'; g.beginPath(); const cx = CW / 2, cy = 375;
      g.moveTo(cx, cy - 86); g.lineTo(cx + 70, cy - 58); g.lineTo(cx + 70, cy + 4); g.quadraticCurveTo(cx + 66, cy + 66, cx, cy + 92); g.quadraticCurveTo(cx - 66, cy + 66, cx - 70, cy + 4); g.lineTo(cx - 70, cy - 58); g.closePath(); g.stroke();
      g.lineCap = 'round'; g.beginPath(); g.moveTo(cx - 30, cy + 2); g.lineTo(cx - 6, cy + 26); g.lineTo(cx + 34, cy - 20); g.stroke();
      txt(g, 'Acompte protégé', CW / 2, 530, `800 34px ${HEAD}`, OR_D, 'center');
      wrap(g, 'Conservé par ResyFlex jusqu’à votre arrivée.', CW / 2, 580, 400, 32, `500 22px ${SANS}`, '#7c4a12', 'center');
      card(g, 30, 740, CW - 60, 130); txt(g, 'Votre QR Code', 60, 795, `700 26px ${HEAD}`, INK); txt(g, 'en préparation…', 60, 832, `500 21px ${SANS}`, GREY);
      navBar(g);
    }),
    qr: make((g) => {
      appHeader(g, im.mark, 'Mon QR Code');
      card(g, 30, 230, CW - 60, 620); qrDraw(g, 100, 290, 340);
      txt(g, 'Séjour Abidjan Classique', CW / 2, 700, `700 26px ${HEAD}`, INK, 'center');
      wrap(g, 'Présentez ce code au propriétaire à votre arrivée.', CW / 2, 748, 420, 32, `500 22px ${SANS}`, GREY, 'center');
      navBar(g);
    }),
    welcome: make((g) => {
      appHeader(g, im.mark);
      card(g, 30, 200, CW - 60, 560, GREEN_L); check(g, CW / 2, 360, 86, GREEN);
      txt(g, 'Arrivée validée', CW / 2, 520, `800 38px ${HEAD}`, GREEN, 'center');
      txt(g, 'Bon séjour !', CW / 2, 590, `700 34px ${HEAD}`, '#166534', 'center');
      wrap(g, 'Séjour Abidjan Classique · Cocody', CW / 2, 650, 420, 30, `500 21px ${SANS}`, '#166534', 'center');
      navBar(g);
    }),
    // ---------------- propriétaire
    o_idle: make((g) => {
      g.fillStyle = '#2a1a0e'; g.fillRect(0, 0, CW, CH); const gr = g.createLinearGradient(0, 0, 0, CH); gr.addColorStop(0, '#f6a24a'); gr.addColorStop(1, '#5a2d0c'); g.fillStyle = gr; g.fillRect(0, 0, CW, CH);
      statusBar(g, true); txt(g, '14:32', CW / 2, 300, `600 120px ${SANS}`, '#fff', 'center'); txt(g, 'mardi 12 mai', CW / 2, 352, `500 26px ${SANS}`, 'rgba(255,255,255,0.85)', 'center');
    }),
    o_request: make((g) => {
      const gr = g.createLinearGradient(0, 0, 0, CH); gr.addColorStop(0, '#f6a24a'); gr.addColorStop(1, '#5a2d0c'); g.fillStyle = gr; g.fillRect(0, 0, CW, CH);
      statusBar(g, true); txt(g, '14:32', CW / 2, 230, `600 96px ${SANS}`, '#fff', 'center');
      card(g, 24, 300, CW - 48, 470, 'rgba(255,255,255,0.97)'); g.drawImage(im.mark, 50, 330, 54, 33); txt(g, 'RESYFLEX · maintenant', 116, 356, `600 18px ${SANS}`, GREY);
      txt(g, 'Nouvelle demande', 50, 420, `800 34px ${HEAD}`, INK);
      wrap(g, 'Séjour Abidjan Classique · 3 nuits. Confirmez la disponibilité.', 50, 466, 430, 30, `500 22px ${SANS}`, GREY);
      button(g, 'Refuser', 600, '#9ca3af', 76, 50, 200, 24); button(g, 'Accepter', 600, GREEN, 76, 270, 220, 26);
      txt(g, 'Réponse attendue en 10 min max.', CW / 2, 730, `600 19px ${SANS}`, OR_D, 'center');
    }),
    o_accepted: make((g) => {
      const gr = g.createLinearGradient(0, 0, 0, CH); gr.addColorStop(0, '#f6a24a'); gr.addColorStop(1, '#5a2d0c'); g.fillStyle = gr; g.fillRect(0, 0, CW, CH);
      statusBar(g, true); txt(g, '14:33', CW / 2, 230, `600 96px ${SANS}`, '#fff', 'center');
      card(g, 24, 300, CW - 48, 470, GREEN_L); check(g, CW / 2, 440, 70, GREEN);
      txt(g, 'Disponibilité', CW / 2, 580, `800 34px ${HEAD}`, GREEN, 'center'); txt(g, 'confirmée', CW / 2, 622, `800 34px ${HEAD}`, GREEN, 'center');
      txt(g, 'Le voyageur est prévenu.', CW / 2, 690, `500 22px ${SANS}`, '#166534', 'center');
    }),
    o_scan: make((g) => {
      g.fillStyle = '#16181f'; g.fillRect(0, 0, CW, CH); statusBar(g, true);
      txt(g, 'Scanner l’arrivée', CW / 2, 200, `700 32px ${HEAD}`, '#fff', 'center');
      g.strokeStyle = OR; g.lineWidth = 10; g.lineCap = 'round'; const x0 = 90, y0 = 330, s = 360, k = 70;
      [[x0, y0, 1, 1], [x0 + s, y0, -1, 1], [x0, y0 + s, 1, -1], [x0 + s, y0 + s, -1, -1]].forEach(([x, y, dx, dy]) => { g.beginPath(); g.moveTo(x, y + dy * k); g.lineTo(x, y); g.lineTo(x + dx * k, y); g.stroke(); });
      wrap(g, 'Visez le QR Code du voyageur', CW / 2, 790, 420, 32, `500 23px ${SANS}`, 'rgba(255,255,255,0.8)', 'center');
    }),
    o_valid: make((g) => {
      g.fillStyle = '#16181f'; g.fillRect(0, 0, CW, CH); statusBar(g, true);
      card(g, 30, 260, CW - 60, 520, GREEN_L); check(g, CW / 2, 430, 86, GREEN);
      txt(g, 'Arrivée validée', CW / 2, 600, `800 36px ${HEAD}`, GREEN, 'center'); txt(g, 'QR Code authentique', CW / 2, 650, `500 23px ${SANS}`, '#166534', 'center');
    }),
    o_wallet0: make((g) => { walletScreen(g, im, false); }),
    o_wallet: make((g) => { walletScreen(g, im, true); }),
  };
  return T;
};
const walletScreen = (g: Ctx, im: Imgs, credited: boolean) => {
  appHeader(g, im.mark, 'Mon portefeuille');
  const gr = g.createLinearGradient(30, 230, CW - 30, 470); gr.addColorStop(0, '#f6a24a'); gr.addColorStop(1, '#d9700a');
  g.save(); g.shadowColor = 'rgba(200,100,0,0.35)'; g.shadowBlur = 26; g.shadowOffsetY = 10; g.fillStyle = gr; rr(g, 30, 230, CW - 60, 250, 30); g.fill(); g.restore();
  txt(g, 'Portefeuille ResyFlex', 62, 290, `600 24px ${SANS}`, 'rgba(255,255,255,0.92)');
  txt(g, credited ? 'Acompte reçu' : 'Solde', 62, 370, `800 44px ${HEAD}`, '#fff');
  txt(g, 'Retrait possible à tout moment', 62, 440, `500 20px ${SANS}`, 'rgba(255,255,255,0.9)');
  card(g, 30, 520, CW - 60, 130, credited ? GREEN_L : '#fff');
  if (credited) { check(g, 86, 585, 28, GREEN); txt(g, '+ Acompte 30 %', 132, 580, `700 27px ${HEAD}`, GREEN); txt(g, 'Séjour Abidjan Classique', 132, 614, `500 19px ${SANS}`, '#166534'); }
  else txt(g, 'En attente de l’arrivée…', 62, 595, `500 22px ${SANS}`, GREY);
  navBar(g, 4);
};
