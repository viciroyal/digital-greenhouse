import { plainGrowthHabit } from './gardenPlainWords';
/**
 * GrowthHabitBadge — displays the growth_habit from the DB as a compact pill.
 * Shared by CropOracle chord cards, search results, star picker, and CropLibrary.
 */

const HABIT_META: Record<string, { emoji: string; label: string; color: string }> = {
  tree:          { emoji: '🌳', label: 'Tree',          color: 'hsl(var(--muted-foreground))' },
  shrub:         { emoji: '🫐', label: 'Shrub',         color: 'hsl(var(--muted-foreground))' },
  bush:          { emoji: '🌿', label: 'Bush',          color: 'hsl(var(--muted-foreground))' },
  vine:          { emoji: '🧗', label: 'Vine',          color: 'hsl(var(--muted-foreground))' },
  herb:          { emoji: '🌱', label: 'Herb',          color: 'hsl(var(--muted-foreground))' },
  grass:         { emoji: '🌾', label: 'Grass',         color: 'hsl(var(--muted-foreground))'  },
  'ground cover':{ emoji: '🍀', label: 'Ground Cover',  color: 'hsl(var(--muted-foreground))' },
  underground:   { emoji: '⬇️', label: 'Underground',   color: 'hsl(var(--muted-foreground))'  },
  bulb:          { emoji: '🧄', label: 'Bulb',          color: 'hsl(var(--muted-foreground))'  },
  root:          { emoji: '🥕', label: 'Root',          color: 'hsl(var(--muted-foreground))'  },
  tuber:         { emoji: '🥔', label: 'Tuber',         color: 'hsl(var(--muted-foreground))'  },
  rhizome:       { emoji: '🫚', label: 'Rhizome',       color: 'hsl(var(--muted-foreground))'  },
  aquatic:       { emoji: '💧', label: 'Aquatic',       color: 'hsl(var(--muted-foreground))' },
  succulent:     { emoji: '🪴', label: 'Succulent',     color: 'hsl(var(--muted-foreground))' },
  fungus:        { emoji: '🍄', label: 'Fungus',        color: 'hsl(var(--muted-foreground))' },
  epiphyte:      { emoji: '🌺', label: 'Epiphyte',      color: 'hsl(var(--muted-foreground))' },
};

const FALLBACK = { emoji: '🌿', label: '', color: 'hsl(var(--muted-foreground))' };

interface GrowthHabitBadgeProps {
  habit: string | null | undefined;
  /** 'sm' = 7px font (chord cards), 'md' = 8px (search results) */
  size?: 'sm' | 'md';
  plainWords?: boolean;
}

const GrowthHabitBadge = ({ habit, size = 'sm', plainWords = false }: GrowthHabitBadgeProps) => {
  if (!habit) return null;
  const key = habit.toLowerCase().trim();
  const meta = HABIT_META[key] || { ...FALLBACK, label: habit };
  const fontSize = plainWords ? 'text-sm' : size === 'sm' ? 'text-sm' : 'text-sm';

  return (
    <span
      className={`${fontSize} font-body px-1.5 py-0.5 rounded inline-flex items-center gap-1`}
      style={{
        background: `${meta.color}15`,
        color: meta.color,
        border: `1px solid ${meta.color}25`,
      }}
    >
      {meta.emoji} {plainWords ? plainGrowthHabit(key) : meta.label}
    </span>
  );
};

export default GrowthHabitBadge;
