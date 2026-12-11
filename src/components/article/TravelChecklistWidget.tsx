/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  Copy,
  ListChecks,
  Printer,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import { Language } from '../../types';
import {
  CHECKLIST_FILTER_OPTIONS,
  ChecklistFilterKey,
  TRAVEL_CHECKLIST_CATEGORIES,
  TRAVEL_CHECKLIST_ITEMS,
  TravelChecklistItem,
} from '../../data/travelChecklistItems';

interface TravelChecklistWidgetProps {
  currentLang: Language;
}

const STORAGE_KEY = 'embarque_travel_checklist_v1';

interface StoredChecklistState {
  checkedIds: string[];
  activeFilters: ChecklistFilterKey[];
  collapsedCategories: string[];
}

const WIDGET_UI: Record<
  Language,
  {
    kicker: string;
    heading: string;
    subtitle: string;
    filtersLabel: string;
    clearFilters: string;
    progressLabel: string;
    itemsUnit: string;
    completedSuffix: string;
    expandAll: string;
    collapseAll: string;
    copyBtn: string;
    copiedMsg: string;
    printBtn: string;
    resetBtn: string;
    resetDoneMsg: string;
    saveNotice: string;
    activeProfileAll: string;
    activeProfileFiltered: string;
  }
> = {
  pt: {
    kicker: 'Ferramenta prática de preparação',
    heading: 'Checklist interativo de viagem',
    subtitle:
      'Marque o que já está pronto e combine filtros para adaptar a lista ao seu tipo de viagem. Seu progresso fica salvo automaticamente neste navegador.',
    filtersLabel: 'Filtrar por perfil da viagem',
    clearFilters: 'Limpar filtros',
    progressLabel: 'Progresso da preparação',
    itemsUnit: 'itens',
    completedSuffix: 'concluídos',
    expandAll: 'Expandir categorias',
    collapseAll: 'Recolher categorias',
    copyBtn: 'Copiar lista',
    copiedMsg: 'Checklist copiado para a área de transferência.',
    printBtn: 'Imprimir / Salvar PDF',
    resetBtn: 'Zerar marcações',
    resetDoneMsg: 'Marcações limpas. Você pode recomeçar quando quiser.',
    saveNotice: 'Progresso salvo localmente no seu dispositivo — sem necessidade de cadastro.',
    activeProfileAll: 'Exibindo lista geral (sem filtro de viagem com crianças ativado).',
    activeProfileFiltered: 'Lista filtrada dinamicamente: itens fora do perfil não entram na contagem pendente.',
  },
  es: {
    kicker: 'Herramienta práctica de preparación',
    heading: 'Checklist interactivo de viaje',
    subtitle:
      'Marca lo que ya tienes listo y combina filtros según tu tipo de viaje. Tu avance se guarda automáticamente en este navegador.',
    filtersLabel: 'Filtrar por perfil de viaje',
    clearFilters: 'Limpiar filtros',
    progressLabel: 'Avance de preparación',
    itemsUnit: 'ítems',
    completedSuffix: 'completados',
    expandAll: 'Expandir categorías',
    collapseAll: 'Contraer categorías',
    copyBtn: 'Copiar lista',
    copiedMsg: 'Lista copiada al portapapeles.',
    printBtn: 'Imprimir / Guardar PDF',
    resetBtn: 'Reiniciar marcas',
    resetDoneMsg: 'Marcas reiniciadas.',
    saveNotice: 'Progreso guardado localmente en tu dispositivo, sin registro ni envío de datos.',
    activeProfileAll: 'Mostrando lista general (sin filtro de viaje con niños activado).',
    activeProfileFiltered: 'Lista adaptada: los ítems excluidos por los filtros no cuentan como pendientes.',
  },
  en: {
    kicker: 'Interactive trip planner',
    heading: 'Interactive travel checklist',
    subtitle:
      'Check off completed tasks and combine filters to tailor the list to your trip. Your progress stays saved automatically in this browser.',
    filtersLabel: 'Filter by trip profile',
    clearFilters: 'Clear filters',
    progressLabel: 'Preparation progress',
    itemsUnit: 'items',
    completedSuffix: 'completed',
    expandAll: 'Expand all',
    collapseAll: 'Collapse all',
    copyBtn: 'Copy list',
    copiedMsg: 'Checklist copied to your clipboard.',
    printBtn: 'Print / Save PDF',
    resetBtn: 'Reset checks',
    resetDoneMsg: 'Checklist marks cleared.',
    saveNotice: 'Progress is stored locally on your device — no account or login required.',
    activeProfileAll: 'Showing general checklist (enable "With kids" to include family items).',
    activeProfileFiltered: 'Filtered dynamically: non-applicable items are excluded from pending counts.',
  },
};

const VALID_FILTERS = new Set<ChecklistFilterKey>([
  'nacional',
  'internacional',
  'aviao',
  'carro',
  'praia',
  'frio',
  'criancas',
]);

function matchesActiveFilters(item: TravelChecklistItem, active: ChecklistFilterKey[]): boolean {
  const hasNacional = active.includes('nacional');
  const hasInternacional = active.includes('internacional');
  const hasAviao = active.includes('aviao');
  const hasCarro = active.includes('carro');
  const hasPraia = active.includes('praia');
  const hasFrio = active.includes('frio');
  const hasCriancas = active.includes('criancas');

  if (item.requiresKids && !hasCriancas) {
    return false;
  }

  if (item.scopes && (hasNacional || hasInternacional)) {
    const scopeOk =
      (hasNacional && item.scopes.includes('nacional')) ||
      (hasInternacional && item.scopes.includes('internacional'));
    if (!scopeOk) return false;
  }

  if (item.transports && (hasAviao || hasCarro)) {
    const transportOk =
      (hasAviao && item.transports.includes('aviao')) ||
      (hasCarro && item.transports.includes('carro'));
    if (!transportOk) return false;
  }

  if (item.climates && (hasPraia || hasFrio)) {
    const climateOk =
      (hasPraia && item.climates.includes('praia')) ||
      (hasFrio && item.climates.includes('frio'));
    if (!climateOk) return false;
  }

  return true;
}

export const TravelChecklistWidget: React.FC<TravelChecklistWidgetProps> = ({ currentLang }) => {
  const ui = WIDGET_UI[currentLang];

  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [activeFilters, setActiveFilters] = useState<ChecklistFilterKey[]>([]);
  const [collapsedCategories, setCollapsedCategories] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string>('');

  // Load persisted checklist state client-side after mount (SSR/hydration safe)
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<StoredChecklistState>;
        if (Array.isArray(parsed.checkedIds)) {
          setCheckedIds(parsed.checkedIds.filter((id): id is string => typeof id === 'string'));
        }
        if (Array.isArray(parsed.activeFilters)) {
          setActiveFilters(
            parsed.activeFilters.filter(
              (f): f is ChecklistFilterKey =>
                typeof f === 'string' && VALID_FILTERS.has(f as ChecklistFilterKey)
            )
          );
        }
        if (Array.isArray(parsed.collapsedCategories)) {
          setCollapsedCategories(
            parsed.collapsedCategories.filter((c): c is string => typeof c === 'string')
          );
        }
      }
    } catch {
      // Ignore storage access restrictions
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist changes locally without touching server or personal data
  useEffect(() => {
    if (!hydrated) return;
    try {
      const payload: StoredChecklistState = {
        checkedIds,
        activeFilters,
        collapsedCategories,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota or private browsing errors
    }
  }, [checkedIds, activeFilters, collapsedCategories, hydrated]);

  // Auto-clear transient live feedback message
  useEffect(() => {
    if (!statusMessage) return;
    const timer = window.setTimeout(() => setStatusMessage(''), 3500);
    return () => window.clearTimeout(timer);
  }, [statusMessage]);

  const visibleItems = useMemo(
    () => TRAVEL_CHECKLIST_ITEMS.filter((item) => matchesActiveFilters(item, activeFilters)),
    [activeFilters]
  );

  const visibleCategories = useMemo(() => {
    return TRAVEL_CHECKLIST_CATEGORIES.map((category) => ({
      category,
      items: visibleItems.filter((item) => item.categoryId === category.id),
    })).filter((group) => group.items.length > 0);
  }, [visibleItems]);

  const checkedSet = useMemo(() => new Set(checkedIds), [checkedIds]);

  const completedVisibleCount = useMemo(
    () => visibleItems.reduce((acc, item) => (checkedSet.has(item.id) ? acc + 1 : acc), 0),
    [visibleItems, checkedSet]
  );

  const totalVisibleCount = visibleItems.length;
  const completionPct =
    totalVisibleCount > 0 ? Math.round((completedVisibleCount / totalVisibleCount) * 100) : 0;

  const toggleFilter = (key: ChecklistFilterKey) => {
    setActiveFilters((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

  const toggleItem = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleCategory = (catId: string) => {
    setCollapsedCategories((prev) =>
      prev.includes(catId) ? prev.filter((c) => c !== catId) : [...prev, catId]
    );
  };

  const handleExpandAll = () => setCollapsedCategories([]);
  const handleCollapseAll = () =>
    setCollapsedCategories(visibleCategories.map((group) => group.category.id));

  const handleReset = () => {
    setCheckedIds([]);
    setStatusMessage(ui.resetDoneMsg);
  };

  const handleCopyList = async () => {
    const lines: string[] = [
      `${ui.heading} (${completedVisibleCount}/${totalVisibleCount} · ${completionPct}%)`,
      '',
    ];

    visibleCategories.forEach(({ category, items }) => {
      lines.push(`## ${category.title[currentLang] || category.title.pt}`);
      items.forEach((item) => {
        const mark = checkedSet.has(item.id) ? '[x]' : '[ ]';
        lines.push(`${mark} ${item.label[currentLang] || item.label.pt}`);
      });
      lines.push('');
    });

    const plainText = lines.join('\n').trim();
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(plainText);
        setStatusMessage(ui.copiedMsg);
        return;
      }
    } catch {
      // Fallback below
    }

    try {
      const textarea = document.createElement('textarea');
      textarea.value = plainText;
      textarea.setAttribute('readonly', 'true');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setStatusMessage(ui.copiedMsg);
    } catch {
      // Ignore if clipboard blocked
    }
  };

  const handlePrint = () => {
    setCollapsedCategories([]);
    window.setTimeout(() => {
      window.print();
    }, 60);
  };

  const allCollapsed =
    visibleCategories.length > 0 &&
    visibleCategories.every((group) => collapsedCategories.includes(group.category.id));

  return (
    <section
      id="checklist-interativo"
      aria-labelledby="travel-checklist-heading"
      className="my-10 rounded-xl bg-white border border-[#1C2230]/15 shadow-xs overflow-hidden scroll-mt-24"
    >
      {/* Header & Progress Overview */}
      <div className="p-5 sm:p-7 bg-[#FAF8F3] border-b border-[#1C2230]/10 space-y-5">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-[#B8923B] font-semibold">
            <ListChecks className="w-4 h-4 shrink-0" />
            <span>{ui.kicker}</span>
          </div>
          <h2
            id="travel-checklist-heading"
            className="font-editorial text-2xl sm:text-3xl text-[#16283F] leading-snug"
          >
            {ui.heading}
          </h2>
          <p className="text-xs sm:text-sm text-[#1C2230]/75 leading-relaxed">{ui.subtitle}</p>
        </div>

        {/* Combinable Trip Filters */}
        <div className="space-y-2.5 no-print">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wider font-semibold text-[#16283F]/80">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#B8923B]" />
              <span>{ui.filtersLabel}</span>
            </span>
            {activeFilters.length > 0 && (
              <button
                type="button"
                onClick={() => setActiveFilters([])}
                className="text-xs font-semibold text-[#B8923B] hover:text-[#16283F] underline underline-offset-4 transition-colors cursor-pointer"
              >
                {ui.clearFilters}
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label={ui.filtersLabel}>
            {CHECKLIST_FILTER_OPTIONS.map((option) => {
              const isSelected = activeFilters.includes(option.key);
              return (
                <button
                  key={option.key}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => toggleFilter(option.key)}
                  className={`min-h-[38px] px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors inline-flex items-center gap-1.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16283F] ${
                    isSelected
                      ? 'bg-[#16283F] text-white border-[#16283F]'
                      : 'bg-white text-[#16283F] border-[#1C2230]/20 hover:border-[#B8923B]'
                  }`}
                >
                  {isSelected && <Check className="w-3.5 h-3.5 text-[#B8923B] shrink-0" />}
                  <span>{option.label[currentLang] || option.label.pt}</span>
                </button>
              );
            })}
          </div>

          <p className="text-[11px] text-[#1C2230]/65 leading-relaxed">
            {activeFilters.length > 0 ? ui.activeProfileFiltered : ui.activeProfileAll}
          </p>
        </div>

        {/* Progress Bar & Numeric Readout */}
        <div className="p-4 rounded-lg bg-white border border-[#1C2230]/10 space-y-2.5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#16283F]">
              {ui.progressLabel}
            </span>
            <div className="text-xs sm:text-sm font-semibold text-[#16283F] tabular-nums">
              <span>
                {completedVisibleCount}/{totalVisibleCount} {ui.itemsUnit} {ui.completedSuffix}
              </span>
              <span className="mx-2 text-[#1C2230]/30">·</span>
              <span className="text-[#B8923B]">{completionPct}%</span>
            </div>
          </div>

          <div
            role="progressbar"
            aria-label={ui.progressLabel}
            aria-valuenow={completionPct}
            aria-valuemin={0}
            aria-valuemax={100}
            className="w-full h-2.5 rounded-sm bg-[#F4EFEA] overflow-hidden border border-[#1C2230]/10"
          >
            <div
              className="h-full bg-[#16283F] transition-all duration-300"
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </div>

        {/* Action Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 no-print">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyList}
              className="min-h-[38px] px-3 py-1.5 rounded-md bg-white border border-[#1C2230]/20 hover:border-[#B8923B] text-xs font-semibold text-[#16283F] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5 text-[#B8923B]" />
              <span>{ui.copyBtn}</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="min-h-[38px] px-3 py-1.5 rounded-md bg-white border border-[#1C2230]/20 hover:border-[#B8923B] text-xs font-semibold text-[#16283F] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-[#B8923B]" />
              <span>{ui.printBtn}</span>
            </button>

            <button
              type="button"
              onClick={allCollapsed ? handleExpandAll : handleCollapseAll}
              className="min-h-[38px] px-3 py-1.5 rounded-md bg-white border border-[#1C2230]/20 hover:border-[#B8923B] text-xs font-medium text-[#1C2230]/80 hover:text-[#16283F] transition-colors cursor-pointer"
            >
              {allCollapsed ? ui.expandAll : ui.collapseAll}
            </button>
          </div>

          <button
            type="button"
            onClick={handleReset}
            disabled={checkedIds.length === 0}
            className="min-h-[38px] px-3 py-1.5 rounded-md border border-[#1C2230]/15 text-xs font-semibold text-[#1C2230]/75 hover:text-[#16283F] hover:border-[#1C2230]/35 disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{ui.resetBtn}</span>
          </button>
        </div>

        {statusMessage && (
          <div
            role="status"
            aria-live="polite"
            className="px-3.5 py-2 rounded-md bg-[#16283F] text-white text-xs font-medium"
          >
            {statusMessage}
          </div>
        )}
      </div>

      {/* Expandable Categories */}
      <div className="divide-y divide-[#1C2230]/10">
        {visibleCategories.map(({ category, items }, catIdx) => {
          const isCollapsed = collapsedCategories.includes(category.id);
          const categoryDoneCount = items.reduce(
            (acc, item) => (checkedSet.has(item.id) ? acc + 1 : acc),
            0
          );
          const panelId = `checklist-cat-${category.id}`;

          return (
            <div key={category.id} className="print-avoid-break">
              <button
                type="button"
                aria-expanded={!isCollapsed}
                aria-controls={panelId}
                onClick={() => toggleCategory(category.id)}
                className="w-full px-5 sm:px-7 py-4 flex items-center justify-between gap-4 text-left hover:bg-[#FAF8F3]/70 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#16283F]"
              >
                <div className="min-w-0">
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-mono text-[11px] tabular-nums text-[#B8923B] font-semibold shrink-0">
                      {String(catIdx + 1).padStart(2, '0')}
                    </span>
                    <h3 className="font-editorial text-lg sm:text-xl text-[#16283F] leading-snug">
                      {category.title[currentLang] || category.title.pt}
                    </h3>
                  </div>
                  <p className="text-xs text-[#1C2230]/65 mt-0.5 pl-6">
                    {category.description[currentLang] || category.description.pt}
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-xs font-semibold text-[#16283F] tabular-nums">
                    {categoryDoneCount}/{items.length}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#B8923B] transition-transform duration-200 ${
                      !isCollapsed ? 'rotate-180' : ''
                    }`}
                  />
                </div>
              </button>

              {!isCollapsed && (
                <ul id={panelId} className="px-5 sm:px-7 pb-5 pt-1 space-y-2">
                  {items.map((item) => {
                    const isChecked = checkedSet.has(item.id);
                    const inputId = `chk-item-${item.id}`;
                    const itemNote = item.note?.[currentLang] || item.note?.pt;

                    return (
                      <li key={item.id}>
                        <label
                          htmlFor={inputId}
                          className={`min-h-[44px] px-3.5 py-2.5 rounded-lg border flex items-start gap-3 cursor-pointer transition-colors ${
                            isChecked
                              ? 'bg-[#FAF8F3] border-[#B8923B]/40 text-[#1C2230]/65'
                              : 'bg-white border-[#1C2230]/12 hover:border-[#B8923B]/60 text-[#1C2230]/90'
                          }`}
                        >
                          <input
                            id={inputId}
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleItem(item.id)}
                            className="mt-1 w-4 h-4 accent-[#16283F] rounded cursor-pointer shrink-0"
                          />
                          <span className="flex-1 min-w-0 space-y-1">
                            <span
                              className={`block text-sm leading-snug ${
                                isChecked ? 'line-through decoration-[#1C2230]/35' : 'font-medium'
                              }`}
                            >
                              {item.label[currentLang] || item.label.pt}
                            </span>
                            {itemNote && (
                              <span className="block text-xs text-[#1C2230]/60 leading-relaxed">
                                {itemNote}
                              </span>
                            )}
                          </span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </div>

      {/* Footer note */}
      <div className="px-5 sm:px-7 py-3 bg-[#FAF8F3] border-t border-[#1C2230]/10 text-[11px] text-[#1C2230]/65">
        {ui.saveNotice}
      </div>
    </section>
  );
};
