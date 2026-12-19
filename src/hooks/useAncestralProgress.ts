import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useGardenStorage } from './useGardenStorage';

export interface Module {
  id: string;
  name: string;
  display_name: string;
  description: string | null;
  lineage: string;
  chakra_color: string;
  icon_name: string | null;
  order_index: number;
}

export interface Lesson {
  id: string;
  module_id: string;
  name: string;
  display_name: string;
  description: string | null;
  video_url: string | null;
  order_index: number;
}

export interface ModuleProgress {
  id: string;
  user_id: string;
  module_id: string;
  unlocked_at: string;
  completed_at: string | null;
}

export interface LessonProgress {
  id: string;
  user_id: string;
  lesson_id: string;
  completed_at: string;
  notes: string | null;
}

export interface FieldJournalEntry {
  id: string;
  user_id: string;
  lesson_id: string;
  file_path: string;
  file_name: string;
  file_type: string | null;
  file_size: number | null;
  status: 'local' | 'personal' | 'pending' | 'reviewed' | 'certified';
  uploaded_at: string;
}

interface ProgressData { moduleProgress: ModuleProgress[]; lessonProgress: LessonProgress[]; fieldJournal: FieldJournalEntry[] }
const empty = (): ProgressData => ({ moduleProgress: [], lessonProgress: [], fieldJournal: [] });

export function useAncestralProgress() {
  const storage = useGardenStorage();
  const [modules, setModules] = useState<Module[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [progress, setProgress] = useState<ProgressData>(empty);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const { toast } = useToast();
  const fetchData = useCallback(async () => {
    setIsLoading(true); setError('');
    try {
      const [m, l, saved] = await Promise.all([
        supabase.from('modules').select('*').order('order_index'),
        supabase.from('lessons').select('*').order('order_index'),
        storage.read<ProgressData>('lessons'),
      ]);
      if (m.error) throw m.error; if (l.error) throw l.error;
      setModules(m.data ?? []); setLessons(l.data ?? []);
      if (saved) setProgress(saved);
      else if (!storage.device) {
        // Preserve existing Cloud progress when opening the new storage system.
        const [mp, lp, fj] = await Promise.all([
          supabase.from('user_module_progress').select('*'),
          supabase.from('user_lesson_progress').select('*'),
          supabase.from('field_journal').select('*'),
        ]);
        if (mp.error || lp.error || fj.error) throw mp.error || lp.error || fj.error;
        setProgress({ moduleProgress: mp.data ?? [], lessonProgress: lp.data ?? [], fieldJournal: (fj.data ?? []) as FieldJournalEntry[] });
      } else setProgress(empty());
    } catch (err) { setError(err instanceof Error ? err.message : 'Lessons did not load. Try again.'); }
    finally { setIsLoading(false); }
  }, [storage.owner]);
  useEffect(() => { setProgress(empty()); if (storage.isLoaded) fetchData(); }, [fetchData, storage.isLoaded]);
  const validateFile = (file: File) => file.size <= 10 * 1024 * 1024 && ['image/jpeg','image/png','image/gif','image/webp','application/pdf'].includes(file.type);
  const completeLesson = async (lessonId: string, notes?: string): Promise<boolean> => {
    try {
      if (isLoading || error) throw new Error('Load your lesson progress before making changes.');
      if (!lessons.some(l => l.id === lessonId)) throw new Error('Choose a lesson first.');
      const current = await storage.read<ProgressData>('lessons') ?? progress;
      const next = { ...current, lessonProgress: [...current.lessonProgress.filter(l => l.lesson_id !== lessonId),
        { id: crypto.randomUUID(), user_id: storage.owner, lesson_id: lessonId, completed_at: new Date().toISOString(), notes: notes ?? null }] };
      await storage.write('lessons', next); setProgress(next);
      toast({ title: 'Lesson completed', description: storage.device ? 'Progress saved on this device.' : 'Progress saved in your account.' });
      return true;
    } catch (err) { toast({ title: 'Not saved', description: err instanceof Error ? err.message : 'Try again.', variant: 'destructive' }); return false; }
  };
  const uploadToJournal = async (lessonId: string, file: File): Promise<boolean> => {
    try {
      if (isLoading || error) throw new Error('Load your lesson journal before making changes.');
      if (!validateFile(file)) throw new Error('Choose an image or PDF under 10 MB.');
      if (!lessons.some(l => l.id === lessonId)) throw new Error('Choose a lesson first.');
      const path = await storage.saveFile(file);
      const current = await storage.read<ProgressData>('lessons') ?? progress;
      const entry: FieldJournalEntry = { id: crypto.randomUUID(), user_id: storage.owner, lesson_id: lessonId, file_path: path,
        file_name: file.name, file_type: file.type, file_size: file.size, status: storage.device ? 'local' : 'personal', uploaded_at: new Date().toISOString() };
      const next = { ...current, fieldJournal: [...current.fieldJournal, entry] };
      await storage.write('lessons', next); setProgress(next);
      toast({ title: 'Journal file saved', description: storage.device ? 'Kept on this device. Not submitted for review.' : 'Kept in your personal account. Not submitted for review.' });
      return true;
    } catch (err) { toast({ title: 'Not saved', description: err instanceof Error ? err.message : 'Try again.', variant: 'destructive' }); return false; }
  };
  const getLessonsForModule = (moduleId: string) => lessons.filter(l => l.module_id === moduleId);
  const isLessonCompleted = (lessonId: string) => progress.lessonProgress.some(p => p.lesson_id === lessonId);
  const getModuleCompletionPercent = (moduleId: string) => {
    const mine = getLessonsForModule(moduleId);
    return mine.length ? Math.round(mine.filter(l => isLessonCompleted(l.id)).length / mine.length * 100) : 0;
  };
  return { modules, lessons, ...progress, user: storage.device ? null : { id: storage.owner }, device: storage.device, isLoading, error,
    isModuleUnlocked: (_: string) => true,
    isModuleCompleted: (id: string) => getModuleCompletionPercent(id) === 100,
    isLessonCompleted, getLessonsForModule, getModuleCompletionPercent,
    getJournalEntriesForLesson: (id: string) => progress.fieldJournal.filter(j => j.lesson_id === id),
    getOverallProgress: () => lessons.length ? Math.round(lessons.filter(l => isLessonCompleted(l.id)).length / lessons.length * 100) : 0,
    completeLesson, uploadToJournal, refreshData: fetchData, fileUrl: storage.fileUrl,
  };
}
