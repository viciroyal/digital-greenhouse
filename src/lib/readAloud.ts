/** Read it to me: the device's own voice reads a screen, only when a child presses the button. */
const READABLE = 'h1, h2, h3, h4, p, li, label, legend, summary, dt, dd';
const SKIPPED = 'header, nav, [hidden], [aria-hidden="true"], [role="dialog"], details:not([open]) > :not(summary), .no-read, script, style';
export const READ_LIMIT = 1500;

/** The heading and main words inside one screen or pop-up, in reading order. */
export function collectReadableText(root: ParentNode | null, heading = ''): string[] {
  const lines = heading ? [heading] : [];
  if (!root) return lines;
  let length = heading.length;
  for (const element of Array.from(root.querySelectorAll<HTMLElement>(READABLE))) {
    // Only parts inside this screen are skipped; a pop-up reads its own words.
    const skipped = element.closest(SKIPPED);
    if (skipped && skipped !== root && (root as Node).contains(skipped)) continue;
    // A paragraph inside a list item is read once, with the list item.
    if (element.parentElement?.closest(READABLE)) continue;
    const text = (element.textContent ?? '').replace(/\s+/g, ' ').trim();
    if (!text || lines.includes(text)) continue;
    if (length + text.length > READ_LIMIT) break;
    lines.push(/[.!?:…]$/.test(text) ? text : `${text}.`);
    length += text.length;
  }
  return lines;
}

export const canReadAloud = () => typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';

type Listener = () => void;
const listeners = new Set<Listener>();
let speaking = false;
const setSpeaking = (value: boolean) => { if (speaking !== value) { speaking = value; listeners.forEach(listener => listener()); } };

export const isReading = () => speaking;
export const onReadingChange = (listener: Listener) => { listeners.add(listener); return () => { listeners.delete(listener); }; };

export function stopReading() {
  if (canReadAloud()) window.speechSynthesis.cancel();
  setSpeaking(false);
}

/** Speaks one line at a time in a steady voice. Nothing is spoken unless this is called from a button. */
export function readAloud(lines: string[]) {
  if (!canReadAloud() || !lines.length) return;
  window.speechSynthesis.cancel();
  setSpeaking(true);
  lines.forEach((line, index) => {
    const utterance = new SpeechSynthesisUtterance(line);
    utterance.rate = 0.85; utterance.pitch = 1; utterance.volume = 1;
    if (index === lines.length - 1) utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
  });
}
