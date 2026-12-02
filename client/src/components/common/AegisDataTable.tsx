import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, Search } from 'lucide-react';
import { useScrollReveal } from '../../hooks/useScrollReveal';

export interface AegisTableColumn<T> {
  key: string;
  header: string;
  align?: 'left' | 'right' | 'center';
  sortable?: boolean;
  sortValue?: (row: T) => string | number;
  render: (row: T) => React.ReactNode;
  className?: string;
  headerClassName?: string;
}

interface AegisDataTableProps<T> {
  title?: string;
  subtitle?: string;
  badge?: React.ReactNode;
  toolbar?: React.ReactNode;
  columns: AegisTableColumn<T>[];
  data: T[];
  getRowKey: (row: T) => string;
  onRowClick?: (row: T) => void;
  searchableText?: (row: T) => string;
  searchPlaceholder?: string;
  initialSortKey?: string;
  initialSortDir?: 'asc' | 'desc';
  emptyMessage?: string;
  minWidthClass?: string;
  maxHeightClass?: string;
  className?: string;
}

/**
 * Modern AEGIS Operations Table:
 * - Dark surface (#0D1412), crisp border, rounded container, sticky header
 * - Bold uppercase headers, comfortable row height, consistent column alignment
 * - Built-in column sorting & optional quick search filter
 * - Progressive viewport reveal: container -> header -> staggered rows (capped for perf)
 * - Responsive horizontal scrolling across mobile & tablet without hiding columns
 */
export function AegisDataTable<T>({
  title,
  subtitle,
  badge,
  toolbar,
  columns,
  data,
  getRowKey,
  onRowClick,
  searchableText,
  searchPlaceholder = 'Filter table records...',
  initialSortKey,
  initialSortDir = 'desc',
  emptyMessage = 'No operational records match current filters.',
  minWidthClass = 'min-w-[720px]',
  maxHeightClass = 'max-h-[520px]',
  className = '',
}: AegisDataTableProps<T>) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortKey, setSortKey] = useState<string | null>(initialSortKey ?? null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>(initialSortDir);

  const { ref, isVisible, prefersReducedMotion } = useScrollReveal<HTMLDivElement>({
    threshold: 0.02,
    rootMargin: '0px 0px -12px 0px',
  });

  const handleSort = (col: AegisTableColumn<T>) => {
    if (!col.sortable && !col.sortValue) return;
    if (sortKey === col.key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(col.key);
      setSortDir('desc');
    }
  };

  const processedRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered =
      q && searchableText
        ? data.filter((row) => searchableText(row).toLowerCase().includes(q))
        : data;

    if (!sortKey) return filtered;
    const activeCol = columns.find((c) => c.key === sortKey);
    if (!activeCol?.sortValue) return filtered;

    const getVal = activeCol.sortValue;
    return [...filtered].sort((a, b) => {
      const av = getVal(a);
      const bv = getVal(b);
      if (typeof av === 'number' && typeof bv === 'number') {
        return sortDir === 'asc' ? av - bv : bv - av;
      }
      return sortDir === 'asc'
        ? String(av).localeCompare(String(bv))
        : String(bv).localeCompare(String(av));
    });
  }, [data, searchQuery, searchableText, sortKey, sortDir, columns]);

  return (
    <div
      ref={ref}
      style={
        prefersReducedMotion
          ? undefined
          : {
              transitionProperty: 'opacity, transform',
              transitionDuration: '580ms',
              transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
              transform: isVisible ? 'translate3d(0, 0, 0)' : 'translate3d(0, 22px, 0)',
              opacity: isVisible ? 1 : 0,
            }
      }
      className={`aegis-card overflow-hidden ${className}`}
    >
      {(title || subtitle || badge || toolbar || searchableText) && (
        <div className="px-4 sm:px-6 py-4 border-b border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-[#0D1412]/90">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              {title && <h3 className="card-heading text-[#F4F7F5]">{title}</h3>}
              {badge}
              <span className="px-2 py-0.5 rounded-full bg-[#121C18] border border-white/10 font-mono text-[10px] font-semibold text-white/75 tabular-nums">
                {processedRows.length} {processedRows.length === 1 ? 'RECORD' : 'RECORDS'}
              </span>
            </div>
            {subtitle && <p className="secondary-copy mt-0.5">{subtitle}</p>}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {searchableText && (
              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-white/45 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={searchPlaceholder}
                  aria-label={searchPlaceholder}
                  className="aegis-input w-full pl-9 pr-3 py-1.5"
                />
              </div>
            )}
            {toolbar}
          </div>
        </div>
      )}

      <div className={`overflow-x-auto overflow-y-auto ${maxHeightClass}`}>
        <table className={`w-full text-left border-collapse ${minWidthClass}`}>
          <thead
            style={
              prefersReducedMotion
                ? undefined
                : {
                    transitionProperty: 'opacity',
                    transitionDuration: '420ms',
                    transitionDelay: isVisible ? '60ms' : '0ms',
                    transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
                    opacity: isVisible ? 1 : 0,
                  }
            }
            className="sticky top-0 z-10 bg-[#10251D]/95 backdrop-blur-md border-b border-[#5ED29C]/20 shadow-[0_6px_18px_-10px_rgba(0,0,0,0.8)]"
          >
            <tr>
              {columns.map((col) => {
                const isSortable = Boolean(col.sortable || col.sortValue);
                const isSorted = sortKey === col.key;
                const alignClass =
                  col.align === 'right'
                    ? 'text-right'
                    : col.align === 'center'
                    ? 'text-center'
                    : 'text-left';

                return (
                  <th
                    key={col.key}
                    scope="col"
                    className={`py-3.5 px-4 sm:px-5 font-jakarta text-[11px] font-bold uppercase tracking-[0.14em] text-[#F5F8F6]/85 select-none whitespace-nowrap ${alignClass} ${
                      col.headerClassName || ''
                    }`}
                  >
                    {isSortable ? (
                      <button
                        type="button"
                        onClick={() => handleSort(col)}
                        className={`inline-flex items-center gap-1.5 hover:text-[#53D9D0] transition-colors cursor-pointer ${
                          isSorted ? 'text-[#5ED29C]' : 'text-[#F5F8F6]/85'
                        }`}
                      >
                        <span>{col.header}</span>
                        {isSorted ? (
                          sortDir === 'asc' ? (
                            <ArrowUp className="w-3.5 h-3.5" />
                          ) : (
                            <ArrowDown className="w-3.5 h-3.5" />
                          )
                        ) : (
                          <ArrowUpDown className="w-3 h-3 opacity-50" />
                        )}
                      </button>
                    ) : (
                      col.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody className="divide-y divide-white/[0.07]">
            {processedRows.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="py-12 px-5 text-center text-sm text-white/55 font-mono"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              processedRows.map((row, idx) => {
                const key = getRowKey(row);
                const rowDelay = Math.min(80 + idx * 38, 340);

                return (
                  <tr
                    key={key}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                    style={
                      prefersReducedMotion
                        ? undefined
                        : {
                            transitionProperty: 'opacity, transform, background-color',
                            transitionDuration: '460ms, 460ms, 180ms',
                            transitionDelay: isVisible ? `${rowDelay}ms, ${rowDelay}ms, 0ms` : '0ms',
                            transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
                            transform: isVisible
                              ? 'translate3d(0, 0, 0)'
                              : 'translate3d(0, 12px, 0)',
                            opacity: isVisible ? 1 : 0,
                          }
                    }
                    className={`group hover:bg-[#10251D]/55 transition-colors ${
                      onRowClick ? 'cursor-pointer' : ''
                    }`}
                  >
                    {columns.map((col) => {
                      const alignClass =
                        col.align === 'right'
                          ? 'text-right'
                          : col.align === 'center'
                          ? 'text-center'
                          : 'text-left';

                      return (
                        <td
                          key={col.key}
                          className={`py-4 px-4 sm:px-5 align-middle text-[13px] ${alignClass} ${
                            col.className || ''
                          }`}
                        >
                          {col.render(row)}
                        </td>
                      );
                    })}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
