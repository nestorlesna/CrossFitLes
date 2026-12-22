// Servicio para compartir una sesión finalizada en redes sociales.
// Genera EN VIVO (en el dispositivo) una tarjeta PNG con los datos de la sesión dibujada en un
// <canvas>, arma un texto para la publicación y abre el menú "Compartir" del sistema.
// No usa APIs de redes sociales ni servicios externos: el usuario elige la app y confirma ahí.

import { Capacitor } from '@capacitor/core';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { SessionWithRelations, SessionExerciseResult } from '../models/TrainingSession';
import { APP_NAME, APP_SHORT_NAME } from '../utils/constants';

// Tarjeta 4:5 (1080×1350): formato vertical que aceptan sin recorte Instagram, X y Facebook
const CARD_W = 1080;
const CARD_H = 1350;
const PAD = 80;
const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const COLOR_PRIMARY = '#f97316';
const COLOR_AMBER = '#f59e0b';
const MAX_RECORDS = 3;
const HASHTAG = '#FitLesUY';
// Sólo los ejercicios de estos tipos de sección cuentan para la imagen y el texto
const SHARED_SECTION_TYPES = ['wod', 'fuerza'];

const FEELINGS: Record<string, { emoji: string; label: string }> = {
  terrible: { emoji: '😫', label: 'Terrible' },
  bad: { emoji: '😕', label: 'Mal' },
  normal: { emoji: '😐', label: 'Normal' },
  good: { emoji: '😊', label: 'Bien' },
  excellent: { emoji: '🔥', label: 'Excelente' },
};

export interface SessionShareData {
  /** PNG de la tarjeta */
  blob: Blob;
  /** URL local (object URL) para previsualizar la tarjeta */
  previewUrl: string;
  /** Texto sugerido para la publicación */
  text: string;
}

// ─── Helpers de formato ─────────────────────────────────────────────────────

function formatSeconds(total: number): string {
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

/** Valor legible de un resultado (para récords): "100 kg", "25 reps", "3:45"... */
function formatResultValue(r: SessionExerciseResult): string {
  if (r.actual_weight_value) return `${r.actual_weight_value} ${r.weight_unit_abbreviation || 'kg'}`;
  if (r.actual_time_seconds) return formatSeconds(r.actual_time_seconds);
  if (r.actual_distance_value) return `${r.actual_distance_value} ${r.distance_unit_abbreviation || 'm'}`;
  if (r.actual_repetitions) return `${r.actual_repetitions} reps`;
  if (r.actual_rounds) return `${r.actual_rounds} rondas`;
  if (r.actual_calories) return `${r.actual_calories} cal`;
  return r.result_text ?? '';
}

function formatDuration(minutes?: number): string {
  if (!minutes || minutes <= 0) return '--';
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h} h ${m} min` : `${h} h`;
}

/** Resultados de WOD y Fuerza. Una sesión sin ningún tipo de sección (libre) se toma entera. */
function getSharedResults(session: SessionWithRelations): SessionExerciseResult[] {
  if (!session.results.some(r => r.section_type_name)) return session.results;
  return session.results.filter(r =>
    SHARED_SECTION_TYPES.includes(r.section_type_name?.trim().toLowerCase() ?? '')
  );
}

function getRecords(session: SessionWithRelations): SessionExerciseResult[] {
  // Un mismo ejercicio puede tener varias series con PR: se queda con la primera
  const seen = new Set<string>();
  return getSharedResults(session).filter(r => {
    if (r.is_personal_record !== 1 || seen.has(r.exercise_id)) return false;
    seen.add(r.exercise_id);
    return true;
  });
}

// ─── Texto de la publicación ────────────────────────────────────────────────

export function buildShareText(session: SessionWithRelations): string {
  const name = session.template_name || 'Sesión libre';
  const lines: string[] = [`💪 Terminé "${name}"`];

  const stats: string[] = [];
  if (session.actual_duration_minutes) stats.push(`⏱️ ${formatDuration(session.actual_duration_minutes)}`);
  if (session.estimated_calories && session.estimated_calories > 0) stats.push(`🔥 ≈${session.estimated_calories} kcal`);
  if (session.perceived_effort) stats.push(`📈 Esfuerzo ${session.perceived_effort}/10`);
  if (stats.length > 0) lines.push(stats.join(' · '));

  const records = getRecords(session);
  for (const r of records.slice(0, MAX_RECORDS)) {
    lines.push(`🏆 Nuevo récord en ${r.exercise_name ?? 'ejercicio'}: ${formatResultValue(r)}`);
  }

  lines.push('', `Registrado con ${APP_NAME} ${HASHTAG}`);
  return lines.join('\n');
}

// ─── Dibujo de la tarjeta ───────────────────────────────────────────────────

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise(resolve => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/** Rectángulo con esquinas redondeadas (sin depender de ctx.roundRect) */
function roundRectPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Corta un texto en hasta maxLines líneas que entren en maxWidth (agrega "…" si sobra) */
function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  if (lines.length <= maxLines) return lines;
  const kept = lines.slice(0, maxLines);
  let last = kept[maxLines - 1];
  while (last.length > 0 && ctx.measureText(`${last}…`).width > maxWidth) last = last.slice(0, -1);
  kept[maxLines - 1] = `${last.trimEnd()}…`;
  return kept;
}

/** Recorta una línea con "…" si no entra en maxWidth */
function fitText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let t = text;
  while (t.length > 0 && ctx.measureText(`${t}…`).width > maxWidth) t = t.slice(0, -1);
  return `${t.trimEnd()}…`;
}

async function drawCard(session: SessionWithRelations): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas no disponible');

  // Fondo: degradé oscuro con un brillo naranja arriba a la derecha
  const bg = ctx.createLinearGradient(0, 0, 0, CARD_H);
  bg.addColorStop(0, '#111827');
  bg.addColorStop(1, '#030712');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  const glow = ctx.createRadialGradient(CARD_W, 0, 0, CARD_W, 0, 700);
  glow.addColorStop(0, 'rgba(249,115,22,0.35)');
  glow.addColorStop(1, 'rgba(249,115,22,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  ctx.textBaseline = 'alphabetic';
  let y = PAD;

  // Encabezado: logo + nombre de la app
  const logo = await loadImage('/logo.png');
  const logoSize = 96;
  if (logo) {
    ctx.save();
    roundRectPath(ctx, PAD, y, logoSize, logoSize, 22);
    ctx.clip();
    ctx.drawImage(logo, PAD, y, logoSize, logoSize);
    ctx.restore();
  }
  const brandX = logo ? PAD + logoSize + 28 : PAD;
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 52px ${FONT}`;
  ctx.fillText(APP_SHORT_NAME, brandX, y + 56);
  ctx.fillStyle = '#9ca3af';
  ctx.font = `600 28px ${FONT}`;
  ctx.fillText('Session Tracker', brandX, y + 92);
  y += logoSize + 70;

  // Fecha
  let dateLabel = '';
  try {
    dateLabel = format(parseISO(session.session_date), "d 'de' MMMM yyyy", { locale: es });
  } catch { /* fecha inválida: se omite */ }
  ctx.fillStyle = COLOR_PRIMARY;
  ctx.font = `800 30px ${FONT}`;
  ctx.fillText(`ENTRENAMIENTO COMPLETADO${dateLabel ? ` · ${dateLabel.toUpperCase()}` : ''}`, PAD, y);
  y += 30;

  // Nombre de la clase (hasta 2 líneas)
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 76px ${FONT}`;
  const titleLines = wrapText(ctx, session.template_name || 'Sesión libre', CARD_W - PAD * 2, 2);
  for (const line of titleLines) {
    y += 88;
    ctx.fillText(line, PAD, y);
  }
  y += 50;

  // Grilla de estadísticas 2×2
  const feeling = FEELINGS[session.general_feeling ?? ''] ?? null;
  const stats: { label: string; value: string }[] = [
    { label: 'DURACIÓN', value: formatDuration(session.actual_duration_minutes) },
    {
      label: 'CALORÍAS EST.',
      value: session.estimated_calories && session.estimated_calories > 0
        ? `≈${session.estimated_calories} kcal` : '--',
    },
    { label: 'ESFUERZO (RPE)', value: session.perceived_effort ? `${session.perceived_effort}/10` : '--' },
    { label: 'SENSACIÓN', value: feeling ? `${feeling.emoji} ${feeling.label}` : '--' },
  ];
  const gap = 28;
  const cellW = (CARD_W - PAD * 2 - gap) / 2;
  const cellH = 170;
  stats.forEach((s, i) => {
    const cx = PAD + (i % 2) * (cellW + gap);
    const cy = y + Math.floor(i / 2) * (cellH + gap);
    roundRectPath(ctx, cx, cy, cellW, cellH, 32);
    ctx.fillStyle = 'rgba(31,41,55,0.75)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(75,85,99,0.6)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#9ca3af';
    ctx.font = `700 26px ${FONT}`;
    ctx.fillText(s.label, cx + 36, cy + 58);
    ctx.fillStyle = '#ffffff';
    ctx.font = `900 54px ${FONT}`;
    ctx.fillText(fitText(ctx, s.value, cellW - 72), cx + 36, cy + 130);
  });
  y += cellH * 2 + gap + 60;

  // Récords personales (o cantidad de ejercicios completados si no hubo)
  const records = getRecords(session);
  if (records.length > 0) {
    ctx.fillStyle = COLOR_AMBER;
    ctx.font = `900 34px ${FONT}`;
    ctx.fillText(`🏆 ${records.length === 1 ? 'NUEVO RÉCORD PERSONAL' : 'NUEVOS RÉCORDS PERSONALES'}`, PAD, y);
    y += 24;
    for (const r of records.slice(0, MAX_RECORDS)) {
      y += 62;
      const value = formatResultValue(r);
      ctx.font = `900 40px ${FONT}`;
      ctx.fillStyle = COLOR_AMBER;
      const valueW = ctx.measureText(value).width;
      ctx.fillText(value, CARD_W - PAD - valueW, y);
      ctx.font = `700 40px ${FONT}`;
      ctx.fillStyle = '#ffffff';
      ctx.fillText(fitText(ctx, r.exercise_name ?? 'Ejercicio', CARD_W - PAD * 2 - valueW - 40), PAD, y);
    }
    if (records.length > MAX_RECORDS) {
      y += 50;
      ctx.fillStyle = '#9ca3af';
      ctx.font = `600 30px ${FONT}`;
      ctx.fillText(`y ${records.length - MAX_RECORDS} más`, PAD, y);
    }
  } else {
    const done = getSharedResults(session).filter(r => r.is_completed === 1).length;
    if (done > 0) {
      ctx.fillStyle = '#d1d5db';
      ctx.font = `800 40px ${FONT}`;
      ctx.fillText(`✅ ${done} ${done === 1 ? 'ejercicio completado' : 'ejercicios completados'}`, PAD, y);
    }
  }

  // Pie: línea divisoria + mención a la app
  const footerY = CARD_H - PAD;
  ctx.fillStyle = 'rgba(75,85,99,0.6)';
  ctx.fillRect(PAD, footerY - 62, CARD_W - PAD * 2, 2);
  ctx.fillStyle = '#9ca3af';
  ctx.font = `600 30px ${FONT}`;
  ctx.fillText('Registrado con', PAD, footerY - 10);
  const prefixW = ctx.measureText('Registrado con ').width;
  ctx.fillStyle = '#ffffff';
  ctx.font = `800 30px ${FONT}`;
  ctx.fillText(APP_NAME, PAD + prefixW, footerY - 10);
  ctx.fillStyle = COLOR_PRIMARY;
  ctx.font = `900 30px ${FONT}`;
  const tagW = ctx.measureText(HASHTAG).width;
  ctx.fillText(HASHTAG, CARD_W - PAD - tagW, footerY - 10);

  return new Promise((resolve, reject) => {
    canvas.toBlob(b => (b ? resolve(b) : reject(new Error('No se pudo generar la imagen'))), 'image/png');
  });
}

// ─── API pública ────────────────────────────────────────────────────────────

/** Genera la tarjeta PNG y el texto de la publicación para una sesión. */
export async function prepareSessionShare(session: SessionWithRelations): Promise<SessionShareData> {
  const blob = await drawCard(session);
  return { blob, previewUrl: URL.createObjectURL(blob), text: buildShareText(session) };
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

/** Copia el texto al portapapeles (Instagram y otras apps ignoran el texto compartido). */
async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export type ShareOutcome = 'shared' | 'downloaded' | 'cancelled';

/**
 * Abre el menú "Compartir" con la tarjeta + texto.
 * - Android/iOS: guarda el PNG en la caché y usa @capacitor/share.
 * - Web: Web Share API con archivo si el navegador lo soporta; si no, descarga el PNG.
 * En todos los casos copia el texto al portapapeles antes.
 * Devuelve además si el texto quedó copiado.
 */
export async function shareSession(data: SessionShareData): Promise<{ outcome: ShareOutcome; copied: boolean }> {
  const copied = await copyText(data.text);
  const fileName = `fitlesuy-sesion-${Date.now()}.png`;

  if (Capacitor.isNativePlatform()) {
    const { Filesystem, Directory } = await import('@capacitor/filesystem');
    const { Share } = await import('@capacitor/share');
    const path = `share/${fileName}`;
    await Filesystem.writeFile({
      path,
      data: await blobToBase64(data.blob),
      directory: Directory.Cache,
      recursive: true,
    });
    const { uri } = await Filesystem.getUri({ path, directory: Directory.Cache });
    try {
      await Share.share({
        title: 'Mi entrenamiento',
        text: data.text,
        files: [uri],
        dialogTitle: 'Compartir entrenamiento',
      });
      return { outcome: 'shared', copied };
    } catch (err) {
      // El plugin rechaza cuando el usuario cierra el menú sin elegir app
      if (String(err).toLowerCase().includes('cancel')) return { outcome: 'cancelled', copied };
      throw err;
    }
  }

  // Web
  const file = new File([data.blob], fileName, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], text: data.text, title: 'Mi entrenamiento' });
      return { outcome: 'shared', copied };
    } catch (err) {
      if ((err as DOMException)?.name === 'AbortError') return { outcome: 'cancelled', copied };
      throw err;
    }
  }
  const a = document.createElement('a');
  a.href = data.previewUrl;
  a.download = fileName;
  a.click();
  return { outcome: 'downloaded', copied };
}
