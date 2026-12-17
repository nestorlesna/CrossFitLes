import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ChevronLeft,
  Calendar,
  Clock,
  Activity,
  Trophy,
  StickyNote,
  Dumbbell,
  CheckCircle2,
  TrendingUp,
  Scale,
  Info,
  Play,
  Flame,
  Trash2,
  Share2,
  Loader2,
} from 'lucide-react';
import { toast } from 'sonner';
import { Header } from '../../components/layout/Header';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { VideoEmbed } from '../../components/ui/VideoEmbed';
import { ExerciseInfoModal } from '../../components/ui/ExerciseInfoModal';
import { getById as getSessionById, hardDelete } from '../../db/repositories/trainingSessionRepo';
import { getById as getTemplateById } from '../../db/repositories/classTemplateRepo';
import { SessionWithRelations } from '../../models/TrainingSession';
import { ClassTemplateWithSections } from '../../models/ClassTemplate';
import { formatDate } from '../../utils/formatters';
import { getSectionResults } from '../../utils/sessionSections';
import { getImageDisplayUrl } from '../../services/mediaService';
import { prepareSessionShare, shareSession, SessionShareData } from '../../services/sessionShareService';

function ExerciseImage({ 
  imagePath, 
  imageUrl: initialImageUrl, 
  name 
}: { 
  imagePath?: string | null; 
  imageUrl?: string | null;
  name: string 
}) {
  const [resolvedUrl, setResolvedUrl] = useState<string | null>(null);

  useEffect(() => {
    const path = initialImageUrl || imagePath;
    if (path) {
      getImageDisplayUrl(path).then(setResolvedUrl);
    } else {
      setResolvedUrl(null);
    }
  }, [imagePath, initialImageUrl]);

  return (
    <div className="w-14 h-14 rounded-lg bg-gray-800 flex items-center justify-center shrink-0 overflow-hidden">
      {resolvedUrl ? (
        <img src={resolvedUrl} alt={name} className="w-full h-full object-cover" />
      ) : (
        <Dumbbell size={18} className="text-gray-600" />
      )}
    </div>
  );
}

export function SessionDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<SessionWithRelations | null>(null);
  const [template, setTemplate] = useState<ClassTemplateWithSections | null>(null);

  // Video Modal
  const [selectedVideoUrl, setSelectedVideoUrl] = useState<string | null>(null);
  const [exerciseNameForVideo, setExerciseNameForVideo] = useState('');
  const [infoExerciseId, setInfoExerciseId] = useState<string | null>(null);
  const [infoExerciseName, setInfoExerciseName] = useState('');

  // Delete confirmation
  const [showDeleteConfirm1, setShowDeleteConfirm1] = useState(false);
  const [showDeleteConfirm2, setShowDeleteConfirm2] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Compartir en redes: tarjeta PNG generada en el dispositivo
  const [shareData, setShareData] = useState<SessionShareData | null>(null);
  const [preparingShare, setPreparingShare] = useState(false);
  const [sharing, setSharing] = useState(false);

  // Liberar la URL de la vista previa al cerrar o salir
  useEffect(() => {
    return () => {
      if (shareData) URL.revokeObjectURL(shareData.previewUrl);
    };
  }, [shareData]);

  const loadData = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const sess = await getSessionById(id);
      if (!sess) {
        toast.error('Sesión no encontrada');
        navigate('/sesiones');
        return;
      }
      setSession(sess);
      
      if (sess.class_template_id) {
        const templ = await getTemplateById(sess.class_template_id);
        setTemplate(templ);
      }
    } catch {
      toast.error('Error al cargar datos');
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleOpenShare() {
    if (!session) return;
    setPreparingShare(true);
    try {
      setShareData(await prepareSessionShare(session));
    } catch {
      toast.error('No se pudo generar la imagen');
    } finally {
      setPreparingShare(false);
    }
  }

  async function handleShare() {
    if (!shareData) return;
    setSharing(true);
    try {
      const { outcome, copied } = await shareSession(shareData);
      if (outcome === 'downloaded') {
        toast.success(copied ? 'Imagen descargada y texto copiado' : 'Imagen descargada');
      } else if (outcome === 'shared' && copied) {
        toast.success('Texto copiado: pegalo en tu publicación si la red no lo muestra');
      }
    } catch {
      toast.error('No se pudo compartir');
    } finally {
      setSharing(false);
    }
  }

  // Eliminar sesión (borrado físico con doble confirmación)
  async function handleDeleteSession() {
    if (!id) return;
    setDeleting(true);
    try {
      await hardDelete(id);
      toast.success('Sesión eliminada');
      navigate('/sesiones');
    } catch {
      toast.error('Error al eliminar la sesión');
    } finally {
      setDeleting(false);
      setShowDeleteConfirm1(false);
      setShowDeleteConfirm2(false);
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center h-screen bg-black">
      <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary-500"></div>
    </div>
  );

  if (!session) return null;

  const getFeelingEmoji = (f?: string) => {
    switch (f) {
      case 'terrible': return '😫';
      case 'bad': return '😕';
      case 'normal': return '😐';
      case 'good': return '😊';
      case 'excellent': return '🔥';
      default: return '😐';
    }
  };

  const getFeelingLabel = (f?: string) => {
    switch (f) {
      case 'terrible': return 'Terrible';
      case 'bad': return 'Mal';
      case 'normal': return 'Normal';
      case 'good': return 'Bien';
      case 'excellent': return 'Excelente';
      default: return 'Normal';
    }
  };

  return (
    <>
      <Header
        title="Resumen de Sesión"
        leftAction={
          <button aria-label="Volver" onClick={() => navigate('/sesiones')} className="text-gray-400 p-1 min-h-[44px] min-w-[44px] flex items-center justify-center">
            <ChevronLeft size={24} />
          </button>
        }
        rightAction={
          <button
            onClick={() => setShowDeleteConfirm1(true)}
            className="text-red-500 p-1 min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label="Eliminar sesión"
          >
            <Trash2 size={20} />
          </button>
        }
      />

      <div className="flex flex-col gap-6 p-4 pb-24">
        {/* ── Encabezado de Sesión ── */}
        <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-6 opacity-10">
             <CheckCircle2 size={120} className="text-primary-500" />
          </div>
          
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-2">
              <Calendar size={14} className="text-gray-500" />
              <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">{formatDate(session.session_date)}</span>
            </div>
            <h2 className="text-2xl font-black text-white mb-4 leading-tight">
              {session.template_name || 'Sesión Libre'}
            </h2>
            
            <div className="flex flex-wrap gap-4 pt-4 border-t border-gray-800">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-primary-500/10 flex items-center justify-center">
                  <Clock size={16} className="text-primary-500" />
                </div>
                <div>
                  <p className="text-[10px] text-gray-500 font-bold uppercase">Duración</p>
                  <p className="text-sm text-white font-bold">{session.actual_duration_minutes || '--'}m</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
                   <span className="text-base">{getFeelingEmoji(session.general_feeling)}</span>
                </div>
                <div>
                  <p className="text-[10px] text-gray-500 font-bold uppercase">Sensación</p>
                  <p className="text-sm text-white font-bold">{getFeelingLabel(session.general_feeling)}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center">
                  <Activity size={16} className="text-amber-500" />
                </div>
                <div>
                  <p className="text-[10px] text-gray-500 font-bold uppercase">RPE (Esfuerzo)</p>
                  <p className="text-sm text-white font-bold">{session.perceived_effort || '--'}/10</p>
                </div>
              </div>

              {session.estimated_calories != null && session.estimated_calories > 0 && (
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-orange-500/10 flex items-center justify-center">
                    <Flame size={16} className="text-orange-400" />
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-500 font-bold uppercase">Calorías est.</p>
                    <p className="text-sm text-white font-bold">{session.estimated_calories.toLocaleString()} kcal</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── Compartir en redes ── */}
        {session.status === 'completed' && (
          <button
            onClick={handleOpenShare}
            disabled={preparingShare}
            className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-primary-500 hover:bg-primary-600 disabled:opacity-60 text-white font-bold transition-colors"
          >
            {preparingShare ? <Loader2 size={18} className="animate-spin" /> : <Share2 size={18} />}
            Compartir entrenamiento
          </button>
        )}

        {/* ── Notas Finales ── */}
        {session.final_notes && (
          <div className="bg-gray-900/50 border border-gray-800 rounded-2xl p-4 flex gap-3">
            <StickyNote size={20} className="text-gray-600 shrink-0" />
            <p className="text-gray-300 text-sm leading-relaxed italic">{session.final_notes}</p>
          </div>
        )}

        {/* ── Resultados por Sección ── */}
        <div className="flex flex-col gap-8 mt-2">
          {/* Sesión libre: sin plantilla, mostrar todos los resultados directamente */}
          {!template && session.results.length > 0 && (
            <div className="flex flex-col gap-4">
              <h3 className="text-white font-bold text-base px-1">Ejercicios realizados</h3>
              <div className="flex flex-col gap-3">
                {session.results.map((result) => (
                    <div key={result.id} className="bg-gray-900 border border-gray-800 rounded-2xl p-4">
                      <div className="flex items-start justify-between gap-4 mb-4">
                        <div className="flex items-center gap-3">
                          <ExerciseImage
                            imagePath={result.exercise_image_path}
                            imageUrl={result.exercise_image_url}
                            name={result.exercise_name ?? ''}
                          />
                          <div>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => {
                                  setInfoExerciseId(result.exercise_id);
                                  setInfoExerciseName(result.exercise_name ?? '');
                                }}
                                className="text-white font-bold text-sm leading-tight text-left hover:text-primary-400 transition-colors"
                              >
                                {result.exercise_name}
                              </button>
                              <button aria-label="Ver informacion"
                                onClick={() => {
                                  setInfoExerciseId(result.exercise_id);
                                  setInfoExerciseName(result.exercise_name ?? '');
                                }}
                                className="p-1 rounded-full text-gray-600 hover:text-gray-300 transition-colors shrink-0"
                              >
                                <Info size={13} />
                              </button>
                              {result.exercise_video_url && (
                                <button aria-label="Reproducir"
                                  onClick={() => {
                                    setSelectedVideoUrl(result.exercise_video_url!);
                                    setExerciseNameForVideo(result.exercise_name ?? '');
                                  }}
                                  className="p-1.5 rounded-full bg-primary-500/20 text-primary-500 hover:bg-primary-500 hover:text-white transition-colors shrink-0"
                                >
                                  <Play size={10} fill="currentColor" />
                                </button>
                              )}
                            </div>
                            <Badge label={result.rx_or_scaled.toUpperCase()} size="sm" color={result.rx_or_scaled === 'rx' ? '#10b981' : '#f59e0b'} />
                          </div>
                        </div>
                        {result.is_personal_record === 1 && (
                          <div className="bg-amber-500/10 border border-amber-500/30 text-amber-500 px-2 py-1 rounded-lg flex items-center gap-1">
                            <Trophy size={14} fill="currentColor" />
                            <span className="text-[10px] font-bold uppercase tracking-wide">¡NUEVO PR!</span>
                          </div>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        {result.actual_weight_value && (
                          <div className="bg-gray-950 p-2.5 rounded-xl border border-gray-800/50">
                            <div className="flex items-center gap-1.5 mb-1"><Scale size={12} className="text-gray-600" /><span className="text-[10px] font-bold text-gray-500 uppercase">Peso</span></div>
                            <span className="text-base font-black text-white">{result.actual_weight_value} <span className="text-[10px] font-normal text-gray-500">{result.weight_unit_abbreviation || 'kg'}</span></span>
                          </div>
                        )}
                        {result.actual_repetitions && (
                          <div className="bg-gray-950 p-2.5 rounded-xl border border-gray-800/50">
                            <div className="flex items-center gap-1.5 mb-1"><TrendingUp size={12} className="text-gray-600" /><span className="text-[10px] font-bold text-gray-500 uppercase">Reps</span></div>
                            <span className="text-base font-black text-white">{result.actual_repetitions}</span>
                          </div>
                        )}
                        {result.actual_rounds && (
                          <div className="bg-gray-950 p-2.5 rounded-xl border border-gray-800/50">
                            <div className="flex items-center gap-1.5 mb-1"><Activity size={12} className="text-gray-600" /><span className="text-[10px] font-bold text-gray-500 uppercase">Rondas</span></div>
                            <span className="text-base font-black text-white">{result.actual_rounds}</span>
                          </div>
                        )}
                        {result.actual_time_seconds && (
                          <div className="bg-gray-950 p-2.5 rounded-xl border border-gray-800/50">
                            <div className="flex items-center gap-1.5 mb-1"><Clock size={12} className="text-gray-600" /><span className="text-[10px] font-bold text-gray-500 uppercase">Tiempo</span></div>
                            <span className="text-base font-black text-white">{Math.floor(result.actual_time_seconds / 60)}:{(result.actual_time_seconds % 60).toString().padStart(2, '0')}</span>
                          </div>
                        )}
                        {result.actual_distance_value && (
                          <div className="bg-gray-950 p-2.5 rounded-xl border border-gray-800/50">
                            <div className="flex items-center gap-1.5 mb-1"><Activity size={12} className="text-gray-600" /><span className="text-[10px] font-bold text-gray-500 uppercase">Distancia</span></div>
                            <span className="text-base font-black text-white">{result.actual_distance_value} <span className="text-[10px] font-normal text-gray-500">{result.distance_unit_abbreviation || 'm'}</span></span>
                          </div>
                        )}
                        {result.result_text && (
                          <div className="col-span-2 bg-gray-950 p-3 rounded-xl border border-gray-800/50">
                            <div className="flex items-center gap-1.5 mb-1"><Info size={12} className="text-gray-600" /><span className="text-[10px] font-bold text-gray-500 uppercase">Resultado</span></div>
                            <p className="text-sm text-gray-300 italic">"{result.result_text}"</p>
                          </div>
                        )}
                        {result.notes && (
                          <div className="col-span-2 bg-gray-950 p-3 rounded-xl border border-gray-800/50">
                            <div className="flex items-center gap-1.5 mb-1"><StickyNote size={12} className="text-gray-600" /><span className="text-[10px] font-bold text-gray-500 uppercase">Notas</span></div>
                            <p className="text-sm text-gray-300">{result.notes}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Sesión con plantilla: agrupar por sección */}
          {template?.sections.map((section) => {
            const sectionResults = getSectionResults(session.results, section);
            if (sectionResults.length === 0) return null;

            return (
              <div key={section.id} className="flex flex-col gap-4">
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <Badge label={section.section_type_name || ''} color={section.section_type_color} size="sm" />
                    <h3 className="text-white font-bold text-base">{section.visible_title || 'Sección'}</h3>
                  </div>
                  {section.work_format_name && (
                    <span className="text-[10px] font-black text-gray-500 uppercase tracking-tighter">{section.work_format_name}</span>
                  )}
                </div>

                <div className="flex flex-col gap-3">
                  {sectionResults.map((result) => (
                    <div key={result.id} className="bg-gray-900 border border-gray-800 rounded-2xl p-4">
                      <div className="flex items-start justify-between gap-4 mb-4">
                        <div className="flex items-center gap-3">
                          <ExerciseImage
                            imagePath={result.exercise_image_path}
                            imageUrl={result.exercise_image_url}
                            name={result.exercise_name ?? ''}
                          />
                          <div>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => {
                                  setInfoExerciseId(result.exercise_id);
                                  setInfoExerciseName(result.exercise_name ?? '');
                                }}
                                className="text-white font-bold text-sm leading-tight text-left hover:text-primary-400 transition-colors"
                              >
                                {result.exercise_name}
                              </button>
                              <button
                                onClick={() => {
                                  setInfoExerciseId(result.exercise_id);
                                  setInfoExerciseName(result.exercise_name ?? '');
                                }}
                                className="p-1 rounded-full text-gray-600 hover:text-gray-300 transition-colors shrink-0"
                                aria-label="Ver información del ejercicio"
                              >
                                <Info size={13} />
                              </button>
                              {result.exercise_video_url && (
                                <button
                                  onClick={() => {
                                    setSelectedVideoUrl(result.exercise_video_url!);
                                    setExerciseNameForVideo(result.exercise_name ?? '');
                                  }}
                                  className="p-1.5 rounded-full bg-primary-500/20 text-primary-500 hover:bg-primary-500 hover:text-white transition-colors shrink-0"
                                  aria-label="Ver video"
                                >
                                  <Play size={10} fill="currentColor" />
                                </button>
                              )}
                            </div>
                            <Badge label={result.rx_or_scaled.toUpperCase()} size="sm" color={result.rx_or_scaled === 'rx' ? '#10b981' : '#f59e0b'} />
                          </div>
                        </div>
                        {result.is_personal_record === 1 && (
                          <div className="bg-amber-500/10 border border-amber-500/30 text-amber-500 px-2 py-1 rounded-lg flex items-center gap-1 animate-bounce">
                            <Trophy size={14} fill="currentColor" />
                            <span className="text-[10px] font-bold uppercase tracking-wide">¡NUEVO PR!</span>
                          </div>
                        )}
                      </div>

                      {/* Grilla de Resultados */}
                      <div className="grid grid-cols-2 gap-4">
                        {result.actual_weight_value && (
                          <div className="bg-gray-950 p-2.5 rounded-xl border border-gray-800/50">
                            <div className="flex items-center gap-1.5 mb-1">
                              <Scale size={12} className="text-gray-600" />
                              <span className="text-[10px] font-bold text-gray-500 uppercase">Peso</span>
                            </div>
                            <span className="text-base font-black text-white">
                              {result.actual_weight_value} <span className="text-[10px] font-normal text-gray-500">{result.weight_unit_abbreviation || 'kg'}</span>
                            </span>
                          </div>
                        )}

                        {result.actual_repetitions && (
                          <div className="bg-gray-950 p-2.5 rounded-xl border border-gray-800/50">
                            <div className="flex items-center gap-1.5 mb-1">
                              <TrendingUp size={12} className="text-gray-600" />
                              <span className="text-[10px] font-bold text-gray-500 uppercase">Reps</span>
                            </div>
                            <span className="text-base font-black text-white">{result.actual_repetitions}</span>
                          </div>
                        )}

                        {result.actual_time_seconds && (
                          <div className="bg-gray-950 p-2.5 rounded-xl border border-gray-800/50">
                            <div className="flex items-center gap-1.5 mb-1">
                              <Clock size={12} className="text-gray-600" />
                              <span className="text-[10px] font-bold text-gray-500 uppercase">Tiempo</span>
                            </div>
                            <span className="text-base font-black text-white">
                              {Math.floor(result.actual_time_seconds / 60)}:{(result.actual_time_seconds % 60).toString().padStart(2, '0')}
                            </span>
                          </div>
                        )}

                        {result.actual_distance_value && (
                          <div className="bg-gray-950 p-2.5 rounded-xl border border-gray-800/50">
                            <div className="flex items-center gap-1.5 mb-1">
                              <Activity size={12} className="text-gray-600" />
                              <span className="text-[10px] font-bold text-gray-500 uppercase">Distancia</span>
                            </div>
                            <span className="text-base font-black text-white">
                              {result.actual_distance_value} <span className="text-[10px] font-normal text-gray-500">{result.distance_unit_abbreviation || 'm'}</span>
                            </span>
                          </div>
                        )}

                        {result.result_text && (
                          <div className="col-span-2 bg-gray-950 p-3 rounded-xl border border-gray-800/50">
                             <div className="flex items-center gap-1.5 mb-1">
                              <Info size={12} className="text-gray-600" />
                              <span className="text-[10px] font-bold text-gray-500 uppercase">Resultado</span>
                            </div>
                            <p className="text-sm text-gray-300 italic">"{result.result_text}"</p>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* ── Botón Volver ── */}
        <button
          onClick={() => navigate('/sesiones')}
          className="w-full bg-gray-900 border border-gray-800 text-white font-bold py-4 rounded-2xl hover:bg-gray-800 transition-colors active:scale-[0.98]"
        >
          Volver al Historial
        </button>
      </div>

      {/* Modal de Video */}
      <Modal
        isOpen={Boolean(selectedVideoUrl)}
        onClose={() => setSelectedVideoUrl(null)}
        title={exerciseNameForVideo}
        size="md"
      >
        <div className="flex flex-col gap-4">
          {selectedVideoUrl && <VideoEmbed url={selectedVideoUrl} />}
          <p className="text-xs text-gray-500 text-center">
            Podes cerrar este video para volver al resumen.
          </p>
        </div>
      </Modal>

      {/* Modal de Información del Ejercicio */}
      <ExerciseInfoModal
        exerciseId={infoExerciseId}
        exerciseName={infoExerciseName}
        onClose={() => setInfoExerciseId(null)}
      />

      {/* Primera confirmación de eliminación */}
      <Modal
        isOpen={showDeleteConfirm1}
        onClose={() => setShowDeleteConfirm1(false)}
        title="Eliminar sesión"
        size="sm"
      >
        <div className="flex flex-col gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center shrink-0">
              <Trash2 size={20} className="text-red-500" />
            </div>
            <div>
              <p className="text-white text-sm font-medium mb-1">
                ¿Querés eliminar esta sesión?
              </p>
              <p className="text-gray-400 text-xs leading-relaxed">
                Esta acción eliminará la sesión, todos sus ejercicios y récords personales asociados. No se puede deshacer.
              </p>
            </div>
          </div>
          <div className="flex gap-3 mt-2">
            <button
              onClick={() => setShowDeleteConfirm1(false)}
              className="flex-1 bg-gray-800 text-white font-medium py-3 rounded-xl text-sm hover:bg-gray-700 transition-colors"
            >
              Cancelar
            </button>
            <button
              onClick={() => {
                setShowDeleteConfirm1(false);
                setShowDeleteConfirm2(true);
              }}
              className="flex-1 bg-red-500 text-white font-medium py-3 rounded-xl text-sm hover:bg-red-600 transition-colors"
            >
              Continuar
            </button>
          </div>
        </div>
      </Modal>

      {/* Segunda confirmación de eliminación */}
      <Modal
        isOpen={showDeleteConfirm2}
        onClose={() => setShowDeleteConfirm2(false)}
        title="Confirmar eliminación"
        size="sm"
      >
        <div className="flex flex-col gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center shrink-0">
              <Flame size={20} className="text-red-500" />
            </div>
            <div>
              <p className="text-white text-sm font-medium mb-1">
                Última confirmación
              </p>
              <p className="text-gray-400 text-xs leading-relaxed">
                ¿Estás completamente seguro? Se borrarán todos los datos de esta sesión permanentemente.
              </p>
            </div>
          </div>
          <div className="flex gap-3 mt-2">
            <button
              onClick={() => setShowDeleteConfirm2(false)}
              className="flex-1 bg-gray-800 text-white font-medium py-3 rounded-xl text-sm hover:bg-gray-700 transition-colors"
              disabled={deleting}
            >
              Cancelar
            </button>
            <button
              onClick={handleDeleteSession}
              disabled={deleting}
              className="flex-1 bg-red-600 text-white font-medium py-3 rounded-xl text-sm hover:bg-red-700 transition-colors disabled:opacity-50"
            >
              {deleting ? 'Eliminando...' : 'Sí, eliminar'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Vista previa de la tarjeta para compartir */}
      <Modal
        isOpen={shareData !== null}
        onClose={() => setShareData(null)}
        title="Compartir entrenamiento"
        size="md"
      >
        {shareData && (
          <div className="flex flex-col gap-4">
            <img
              src={shareData.previewUrl}
              alt="Tarjeta del entrenamiento"
              className="w-full rounded-2xl border border-gray-800"
            />
            <p className="text-xs text-gray-400 whitespace-pre-line bg-gray-950 border border-gray-800 rounded-xl p-3">
              {shareData.text}
            </p>
            <p className="text-[11px] text-gray-500 leading-relaxed">
              Elegí la red en el menú de tu teléfono. El texto se copia solo: en Instagram pegalo
              como descripción.
            </p>
            <button
              onClick={handleShare}
              disabled={sharing}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-primary-500 hover:bg-primary-600 disabled:opacity-60 text-white font-bold transition-colors"
            >
              {sharing ? <Loader2 size={18} className="animate-spin" /> : <Share2 size={18} />}
              Compartir
            </button>
          </div>
        )}
      </Modal>
    </>
  );
}
