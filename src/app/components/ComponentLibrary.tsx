import { useMemo } from 'react';
import {
  ChevronDown,
  ChevronRight,
  ChevronsLeft,
  Layers,
  Search
} from 'lucide-react';
import { useNexusTheme } from '../../nexus/theme/hooks';
import { NexusPanel } from '../../nexus/layout/NexusPanel';
import type {
  ShowcaseCategory,
  ShowcaseCategoryId
} from '../showcaseData';

export interface ComponentLibraryProps {
  categories: readonly ShowcaseCategory[];
  activeCategoryId: ShowcaseCategoryId;
  activeControlId: string | null;
  onSelectCategory: (id: ShowcaseCategoryId) => void;
  onSelectControl: (categoryId: ShowcaseCategoryId, controlId: string) => void;
  query: string;
  onQueryChange: (query: string) => void;
  onCollapse: () => void;
}

export function ComponentLibrary({
  categories,
  activeCategoryId,
  activeControlId,
  onSelectCategory,
  onSelectControl,
  query,
  onQueryChange,
  onCollapse
}: ComponentLibraryProps) {
  const { tokens } = useNexusTheme();

  const visibleCategories = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return categories
      .map((category) => {
        const categoryMatch =
          normalized.length === 0 ||
          category.label.toLowerCase().includes(normalized) ||
          category.description.toLowerCase().includes(normalized);
        const controls = categoryMatch
          ? category.controls
          : category.controls.filter(
              (control) =>
                control.label.toLowerCase().includes(normalized) ||
                control.description.toLowerCase().includes(normalized) ||
                control.kind.toLowerCase().includes(normalized)
            );
        return { category, controls, matches: categoryMatch || controls.length > 0 };
      })
      .filter((entry) => entry.matches);
  }, [categories, query]);

  const totalControls = categories.reduce(
    (sum, category) => sum + category.controls.length,
    0
  );
  const hasQuery = query.trim().length > 0;

  return (
    <NexusPanel
      title="COMPONENT LIBRARY"
      icon={Layers}
      noPadding
      tools={
        <button
          onClick={onCollapse}
          title="Collapse component library"
          className="p-1 rounded opacity-70 hover:opacity-100"
          style={{ color: tokens.textSecondary }}
        >
          <ChevronsLeft size={12} strokeWidth={1.5} />
        </button>
      }
    >
      <div className="flex flex-col flex-1 min-h-0">
        <div className="shrink-0 px-2.5 pt-2.5">
          <div
            className="flex items-center gap-1.5 px-2 py-1 rounded-md border"
            style={{
              backgroundColor: tokens.inputBg,
              borderColor: tokens.border
            }}
          >
            <Search
              size={11}
              strokeWidth={1.5}
              style={{ color: tokens.textMuted }}
            />
            <input
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder="Filter controls…"
              aria-label="Filter component library"
              className="min-w-0 flex-1 bg-transparent outline-none text-[10.5px]"
              style={{ color: tokens.textPrimary }}
            />
          </div>
        </div>

        <div className="flex-1 min-h-0 overflow-auto nexus-scroll px-2 py-2 flex flex-col gap-1">
          {visibleCategories.map(({ category, controls }) => {
            const categoryActive = category.id === activeCategoryId;
            const expanded = categoryActive || hasQuery;
            const Icon = category.icon;
            return (
              <div key={category.id} className="flex flex-col">
                <button
                  onClick={() => onSelectCategory(category.id)}
                  aria-expanded={expanded}
                  className="flex items-center gap-1.5 px-2 py-1.5 rounded-md text-left transition-colors"
                  style={{
                    backgroundColor: categoryActive
                      ? tokens.accentSoft
                      : 'transparent',
                    color: categoryActive ? tokens.accent : tokens.textPrimary
                  }}
                >
                  {expanded ? (
                    <ChevronDown
                      size={11}
                      strokeWidth={1.5}
                      style={{ color: tokens.textMuted }}
                    />
                  ) : (
                    <ChevronRight
                      size={11}
                      strokeWidth={1.5}
                      style={{ color: tokens.textMuted }}
                    />
                  )}
                  <Icon
                    size={12}
                    strokeWidth={1.5}
                    style={{
                      color: categoryActive ? tokens.accent : tokens.textSecondary
                    }}
                  />
                  <span className="min-w-0 flex-1 truncate text-[11px] font-medium">
                    {category.label}
                  </span>
                  <span
                    className="px-1.5 py-px rounded-full text-[9px] font-mono tabular-nums"
                    style={{
                      backgroundColor: categoryActive
                        ? tokens.accentBorder
                        : tokens.surfaceSubtle,
                      color: categoryActive ? tokens.textPrimary : tokens.textSecondary
                    }}
                  >
                    {category.controls.length}
                  </span>
                </button>

                {expanded && (
                  <div className="flex flex-col gap-0.5 pl-5 pt-0.5 pb-1">
                    {controls.map((control) => {
                      const controlActive = control.id === activeControlId;
                      return (
                        <button
                          key={control.id}
                          onClick={() =>
                            onSelectControl(category.id, control.id)
                          }
                          className="flex items-center gap-1.5 px-1.5 py-1 rounded text-left transition-colors"
                          style={{
                            backgroundColor: controlActive
                              ? tokens.accentSoft
                              : 'transparent',
                            color: controlActive
                              ? tokens.accent
                              : tokens.textSecondary
                          }}
                        >
                          <span
                            className="w-1 h-1 rounded-full shrink-0"
                            style={{
                              backgroundColor: controlActive
                                ? tokens.accent
                                : tokens.textMuted,
                              boxShadow: controlActive
                                ? `0 0 4px ${tokens.accentGlow}`
                                : 'none'
                            }}
                          />
                          <span className="min-w-0 flex-1 truncate text-[10.5px]">
                            {control.label}
                          </span>
                          <span
                            className="text-[8.5px] font-mono uppercase tracking-wide"
                            style={{ color: tokens.textMuted }}
                          >
                            {control.kind}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}

          {visibleCategories.length === 0 && (
            <p
              className="px-2 py-6 text-center text-[10.5px]"
              style={{ color: tokens.textMuted }}
            >
              No controls match “{query.trim()}”.
            </p>
          )}
        </div>

        <div
          className="shrink-0 px-2.5 py-1.5 border-t flex items-center justify-between text-[9.5px] font-mono"
          style={{
            borderColor: tokens.borderSubtle,
            backgroundColor: tokens.panelHeaderBg,
            color: tokens.textMuted
          }}
        >
          <span>{categories.length} categories</span>
          <span>{totalControls} controls</span>
        </div>
      </div>
    </NexusPanel>
  );
}
