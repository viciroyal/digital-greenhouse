import { useAncestralProgress } from '@/hooks/useAncestralProgress';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Upload, Check, Loader2, AlertCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface LessonDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  level: number | null;
  onLevelComplete?: () => void;
}

// Content mapping for each level (module_order -> content)
const levelContent: Record<number, {
  orisha: string;
  title: string;
  transmission: string;
  journalTask: string;
  color: string;
}> = {
  1: {
    orisha: 'OGUN',
    title: 'THE IRON ROOT',
    transmission: 'We stand on the shoulders of the Muscogee (The Mounds), the Maroons (The Seed), and the Xingu (Terra Preta). We do not till; we build the black earth.',
    journalTask: 'Upload photo of Broadforking or Drill Radishes.',
    color: '#ff0000',
  },
  2: {
    orisha: 'BABALU AYE',
    title: 'THE MAGNETIC EARTH',
    transmission: 'We honor the Olmec (Magnetism), the Toltec (Dream), and the Inca (Hydrology). The stone is alive. We use Basalt to structure the soil\'s memory.',
    journalTask: 'Upload photo of Rock Dust Application.',
    color: '#ffbf00',
  },
  3: {
    orisha: 'SHANGO',
    title: 'THE THUNDER SIGNAL',
    transmission: 'We map the farm by Dogon Starlight, Maya Time, and Vedic Fire. We are the antenna between the Sky and the Clay.',
    journalTask: 'Upload photo of Copper Antenna or Fire Ritual.',
    color: '#00bfff',
  },
  4: {
    orisha: 'OSHUN',
    title: 'THE SWEET ALCHEMY',
    transmission: 'We refine the harvest using Kemetic Gold Standards and the Joseon (Morning Calm) fermentation. We turn the bitter weed into the sweet wine.',
    journalTask: 'Upload Refractometer Reading (12+ Brix).',
    color: '#ffd700',
  },
};

interface Lesson {
  id: string;
  name: string;
  display_name: string;
  order_index: number;
}

interface LessonProgress {
  lesson_id: string;
  hasJournalEntry: boolean;
}

/**
 * Lesson Drawer - Side panel for lesson content
 * Two tabs: THE TRANSMISSION and THE FIELD JOURNAL
 */
const LessonDrawer = ({ isOpen, onClose, level, onLevelComplete }: LessonDrawerProps) => {
  const [activeTab, setActiveTab] = useState<'transmission' | 'journal'>('transmission');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [lessonProgress, setLessonProgress] = useState<LessonProgress[]>([]);
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const progress = useAncestralProgress();
  const user = progress.user;
  const { toast } = useToast();

  const content = level ? levelContent[level] : null;

  useEffect(() => {
    if (!isOpen || !level) return;
    const module = progress.modules.find(m => m.order_index === level);
    const list = module ? progress.getLessonsForModule(module.id) : [];
    setLessons(list);
    setSelectedLessonId(current => list.some(l => l.id === current) ? current : list[0]?.id ?? null);
    setLessonProgress(list.map(l => ({ lesson_id: l.id, hasJournalEntry: progress.isLessonCompleted(l.id) })));
  }, [isOpen, level, progress.modules, progress.lessons, progress.lessonProgress]);

  // Check if a lesson has been completed
  const isLessonCompleted = (lessonId: string): boolean => {
    return lessonProgress.some(p => p.lesson_id === lessonId && p.hasJournalEntry);
  };

  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
    setError(null);
    setUploadSuccess(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleSubmit = async () => {
    if (!selectedFile || !selectedLessonId) return;
    setIsUploading(true); setError(null); setUploadSuccess(false);
    try {
      if (!await progress.uploadToJournal(selectedLessonId, selectedFile)) throw new Error('Your journal did not save. Check the file and try again.');
      if (!await progress.completeLesson(selectedLessonId)) throw new Error('Your file saved, but lesson completion did not save. Try again.');
      setUploadSuccess(true); onLevelComplete?.();
    } catch (err) { setError(err instanceof Error ? err.message : 'Not saved. Try again.'); }
    finally { setIsUploading(false); }
  };

  return (
    <AnimatePresence>
      {isOpen && content && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 z-[90] bg-black/50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Drawer */}
          <motion.div
            className="fixed top-0 right-0 h-full w-full max-w-md z-[95] overflow-y-auto"
            style={{
              background: 'rgba(20, 20, 15, 0.85)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
              borderLeft: `1px solid ${content.color}40`,
              boxShadow: `-10px 0 40px rgba(0, 0, 0, 0.5), 0 0 30px ${content.color}20`,
            }}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          >
            {/* Close Button */}
            <motion.button
              className="absolute top-6 right-6 z-10 p-2 rounded-full"
              style={{
                background: 'rgba(0, 0, 0, 0.5)',
                border: '1px solid hsl(0 0% 30%)',
              }}
              whileHover={{ 
                scale: 1.1,
                boxShadow: '0 0 20px rgba(255, 0, 0, 0.5)',
              }}
              onClick={onClose}
            >
              <X className="w-5 h-5 text-white hover:text-red-500 transition-colors" />
            </motion.button>

            {/* Header */}
            <div className="p-6 pt-8 border-b" style={{ borderColor: `${content.color}30` }}>
              <p 
                className="text-sm tracking-[0.3em] mb-2"
                style={{ 
                  fontFamily: "'Space Mono', monospace",
                  color: content.color,
                }}
              >
                {content.orisha}
              </p>
              <h2 
                className="text-2xl tracking-wide"
                style={{ 
                  fontFamily: "'Staatliches', sans-serif",
                  color: 'white',
                  textShadow: `0 0 20px ${content.color}40`,
                }}
              >
                {content.title}
              </h2>
              {!user && (
                <p 
                  className="text-xs mt-2"
                  style={{ 
                    fontFamily: "'Space Mono', monospace",
                    color: 'hsl(0 60% 60%)',
                  }}
                >
                  Your journal is kept on this device, not submitted for review.
                </p>
              )}
            </div>

            {/* Tabs */}
            <div className="flex border-b" style={{ borderColor: `${content.color}20` }}>
              <button
                className="flex-1 py-4 px-4 text-sm tracking-widest transition-all"
                style={{
                  fontFamily: "'Space Mono', monospace",
                  color: activeTab === 'transmission' ? content.color : 'hsl(0 0% 50%)',
                  background: activeTab === 'transmission' ? `${content.color}15` : 'transparent',
                  borderBottom: activeTab === 'transmission' ? `2px solid ${content.color}` : '2px solid transparent',
                }}
                onClick={() => setActiveTab('transmission')}
              >
                THE TRANSMISSION
              </button>
              <button
                className="flex-1 py-4 px-4 text-sm tracking-widest transition-all"
                style={{
                  fontFamily: "'Space Mono', monospace",
                  color: activeTab === 'journal' ? content.color : 'hsl(0 0% 50%)',
                  background: activeTab === 'journal' ? `${content.color}15` : 'transparent',
                  borderBottom: activeTab === 'journal' ? `2px solid ${content.color}` : '2px solid transparent',
                }}
                onClick={() => setActiveTab('journal')}
              >
                THE FIELD JOURNAL
              </button>
            </div>

            {/* Tab Content */}
            <div className="p-6">
              {activeTab === 'transmission' ? (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="space-y-6"
                >
                  {/* Lore Section */}
                  <div className="space-y-3">
                    <h3 
                      className="text-xs tracking-[0.2em]"
                      style={{ 
                        fontFamily: "'Space Mono', monospace",
                        color: 'hsl(0 0% 50%)',
                      }}
                    >
                      PROTOCOL
                    </h3>
                    <p 
                      className="text-lg leading-relaxed"
                      style={{ 
                        fontFamily: "'Space Mono', monospace",
                        color: 'hsl(0 0% 85%)',
                      }}
                    >
                      {content.transmission}
                    </p>
                  </div>

                  {/* Lessons List */}
                  {lessons.length > 0 && (
                    <div className="space-y-3">
                      <h3 
                        className="text-xs tracking-[0.2em]"
                        style={{ 
                          fontFamily: "'Space Mono', monospace",
                          color: 'hsl(0 0% 50%)',
                        }}
                      >
                        LESSONS
                      </h3>
                      <div className="space-y-2">
                        {lessons.map((lesson, index) => {
                          const completed = isLessonCompleted(lesson.id);
                          return (
                            <div
                              key={lesson.id}
                              className="p-3 rounded-lg flex items-center justify-between gap-3"
                              style={{
                                background: completed ? `${content.color}15` : 'rgba(0, 0, 0, 0.2)',
                                border: `1px solid ${completed ? content.color + '60' : content.color + '20'}`,
                              }}
                            >
                              <p 
                                className="text-sm"
                                style={{ 
                                  fontFamily: "'Space Mono', monospace",
                                  color: completed ? content.color : 'hsl(0 0% 75%)',
                                }}
                              >
                                {index + 1}. {lesson.display_name}
                              </p>
                              {completed && (
                                <div 
                                  className="flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center"
                                  style={{ background: content.color }}
                                >
                                  <Check className="w-3 h-3 text-black" />
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Divider */}
                  <div 
                    className="h-px w-full"
                    style={{ background: `linear-gradient(90deg, transparent, ${content.color}40, transparent)` }}
                  />

                  {/* Placeholder for video/content */}
                  <div 
                    className="aspect-video rounded-xl flex items-center justify-center"
                    style={{
                      background: 'rgba(0, 0, 0, 0.3)',
                      border: `1px dashed ${content.color}40`,
                    }}
                  >
                    <p 
                      className="text-sm"
                      style={{ 
                        fontFamily: "'Space Mono', monospace",
                        color: 'hsl(0 0% 40%)',
                      }}
                    >
                      [VIDEO TRANSMISSION]
                    </p>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="space-y-6"
                >
                  {/* Task Description */}
                  <div className="space-y-3">
                    <h3 
                      className="text-xs tracking-[0.2em]"
                      style={{ 
                        fontFamily: "'Space Mono', monospace",
                        color: 'hsl(0 0% 50%)',
                      }}
                    >
                      YOUR TASK
                    </h3>
                    <p 
                      className="text-lg leading-relaxed"
                      style={{ 
                        fontFamily: "'Space Mono', monospace",
                        color: 'hsl(0 0% 85%)',
                      }}
                    >
                      {content.journalTask}
                    </p>
                  </div>

                  {/* Lesson Selector */}
                  {lessons.length > 1 && (
                    <div className="space-y-2">
                      <label 
                        className="text-xs tracking-[0.2em]"
                        style={{ 
                          fontFamily: "'Space Mono', monospace",
                          color: 'hsl(0 0% 50%)',
                        }}
                      >
                        SELECT LESSON
                      </label>
                      <select
                        value={selectedLessonId || ''}
                        onChange={(e) => setSelectedLessonId(e.target.value)}
                        className="w-full p-3 rounded-lg text-sm"
                        style={{
                          fontFamily: "'Space Mono', monospace",
                          background: 'rgba(0, 0, 0, 0.4)',
                          border: `1px solid ${content.color}40`,
                          color: 'hsl(0 0% 85%)',
                        }}
                      >
                        {lessons.map((lesson) => (
                          <option key={lesson.id} value={lesson.id}>
                            {lesson.display_name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Upload Zone */}
                  <div
                    className="relative rounded-xl p-8 transition-all cursor-pointer"
                    style={{
                      background: uploadSuccess 
                        ? `${content.color}25` 
                        : selectedFile 
                          ? `${content.color}15` 
                          : 'rgba(0, 0, 0, 0.3)',
                      border: uploadSuccess
                        ? `2px solid ${content.color}`
                        : selectedFile 
                          ? `2px solid ${content.color}80` 
                          : `2px dashed ${content.color}40`,
                    }}
                    onDrop={handleDrop}
                    onDragOver={(e) => e.preventDefault()}
                  >
                    <input
                      type="file"
                      accept="image/*"
                      className="absolute inset-0 opacity-0 cursor-pointer"
                      onChange={handleFileUpload}
                      disabled={isUploading || uploadSuccess}
                    />
                    
                    <div className="flex flex-col items-center gap-4 text-center">
                      {uploadSuccess ? (
                        <>
                          <motion.div 
                            className="w-16 h-16 rounded-full flex items-center justify-center"
                            style={{
                              background: `${content.color}40`,
                              border: `2px solid ${content.color}`,
                            }}
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: 'spring', damping: 15 }}
                          >
                            <Check className="w-8 h-8" style={{ color: content.color }} />
                          </motion.div>
                          <div>
                            <p 
                              className="text-sm mb-1"
                              style={{ 
                                fontFamily: "'Space Mono', monospace",
                                color: content.color,
                              }}
                            >
                              JOURNAL SAVED
                            </p>
                            <p 
                              className="text-xs"
                              style={{ 
                                fontFamily: "'Space Mono', monospace",
                                color: 'hsl(0 0% 60%)',
                              }}
                            >
                              Saved as a personal journal — not submitted for review.
                            </p>
                          </div>
                        </>
                      ) : selectedFile ? (
                        <>
                          <div 
                            className="w-16 h-16 rounded-full flex items-center justify-center"
                            style={{
                              background: `${content.color}30`,
                              border: `2px solid ${content.color}80`,
                            }}
                          >
                            <Check className="w-8 h-8" style={{ color: content.color }} />
                          </div>
                          <div>
                            <p 
                              className="text-sm mb-1"
                              style={{ 
                                fontFamily: "'Space Mono', monospace",
                                color: content.color,
                              }}
                            >
                              FILE SELECTED
                            </p>
                            <p 
                              className="text-xs"
                              style={{ 
                                fontFamily: "'Space Mono', monospace",
                                color: 'hsl(0 0% 60%)',
                              }}
                            >
                              {selectedFile.name}
                            </p>
                          </div>
                        </>
                      ) : (
                        <>
                          <div 
                            className="w-16 h-16 rounded-full flex items-center justify-center"
                            style={{
                              background: 'rgba(0, 0, 0, 0.3)',
                              border: `1px solid ${content.color}40`,
                            }}
                          >
                            <Upload className="w-8 h-8" style={{ color: content.color }} />
                          </div>
                          <div>
                            <p 
                              className="text-sm mb-1"
                              style={{ 
                                fontFamily: "'Space Mono', monospace",
                                color: 'hsl(0 0% 70%)',
                              }}
                            >
                              SEED BED DROP ZONE
                            </p>
                            <p 
                              className="text-xs"
                              style={{ 
                                fontFamily: "'Space Mono', monospace",
                                color: 'hsl(0 0% 45%)',
                              }}
                            >
                              Drag & drop or click to upload
                            </p>
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Error Message */}
                  {error && (
                    <motion.div
                      className="flex items-center gap-2 p-3 rounded-lg"
                      style={{
                        background: 'rgba(255, 0, 0, 0.1)',
                        border: '1px solid rgba(255, 0, 0, 0.3)',
                      }}
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      <AlertCircle className="w-4 h-4 text-red-400" />
                      <p 
                        className="text-xs"
                        style={{ 
                          fontFamily: "'Space Mono', monospace",
                          color: 'hsl(0 60% 70%)',
                        }}
                      >
                        {error}
                      </p>
                    </motion.div>
                  )}

                  {/* Submit Button */}
                  {selectedFile && !uploadSuccess && (
                    <motion.button
                      className="w-full py-4 rounded-xl font-mono text-sm tracking-widest flex items-center justify-center gap-2"
                      style={{
                        fontFamily: "'Staatliches', sans-serif",
                        background: `linear-gradient(135deg, ${content.color}40, ${content.color}20)`,
                        border: `1px solid ${content.color}`,
                        color: 'white',
                        opacity: isUploading || progress.isLoading || !!progress.error ? 0.6 : 1,
                        cursor: isUploading || progress.isLoading || !!progress.error ? 'not-allowed' : 'pointer',
                      }}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      whileHover={!isUploading && user ? { 
                        scale: 1.02,
                        boxShadow: `0 0 20px ${content.color}40`,
                      } : {}}
                      whileTap={!isUploading && user ? { scale: 0.98 } : {}}
                      onClick={handleSubmit}
                      disabled={isUploading || progress.isLoading || !!progress.error}
                    >
                      {isUploading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          SUBMITTING...
                        </>
                      ) : (
                        'SUBMIT TO THE HOGON'
                      )}
                    </motion.button>
                  )}
                </motion.div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default LessonDrawer;
