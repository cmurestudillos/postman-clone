import { useState, useRef } from "react";
import type { ChangeEvent, KeyboardEvent } from "react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import type { Collection, SavedRequest } from "../../types/collection";
import type { HistoryEntry } from "../../types/history";
import {
  downloadCollection,
  parseCollectionFile,
} from "../../utils/postmanFormat";
import SortableRequestItem from "./SortableRequestItem";
import MoveRequestModal from "./MoveRequestModal";
import PromptModal from "../UI/PromptModal";
import ConfirmModal from "../UI/ConfirmModal";

// ─── Helpers ─────────────────────────────────────────────────────────────────

const METHOD_COLORS: Record<string, string> = {
  GET: "text-green-700 bg-green-100",
  POST: "text-amber-700 bg-amber-100",
  PUT: "text-blue-700  bg-blue-100",
  PATCH: "text-purple-700 bg-purple-100",
  DELETE: "text-red-700   bg-red-100",
};

const STATUS_COLOR = (status: number | null): string => {
  if (status === null) return "text-gray-500";
  if (status < 300) return "text-green-600";
  if (status < 400) return "text-blue-600";
  if (status < 500) return "text-amber-600";
  return "text-red-600";
};

const relativeTime = (ts: number): string => {
  const diff = Date.now() - ts;
  const m = Math.floor(diff / 60_000);
  if (m < 1) return "ahora";
  if (m < 60) return `hace ${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `hace ${h}h`;
  return `hace ${Math.floor(h / 24)}d`;
};

// ─── Props ───────────────────────────────────────────────────────────────────

interface CollectionSidebarProps {
  collections: Collection[];
  history: HistoryEntry[];
  onLoadRequest: (req: SavedRequest) => void;
  onLoadFromHistory: (entry: HistoryEntry) => void;
  onImportCollection: (col: Collection) => void;
  onNewCollection: (name: string) => void;
  onRenameCollection: (id: string, newName: string) => void;
  onDeleteCollection: (id: string) => void;
  onRenameRequest: (
    collectionId: string,
    requestId: string,
    newName: string,
  ) => void;
  onDeleteRequest: (collectionId: string, requestId: string) => void;
  onDuplicateRequest: (collectionId: string, req: SavedRequest) => void;
  onMoveRequest: (
    sourceColId: string,
    reqId: string,
    targetColId: string,
  ) => void;
  onReorderRequests: (
    collectionId: string,
    activeId: string,
    overId: string,
  ) => void;
  onUpdateDescription: (colId: string, reqId: string, description: string) => void;
  onToggleFavorite: (colId: string, reqId: string) => void;
  onClearHistory: () => void;
}

// ─── Componente ──────────────────────────────────────────────────────────────

export default function CollectionSidebar({
  collections,
  history,
  onLoadRequest,
  onLoadFromHistory,
  onImportCollection,
  onNewCollection,
  onRenameCollection,
  onDeleteCollection,
  onRenameRequest,
  onDeleteRequest,
  onDuplicateRequest,
  onMoveRequest,
  onReorderRequests,
  onUpdateDescription,
  onToggleFavorite,
  onClearHistory,
}: CollectionSidebarProps) {
  const [tab, setTab] = useState<"collections" | "history">("collections");
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [importError, setImportError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  // Auto-expandir colecciones con resultados cuando hay búsqueda activa
  const isSearching = searchQuery.trim().length > 0;
  const getExpanded = (colId: string) =>
    isSearching ? true : (expanded[colId] ?? false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Modales
  const [showNewColModal, setShowNewColModal] = useState(false);
  const [showClearHistoryModal, setShowClearHistoryModal] = useState(false);
  const [movingReq, setMovingReq] = useState<{
    colId: string;
    req: SavedRequest;
  } | null>(null);
  const [editingDesc, setEditingDesc] = useState<{
    colId: string;
    req: SavedRequest;
  } | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );

  const handleDragEnd = (colId: string, event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      onReorderRequests(colId, active.id as string, over.id as string);
    }
  };

  // Estado de edición inline
  const [editingColId, setEditingColId] = useState<string | null>(null);
  const [editingColName, setEditingColName] = useState("");
  const [editingReqKey, setEditingReqKey] = useState<{
    colId: string;
    reqId: string;
  } | null>(null);
  const [editingReqName, setEditingReqName] = useState("");

  // ── Helpers de edición ───────────────────────────────────────────────────

  const startEditCol = (e: React.MouseEvent, col: Collection) => {
    e.stopPropagation();
    setEditingColId(col.id);
    setEditingColName(col.name);
  };

  const commitEditCol = () => {
    const name = editingColName.trim();
    if (editingColId && name) onRenameCollection(editingColId, name);
    setEditingColId(null);
  };

  const cancelEditCol = () => setEditingColId(null);

  const handleColKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      commitEditCol();
    }
    if (e.key === "Escape") {
      e.preventDefault();
      cancelEditCol();
    }
  };

  const startEditReq = (
    e: React.MouseEvent,
    colId: string,
    req: SavedRequest,
  ) => {
    e.stopPropagation();
    setEditingReqKey({ colId, reqId: req.id });
    setEditingReqName(req.name);
  };

  const commitEditReq = () => {
    const name = editingReqName.trim();
    if (editingReqKey && name)
      onRenameRequest(editingReqKey.colId, editingReqKey.reqId, name);
    setEditingReqKey(null);
  };

  const cancelEditReq = () => setEditingReqKey(null);

  const handleReqKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      commitEditReq();
    }
    if (e.key === "Escape") {
      e.preventDefault();
      cancelEditReq();
    }
  };

  // ── Import ───────────────────────────────────────────────────────────────

  const toggle = (id: string) =>
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));

  const handleNewCollection = () => setShowNewColModal(true);

  const handleImportClick = () => {
    setImportError("");
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const col = parseCollectionFile(ev.target?.result as string);
        onImportCollection(col);
        setExpanded((prev) => ({ ...prev, [col.id]: true }));
      } catch (err) {
        setImportError(
          err instanceof Error ? err.message : "Error al importar.",
        );
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  return (
    <>
      {showNewColModal && (
        <PromptModal
          title="Nueva colección"
          label="Nombre"
          placeholder="Mi colección"
          confirmLabel="Crear"
          onConfirm={(name) => onNewCollection(name)}
          onClose={() => setShowNewColModal(false)}
        />
      )}

      {showClearHistoryModal && (
        <ConfirmModal
          title="Limpiar historial"
          message="¿Eliminar todas las entradas del historial? Esta acción no se puede deshacer."
          confirmLabel="Limpiar"
          danger
          onConfirm={() => {
            onClearHistory();
            setShowClearHistoryModal(false);
          }}
          onClose={() => setShowClearHistoryModal(false)}
        />
      )}

      {editingDesc && (
        <PromptModal
          title="Descripción de la petición"
          label="Notas"
          placeholder="Describe para qué sirve esta petición…"
          defaultValue={editingDesc.req.description ?? ""}
          confirmLabel="Guardar"
          onConfirm={(desc) => {
            onUpdateDescription(editingDesc.colId, editingDesc.req.id, desc);
            setEditingDesc(null);
          }}
          onClose={() => setEditingDesc(null)}
        />
      )}

      {movingReq && (
        <MoveRequestModal
          requestName={movingReq.req.name}
          sourceCollectionName={
            collections.find((c) => c.id === movingReq.colId)?.name ?? ""
          }
          targetCollections={collections.filter(
            (c) => c.id !== movingReq.colId,
          )}
          onConfirm={(targetColId) =>
            onMoveRequest(movingReq.colId, movingReq.req.id, targetColId)
          }
          onClose={() => setMovingReq(null)}
        />
      )}

      <aside className="w-64 min-h-full border-r border-gray-200 bg-gray-50 flex flex-col flex-shrink-0">
        {/* Tabs */}
        <div className="flex border-b border-gray-200">
          {(["collections", "history"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 py-2 text-xs font-medium transition-colors ${
                tab === t
                  ? "text-orange-600 border-b-2 border-orange-500 bg-white"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {t === "collections" ? "Colecciones" : "Historial"}
            </button>
          ))}
        </div>

        {/* ── Tab: Colecciones ── */}
        {tab === "collections" && (
          <>
            <div className="p-3 border-b border-gray-200 flex flex-col gap-2">
              <button
                className="w-full py-1.5 px-3 rounded-md text-sm font-medium text-white bg-orange-500 hover:bg-orange-600"
                onClick={handleNewCollection}
              >
                + Nueva colección
              </button>
              <button
                className="w-full py-1.5 px-3 rounded-md text-sm font-medium text-orange-600 border border-orange-400 hover:bg-orange-50"
                onClick={handleImportClick}
              >
                ↑ Importar colección
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                className="hidden"
                onChange={handleFileChange}
              />
              {importError && (
                <p className="text-xs text-red-600">{importError}</p>
              )}
            </div>

            {/* Búsqueda */}
            {collections.length > 0 && (
              <div className="px-3 py-2 border-b border-gray-200 dark:border-slate-700">
                <div className="relative">
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500 text-xs">
                    🔍
                  </span>
                  <input
                    className="w-full pl-7 pr-7 py-1 text-xs border border-gray-300 dark:border-slate-600 rounded-md focus:outline-orange-500 bg-white dark:bg-slate-800 dark:text-slate-100"
                    placeholder="Buscar peticiones..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  {searchQuery && (
                    <button
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-slate-300 text-xs"
                      onClick={() => setSearchQuery("")}
                      title="Limpiar búsqueda"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>
            )}

            <div className="overflow-y-auto flex-1">
              {/* ── Sección Favoritos ── */}
              {(() => {
                const favs = collections.flatMap((col) =>
                  col.requests
                    .filter((r) => r.isFavorite)
                    .map((r) => ({ ...r, _colId: col.id, _colName: col.name }))
                );
                if (!favs.length) return null;
                const METHOD_COLORS_LOCAL: Record<string, string> = {
                  GET: "text-green-700 bg-green-100",
                  POST: "text-amber-700 bg-amber-100",
                  PUT: "text-blue-700 bg-blue-100",
                  PATCH: "text-purple-700 bg-purple-100",
                  DELETE: "text-red-700 bg-red-100",
                };
                return (
                  <div className="border-b border-gray-200 dark:border-slate-700 pb-1">
                    <div className="flex items-center gap-1.5 px-3 py-2">
                      <span className="text-amber-400 text-xs">★</span>
                      <span className="text-xs font-medium text-gray-600 dark:text-slate-400">
                        Favoritos ({favs.length})
                      </span>
                    </div>
                    {favs.map((req) => (
                      <div
                        key={`fav-${req.id}`}
                        className="flex items-center gap-2 px-3 py-1.5 cursor-pointer hover:bg-amber-50 dark:hover:bg-amber-900/10 group"
                        onClick={() => onLoadRequest(req)}
                      >
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded flex-shrink-0 ${METHOD_COLORS_LOCAL[req.method] ?? "text-gray-600 bg-gray-100"}`}>
                          {req.method}
                        </span>
                        <span className="text-xs text-gray-700 dark:text-slate-300 truncate flex-1">
                          {req.name}
                        </span>
                        <span className="text-[10px] text-gray-400 dark:text-slate-500 flex-shrink-0 truncate max-w-[60px]">
                          {req._colName}
                        </span>
                        <button
                          title="Quitar de favoritos"
                          className="opacity-0 group-hover:opacity-100 text-xs text-amber-400 hover:text-amber-600 flex-shrink-0"
                          onClick={(e) => { e.stopPropagation(); onToggleFavorite(req._colId, req.id); }}
                        >★</button>
                      </div>
                    ))}
                  </div>
                );
              })()}

              {collections.length === 0 && (
                <p className="text-xs text-gray-400 dark:text-slate-500 text-center mt-8 px-4">
                  Sin colecciones. Crea una nueva o importa una existente.
                </p>
              )}

              {(() => {
                const q = searchQuery.toLowerCase().trim();
                if (!q) return null; // sin búsqueda → renderiza el map normal de abajo
                const filtered = collections
                  .map((col) => ({
                    ...col,
                    requests: col.requests.filter(
                      (r) =>
                        r.name.toLowerCase().includes(q) ||
                        r.url.toLowerCase().includes(q) ||
                        r.method.toLowerCase().includes(q),
                    ),
                  }))
                  .filter((col) => col.requests.length > 0);
                if (filtered.length === 0)
                  return (
                    <p className="text-xs text-gray-400 dark:text-slate-500 text-center mt-8 px-4">
                      Sin resultados para{" "}
                      <span className="font-medium">
                        &ldquo;{searchQuery}&rdquo;
                      </span>
                    </p>
                  );
                return null; // los resultados filtrados se renderizan en el map de abajo con visibleCollections
              })()}

              {(searchQuery.trim()
                ? collections
                    .map((col) => ({
                      ...col,
                      requests: col.requests.filter(
                        (r) =>
                          r.name
                            .toLowerCase()
                            .includes(searchQuery.toLowerCase()) ||
                          r.url
                            .toLowerCase()
                            .includes(searchQuery.toLowerCase()) ||
                          r.method
                            .toLowerCase()
                            .includes(searchQuery.toLowerCase()),
                      ),
                    }))
                    .filter((col) => col.requests.length > 0)
                : collections
              ).map((col) => (
                <div key={col.id} className="border-b border-gray-100">
                  {/* Cabecera de colección */}
                  <div
                    className="flex items-center justify-between px-3 py-2 cursor-pointer hover:bg-gray-100 group"
                    onClick={() => {
                      if (editingColId !== col.id) toggle(col.id);
                    }}
                  >
                    <div className="flex items-center gap-1.5 min-w-0 flex-1">
                      <span className="text-gray-400 text-xs flex-shrink-0">
                        {getExpanded(col.id) ? "▼" : "▶"}
                      </span>

                      {editingColId === col.id ? (
                        <input
                          autoFocus
                          className="text-sm bg-white border border-orange-400 rounded px-1.5 py-0.5 outline-none flex-1 min-w-0"
                          value={editingColName}
                          onChange={(e) => setEditingColName(e.target.value)}
                          onBlur={commitEditCol}
                          onKeyDown={handleColKeyDown}
                          onClick={(e) => e.stopPropagation()}
                        />
                      ) : (
                        <>
                          <span
                            className="text-sm font-medium text-gray-700 truncate"
                            onDoubleClick={(e) => startEditCol(e, col)}
                            title="Doble clic para renombrar"
                          >
                            {col.name}
                          </span>
                          <span className="text-xs text-gray-400 flex-shrink-0">
                            ({col.requests.length})
                          </span>
                        </>
                      )}
                    </div>

                    {editingColId !== col.id && (
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 flex-shrink-0 ml-1">
                        <button
                          title="Renombrar"
                          className="text-xs px-1.5 py-0.5 rounded text-gray-500 hover:text-orange-600 hover:bg-orange-50"
                          onClick={(e) => startEditCol(e, col)}
                        >
                          ✎
                        </button>
                        <button
                          title="Exportar"
                          className="text-xs px-1.5 py-0.5 rounded text-gray-500 hover:text-blue-600 hover:bg-blue-50"
                          onClick={(e) => {
                            e.stopPropagation();
                            downloadCollection(col);
                          }}
                        >
                          ↓
                        </button>
                        <button
                          title="Eliminar"
                          className="text-xs px-1.5 py-0.5 rounded text-gray-500 hover:text-red-600 hover:bg-red-50"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteCollection(col.id);
                          }}
                        >
                          ✕
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Peticiones de la colección — con Drag & Drop */}
                  {getExpanded(col.id) && (
                    <div className="pb-1">
                      {col.requests.length === 0 && (
                        <p className="text-xs text-gray-400 px-6 py-1">
                          Sin peticiones
                        </p>
                      )}
                      <DndContext
                        sensors={sensors}
                        collisionDetection={closestCenter}
                        onDragEnd={(e) => handleDragEnd(col.id, e)}
                      >
                        <SortableContext
                          items={col.requests.map((r) => r.id)}
                          strategy={verticalListSortingStrategy}
                        >
                          {col.requests.map((req) => (
                            <SortableRequestItem
                              key={req.id}
                              req={req}
                              colId={col.id}
                              isEditing={
                                editingReqKey?.colId === col.id &&
                                editingReqKey?.reqId === req.id
                              }
                              editingName={editingReqName}
                              onLoad={onLoadRequest}
                              onStartEdit={startEditReq}
                              onCommitEdit={commitEditReq}
                              onNameChange={setEditingReqName}
                              onKeyDown={handleReqKeyDown}
                              onDuplicate={onDuplicateRequest}
                              onMove={(colId, req) =>
                                setMovingReq({ colId, req })
                              }
                              onEditDescription={(colId, req) =>
                                setEditingDesc({ colId, req })
                              }
                              onToggleFavorite={onToggleFavorite}
                              onDelete={onDeleteRequest}
                            />
                          ))}
                        </SortableContext>
                      </DndContext>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        )}

        {/* ── Tab: Historial ── */}
        {tab === "history" && (
          <>
            {history.length > 0 && (
              <div className="px-3 py-2 border-b border-gray-200 dark:border-slate-700 flex gap-2">
                <button
                  className="flex-1 py-1 text-xs text-gray-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-md"
                  title="Exportar historial como colección Postman"
                  onClick={() => {
                    const col = {
                      id: crypto.randomUUID(),
                      name: `Historial ${new Date().toLocaleDateString("es-ES")}`,
                      requests: history.map((e) => ({
                        id: crypto.randomUUID(),
                        name: `${e.method} ${e.url.replace(/^https?:\/\//, "").slice(0, 45)}`,
                        method: e.method,
                        url: e.url,
                        headers: e.headers,
                        queryParams: e.queryParams,
                        body: e.body ?? "",
                        bodyType: e.bodyType,
                        formData: e.formData,
                        auth: e.auth,
                        timeoutSecs: e.timeoutSecs,
                      })),
                    };
                    downloadCollection(col);
                  }}
                >
                  ↓ Exportar
                </button>
                <button
                  className="flex-1 py-1 text-xs text-gray-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md"
                  onClick={() => setShowClearHistoryModal(true)}
                >
                  Limpiar
                </button>
              </div>
            )}
            <div className="overflow-y-auto flex-1">
              {history.length === 0 && (
                <p className="text-xs text-gray-400 text-center mt-8 px-4">
                  El historial aparecerá aquí después de enviar peticiones.
                </p>
              )}
              {history.map((entry) => (
                <div
                  key={entry.id}
                  className="px-3 py-2 border-b border-gray-100 cursor-pointer hover:bg-orange-50"
                  onClick={() => onLoadFromHistory(entry)}
                >
                  <div className="flex items-center gap-2 mb-0.5">
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded flex-shrink-0 ${METHOD_COLORS[entry.method] ?? "text-gray-600 bg-gray-100"}`}
                    >
                      {entry.method}
                    </span>
                    {entry.status !== null && (
                      <span
                        className={`text-xs font-semibold ${STATUS_COLOR(entry.status)}`}
                      >
                        {entry.status}
                      </span>
                    )}
                    {entry.duration !== null && (
                      <span className="text-xs text-gray-400">
                        {entry.duration}ms
                      </span>
                    )}
                    <span className="text-xs text-gray-400 ml-auto">
                      {relativeTime(entry.timestamp)}
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 truncate">{entry.url}</p>
                </div>
              ))}
            </div>
          </>
        )}
      </aside>
    </>
  );
}
