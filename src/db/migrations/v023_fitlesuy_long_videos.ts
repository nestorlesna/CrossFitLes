// Migración v023: videos largos del canal FitLesUY publicados después de v022, según
// BKP/videos-youtube-para-app.csv. Los ejercicios se identifican por nombre. Mismo criterio que v022:
// no se tocan los bajados del contenido y editados por el usuario.
import { Migration } from '../../services/migrationService';

const sqlStr = (s: string) => `'${s.replace(/'/g, "''")}'`;

// [nombre del ejercicio, video largo]
const VIDEOS: [string, string][] = [
  ['Clamshell Hold', 'https://www.youtube.com/watch?v=Ra3ovH9U-tg'],
  ['World\'s Greatest Stretch', 'https://www.youtube.com/watch?v=qmMQnNMkeuQ'],
  ['Bodyweight Push Up', 'https://www.youtube.com/watch?v=NAFmHxvJmAg'],
  ['Hanging Knees to Elbows', 'https://www.youtube.com/watch?v=94tOalXfRAI'],
  ['Single-Leg Dumbbell Romanian Deadlift', 'https://www.youtube.com/watch?v=-O5MH0wzusw'],
  ['Band Alternating Pass Through', 'https://www.youtube.com/watch?v=EWJhzpy_P38'],
  ['Hollow Hold Pass', 'https://www.youtube.com/watch?v=7CTErjccA0Y'],
  ['Isometric Split Squat Hold', 'https://www.youtube.com/watch?v=FRFgruFQUBo'],
  ['Kettlebell Deadlift', 'https://www.youtube.com/watch?v=sMNs1av6eFY'],
  ['Lunge with Open Rotation', 'https://www.youtube.com/watch?v=vZwDMvJMDuY'],
  ['Plate Jump Over and Squat', 'https://www.youtube.com/watch?v=nFqS-HptSC8'],
  ['Tempo Push-Up', 'https://www.youtube.com/watch?v=6yqAmfj5PY0'],
  ['Wall Sit with Leg Extension', 'https://www.youtube.com/watch?v=UBjee69DZYw'],
  ['Chest-to-Bar Pull-Up', 'https://www.youtube.com/watch?v=V3cII4PtDqg'],
  ['Barbell Strict Press', 'https://www.youtube.com/watch?v=zmHwRe6D7MA'],
  ['Bodyweight Pistol Squat', 'https://www.youtube.com/watch?v=LVqbVwpvrKY'],
  ['Shadow Boxing', 'https://www.youtube.com/watch?v=tIo4bprPcRA'],
  ['Weighted Box Step-Up', 'https://www.youtube.com/watch?v=wJtZ6s2043s'],
  ['Plank Hip Dips', 'https://www.youtube.com/watch?v=aIhBoiOx86Q'],
];

const up = VIDEOS.map(
  ([name, long]) =>
    `UPDATE exercise SET video_long_path = ${sqlStr(long)}, updated_at = datetime('now')
      WHERE name = ${sqlStr(name)} AND (origin = 'local' OR COALESCE(user_modified, 0) = 0)`
);

export const v023_fitlesuy_long_videos: Migration = {
  version: 23,
  name: 'v023_fitlesuy_long_videos',
  up,
  // Corrección de datos: no se revierte
  down: [],
};
