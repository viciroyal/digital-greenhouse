import { useEffect, useState } from 'react';
import { Picture } from '@/components/layout/gardenPictures';
import { useAncestralProgress } from '@/hooks/useAncestralProgress';

export default function GardenLearning() {
  const learning = useAncestralProgress();
  const [lessonId, setLessonId] = useState('');
  const [notes, setNotes] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [url, setUrl] = useState('');
  useEffect(() => () => { if (url.startsWith('blob:')) URL.revokeObjectURL(url); }, [url]);
  const lesson = learning.lessons.find(l => l.id === lessonId);
  const entries = learning.getJournalEntriesForLesson(lessonId);
  const choose = (id: string) => { setLessonId(id); setNotes(learning.lessonProgress.find(p => p.lesson_id === id)?.notes ?? ''); setFile(null); setMessage(''); setUrl(''); };
  if (learning.isLoading) return <p role="status">Loading garden lessons…</p>;
  if (learning.error) return <div role="alert"><p>{learning.error}</p><button className="scene-button gap-2" onClick={learning.refreshData}><Picture name="retry" />Try loading lessons again</button></div>;
  return <section aria-label="Garden learning" className="space-y-4 text-base">
    <p>Explore a lesson with a grown-up. Your journal is only for you. Nobody marks it.</p>
    <label className="block space-y-2"><span className="flex items-center gap-2"><Picture name="help" />Choose a garden lesson</span><select aria-label="Choose a garden lesson" value={lessonId} disabled={busy} onChange={e => choose(e.target.value)} className="min-h-11 w-full rounded-xl border border-border bg-card px-3"><option value="">Choose a lesson</option>{learning.lessons.map(l => <option key={l.id} value={l.id}>{l.display_name}</option>)}</select></label>
    {lesson && <article className="space-y-4 rounded-xl border border-border p-4">
      <h3 className="section-title">{lesson.display_name}</h3>
      <p>{lesson.description || 'Read the activity with a grown-up and write what you learned.'}</p>
      <p >Ask a grown-up before digging, using tools, mixing ingredients, or trying a lesson activity. Some lessons describe traditions rather than proven growing methods.</p>
      <label className="block">My lesson notes<textarea aria-label="My lesson notes" value={notes} maxLength={2000} onChange={e => setNotes(e.target.value)} className="min-h-24 w-full rounded-xl border border-border bg-card p-3" /></label>
      <button className="scene-button scene-primary gap-2" disabled={busy} onClick={async () => { setBusy(true); try { setMessage(await learning.completeLesson(lesson.id, notes) ? 'Lesson and notes saved.' : 'Lesson not saved. Try again.'); } finally { setBusy(false); } }}><Picture name="save" />Save lesson completion</button>
      <p role="status">{learning.isLessonCompleted(lesson.id) ? 'You completed this lesson.' : 'Not completed yet.'}</p>
      <label className="block space-y-2"><span>My lesson file</span><input aria-label="My lesson file" type="file" accept="image/jpeg,image/png,image/gif,image/webp,application/pdf" onChange={e => setFile(e.target.files?.[0] ?? null)} /></label>
      <button className="scene-button gap-2" disabled={busy || !file} onClick={async () => { setBusy(true); try { if (await learning.uploadToJournal(lesson.id, file)) { setMessage('Journal file saved. Not submitted for review.'); setFile(null); } else setMessage('Journal file not saved. Check the file and try again.'); } finally { setBusy(false); } }}><Picture name="save" />Save lesson file</button>
      <ul className="space-y-2">{entries.map(entry => <li key={entry.id}><button className="scene-button gap-2" onClick={async () => { try { setUrl(await learning.fileUrl(entry.file_path)); } catch { setMessage('This file could not be opened. Try again.'); } }}><Picture name="open" />View lesson file {entry.file_name}</button></li>)}</ul>
      {url && <a className="scene-button inline-flex gap-2" href={url} target="_blank" rel="noopener noreferrer"><Picture name="link" />Open my lesson file</a>}
      {message && <p role="status">{message}</p>}
    </article>}
  </section>;
}