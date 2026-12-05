import { useState, useCallback, useRef, useEffect } from 'react';

const tablePreferences = new Map<string, string>();

export interface ColumnDef<T> {
  id: string;
  label: string;
  field?: string | null;
  defaultWidth: number;
  minWidth?: number;
  render: (item: T) => React.ReactNode;
}

export function useResizableAndReorderableColumns<T>(
  storageKey: string,
  initialColumnsRaw: ColumnDef<T>[]
) {
  const initialColumns = (initialColumnsRaw || []).filter((c): c is ColumnDef<T> => Boolean(c && c.id && c.render));

  // Load saved order & widths from memoria de la demo if available
  const [columns, setColumns] = useState<ColumnDef<T>[]>(() => {
    try {
      const saved = tablePreferences.get(`table_cols_${storageKey}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const ordered: ColumnDef<T>[] = [];
          for (const item of parsed) {
            if (!item || !item.id) continue;
            const found = initialColumns.find((c) => c && c.id === item.id);
            if (found) {
              ordered.push({ ...found, defaultWidth: Number(item.width) || found.defaultWidth });
            }
          }
          // Add any missing new columns
          for (const c of initialColumns) {
            if (c && !ordered.some((o) => o && o.id === c.id)) {
              ordered.push(c);
            }
          }
          if (ordered.length > 0) {
            return ordered;
          }
        }
      }
    } catch {
      // ignore
    }
    return initialColumns;
  });

  const [widths, setWidths] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    (columns || []).forEach((c) => {
      if (c && c.id) {
        initial[c.id] = c.defaultWidth || 120;
      }
    });
    return initial;
  });

  const initialColsRef = useRef(initialColumns);
  initialColsRef.current = initialColumns;

  // Add any newly introduced columns without infinite re-render loops
  const colIdsKey = (initialColumns || []).map((c) => c.id).join(',');
  useEffect(() => {
    setColumns((prevCols) => {
      const valid = prevCols.filter((col) => initialColsRef.current.some((c) => c.id === col.id));
      let changed = valid.length !== prevCols.length;
      const result = [...valid];
      for (const fresh of initialColsRef.current) {
        if (!result.some((r) => r.id === fresh.id)) {
          result.push(fresh);
          changed = true;
        }
      }
      return changed ? result : prevCols;
    });
  }, [colIdsKey]);

  const [draggedColId, setDraggedColId] = useState<string | null>(null);
  const draggedColRef = useRef<string | null>(null);
  const [dragOverColId, setDragOverColId] = useState<string | null>(null);

  // Save changes to memoria de la demo
  const saveState = useCallback((currentCols: ColumnDef<T>[], currentWidths: Record<string, number>) => {
    try {
      const stateToSave = (currentCols || []).filter(Boolean).map((c) => ({
        id: c.id,
        width: currentWidths[c.id] || c.defaultWidth,
      }));
      tablePreferences.set(`table_cols_${storageKey}`, JSON.stringify(stateToSave));
    } catch {
      // ignore
    }
  }, [storageKey]);

  // Handle column resize via mouse drag
  const startResizing = useCallback(
    (colId: string, e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();

      const startX = e.clientX;
      const startWidth = widths[colId] || 120;
      const minWidth = columns.find((c) => c && c.id === colId)?.minWidth || 60;

      const onMouseMove = (moveEvent: MouseEvent) => {
        const delta = moveEvent.clientX - startX;
        const newWidth = Math.max(minWidth, startWidth + delta);
        setWidths((prev) => ({ ...prev, [colId]: newWidth }));
      };

      const onMouseUp = () => {
        document.removeEventListener('mousemove', onMouseMove);
        document.removeEventListener('mouseup', onMouseUp);
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
        setWidths((finalWidths) => {
          saveState(columns, finalWidths);
          return finalWidths;
        });
      };

      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
      document.addEventListener('mousemove', onMouseMove);
      document.addEventListener('mouseup', onMouseUp);
    },
    [widths, columns, saveState]
  );

  // Drag and drop column reordering
  const handleDragStart = (colId: string) => {
    draggedColRef.current = colId;
    setDraggedColId(colId);
  };

  const handleDragOver = (e: React.DragEvent, colId: string) => {
    e.preventDefault();
    if (colId !== dragOverColId) {
      setDragOverColId(colId);
    }
  };

  const handleDrop = (targetColId: string) => {
    const dragId = draggedColRef.current;
    if (!dragId || dragId === targetColId) {
      draggedColRef.current = null;
      setDraggedColId(null);
      setDragOverColId(null);
      return;
    }

    const next = [...columns];
    const sourceIndex = next.findIndex((c) => c && c.id === dragId);
    const targetIndex = next.findIndex((c) => c && c.id === targetColId);

    if (sourceIndex >= 0 && targetIndex >= 0) {
      const [moved] = next.splice(sourceIndex, 1);
      next.splice(targetIndex, 0, moved);
      setColumns(next);
      saveState(next, widths);
    }

    draggedColRef.current = null;
    setDraggedColId(null);
    setDragOverColId(null);
  };

  const resolvedColumns = columns.filter(Boolean).map((col) => {
    const latest = initialColsRef.current.find((c) => c.id === col.id);
    return latest ? { ...latest, defaultWidth: widths[col.id] || col.defaultWidth } : col;
  });

  return {
    columns: resolvedColumns,
    widths,
    draggedColId,
    dragOverColId,
    startResizing,
    handleDragStart,
    handleDragOver,
    handleDrop,
  };
}
