import { ArrowLeft, ArrowRight, RotateCcw, ArrowDown, ArrowUp, BadgeCheck, Camera, Carrot, ChevronDown, ChevronUp, Eraser, ExternalLink, FlaskConical, Info, Lightbulb, ListOrdered, Maximize, Package, Pencil, Plus, Search, ShowerHead, StickyNote, Store, TestTube, Trash2, Wheat, ZoomIn, ZoomOut, Bean, BookOpen, Bug, Calendar, CalendarCheck, Check, CircleCheck, ClipboardList, Droplets, Flower2, Footprints, Globe, HeartHandshake, Home, Layers, LayoutGrid, Leaf, LocateFixed, ListChecks, LogIn, MapPin, Menu, Music, Play, Printer, Ruler, Save, ShoppingBasket, Shovel, Sprout, Square, TreeDeciduous, Users, Volume2, Wrench, X, type LucideIcon } from 'lucide-react';

/** One picture for one meaning, everywhere on the site. Add a picture here, never beside a button. */
export const GARDEN_PICTURES = {
  // The four garden steps
  plan: ClipboardList, ready: Shovel, plant: Sprout, care: Droplets,
  // Garden actions
  plants: Leaf, places: Leaf, bed: Ruler, jobs: ListChecks, details: MapPin, layout: LayoutGrid, planted: CircleCheck,
  save: Save, signin: LogIn, weekly: CalendarCheck, print: Printer, tools: Wrench, more: Menu,
  // Garden tools
  pairing: HeartHandshake, scent: Bug, soil: Layers, calendar: Calendar, propagation: Bean, suppliers: ShoppingBasket, hole: TreeDeciduous, modal: Music,
  // Shared
  home: Home, help: BookOpen, garden: Flower2, read: Volume2, stop: Square, close: X, back: ArrowLeft,
  // Small buttons and labeled parts inside tools
  about: Info, steps: ListOrdered, learn: Lightbulb, add: Plus, remove: Trash2, clear: Eraser, change: Pencil, search: Search,
  next: ArrowRight, retry: RotateCcw, up: ArrowUp, down: ArrowDown, open: ChevronDown, shut: ChevronUp, chosen: BadgeCheck, link: ExternalLink,
  photo: Camera, note: StickyNote, zoomIn: ZoomIn, zoomOut: ZoomOut, wholeBed: Maximize, harvest: Carrot,
  mix: FlaskConical, watering: ShowerHead, test: TestTube, shop: Store, goods: Package, cover: Wheat,
  outside: Footprints, findPlace: LocateFixed, story: Globe, grownup: Users, done: Check, music: Music, start: Play,
} satisfies Record<string, LucideIcon>;

export type PictureName = keyof typeof GARDEN_PICTURES;

export const hasPicture = (name: string): name is PictureName => name in GARDEN_PICTURES;

/** A still picture that always sits beside its words. */
export function Picture({ name, className = 'h-5 w-5' }: { name: PictureName; className?: string }) {
  const Icon = GARDEN_PICTURES[name];
  return <Icon className={`shrink-0 ${className}`} aria-hidden="true" />;
}
