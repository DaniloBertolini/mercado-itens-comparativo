import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { emptyCompra, newId, type Check, type Compra, type Item, type Unlisted } from '../core/compra';
import { expectedOf, summarize } from '../core/conferencia';
import { formatBRL } from '../core/money';
import { deletePhoto, deletePhotos, loadCompra, saveCompra, savePhoto } from '../storage/db';
import { Chip, describeAnnotated } from './common';
import { Conferencia } from './Conferencia';
import { Contestacao } from './Contestacao';
import { ItemForm, type ItemDraft } from './ItemForm';

type Mode = 'anotar' | 'conferir';
type ContestTarget = { itemId: string } | { unlistedId: string };

const UNDO_MS = 5000;

export function App() {
  const [compra, setCompra] = useState<Compra | null>(null);
  const [mode, setMode] = useState<Mode>('anotar');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [contest, setContest] = useState<ContestTarget | null>(null);
  const [undo, setUndo] = useState<Compra | null>(null);
  const undoTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    loadCompra().then(setCompra);
  }, []);

  useEffect(() => {
    if (compra) void saveCompra(compra);
  }, [compra]);

  const summary = useMemo(() => (compra ? summarize(compra) : null), [compra]);
  if (!compra || !summary) return null;

  const update = (fn: (c: Compra) => Compra) => setCompra((c) => (c ? fn(c) : c));

  async function draftToItem(draft: ItemDraft, base?: Item): Promise<Item> {
    let photoId = base?.photoId ?? null;
    if (draft.photo !== undefined) {
      if (photoId) await deletePhoto(photoId);
      photoId = draft.photo ? await savePhoto(draft.photo) : null;
    }
    const common = {
      id: base?.id ?? newId(),
      name: draft.name,
      price: draft.price,
      note: draft.note,
      photoId,
      check: base?.check ?? ({ kind: 'pending' } as Check),
    };
    return draft.kind === 'unit'
      ? { ...common, kind: 'unit', quantity: draft.quantity }
      : { ...common, kind: 'weight', grams: draft.grams };
  }

  async function addItem(draft: ItemDraft) {
    const item = await draftToItem(draft);
    update((c) => ({ ...c, items: [item, ...c.items] }));
  }

  async function editItem(base: Item, draft: ItemDraft) {
    const edited = await draftToItem(draft, base);
    // Mudou preço ou quantidade anotados: a conferência anterior deixa de valer.
    const item = sameAnnotation(base, edited) ? edited : { ...edited, check: { kind: 'pending' } as Check };
    update((c) => ({ ...c, items: c.items.map((i) => (i.id === base.id ? item : i)) }));
    setEditingId(null);
  }

  function removeItem(item: Item) {
    if (item.photoId) void deletePhoto(item.photoId);
    update((c) => ({ ...c, items: c.items.filter((i) => i.id !== item.id) }));
    setEditingId(null);
  }

  function clearCompra() {
    if (!confirm('Limpar a compra? Todos os itens e fotos serão apagados.')) return;
    if (undo) purge(undo); // um "desfazer" anterior que ainda não expirou
    const snapshot = compra!;
    setUndo(snapshot);
    setCompra(emptyCompra());
    setMode('anotar');
    window.clearTimeout(undoTimer.current);
    undoTimer.current = window.setTimeout(() => {
      purge(snapshot);
      setUndo(null);
    }, UNDO_MS);
  }

  function undoClear() {
    window.clearTimeout(undoTimer.current);
    if (undo) setCompra(undo);
    setUndo(null);
  }

  const editing = editingId ? compra.items.find((i) => i.id === editingId) : undefined;
  const contestNode = contestView(compra, summary, contest, () => setContest(null));
  const isEmpty = compra.items.length === 0 && compra.unlisted.length === 0;

  return (
    <div class={`app mode-${mode}`}>
      <header class="top">
        <div class="tabs" role="tablist">
          <button role="tab" aria-selected={mode === 'anotar'} class={mode === 'anotar' ? 'on' : ''} onClick={() => setMode('anotar')}>
            Anotar
          </button>
          <button
            role="tab"
            aria-selected={mode === 'conferir'}
            class={mode === 'conferir' ? 'on' : ''}
            onClick={() => setMode('conferir')}
            disabled={compra.items.length === 0}
          >
            Conferir no caixa
            {summary.divergentCount > 0 && <span class="pill">{summary.divergentCount}</span>}
          </button>
        </div>
        <div class="expected">
          <span class="label">
            Total esperado · {compra.items.length} {compra.items.length === 1 ? 'item' : 'itens'}
            {summary.unknownCount > 0 && ` · ${summary.unknownCount} por kg sem peso`}
          </span>
          <strong class="amount">{formatBRL(summary.expectedTotal)}</strong>
        </div>
      </header>

      <main>
        {mode === 'anotar' ? (
          compra.items.length === 0 ? (
            <p class="empty">
              Anote o preço da gôndola de cada produto que pegar.
              <br />
              No caixa, toque em <b>Conferir no caixa</b>.
            </p>
          ) : (
            <ul class="list">
              {compra.items.map((item) => (
                <li key={item.id} class="item-row" onClick={() => setEditingId(item.id)}>
                  <Chip item={item} />
                  <div class="what">
                    <div class="name">{item.name}</div>
                    {(item.note || item.photoId || item.kind === 'weight' || item.quantity > 1) && (
                      <div class="sub">
                        {item.kind === 'weight' || item.quantity > 1 ? describeAnnotated(item) : ''}
                        {item.note && <span class="note-tag">{item.note}</span>}
                        {item.photoId && <span class="photo-tag">foto</span>}
                      </div>
                    )}
                  </div>
                  <strong class="value">{formatExpected(item)}</strong>
                </li>
              ))}
            </ul>
          )
        ) : (
          <Conferencia
            compra={compra}
            summary={summary}
            onTotal={(cents) => update((c) => ({ ...c, totalCharged: cents }))}
            onCheck={(id, check) => update((c) => ({ ...c, items: c.items.map((i) => (i.id === id ? { ...i, check } : i)) }))}
            onAddUnlisted={(u) => update((c) => ({ ...c, unlisted: [...c.unlisted, { ...u, id: newId() }] }))}
            onRemoveUnlisted={(id) => update((c) => ({ ...c, unlisted: c.unlisted.filter((u) => u.id !== id) }))}
            onContest={setContest}
          />
        )}

        {!isEmpty && (
          <button class="clear" onClick={clearCompra}>
            limpar compra
          </button>
        )}
      </main>

      {mode === 'anotar' && (
        <section class="dock">
          <ItemForm submitLabel="Adicionar" onSubmit={addItem} />
        </section>
      )}

      {editing && (
        <div class="sheet-backdrop" onClick={() => setEditingId(null)}>
          <section class="sheet" onClick={(e) => e.stopPropagation()}>
            <h3>Editar item</h3>
            <ItemForm
              key={editing.id}
              initial={editing}
              submitLabel="salvar"
              onSubmit={(d) => editItem(editing, d)}
              onRemove={() => removeItem(editing)}
              onCancel={() => setEditingId(null)}
            />
          </section>
        </div>
      )}

      {contestNode}

      {undo && (
        <div class="toast">
          Compra limpa.
          <button onClick={undoClear}>desfazer</button>
        </div>
      )}
    </div>
  );
}

function sameAnnotation(a: Item, b: Item): boolean {
  if (a.price !== b.price) return false;
  if (a.kind === 'unit' && b.kind === 'unit') return a.quantity === b.quantity;
  if (a.kind === 'weight' && b.kind === 'weight') return a.grams === b.grams;
  return false;
}

function formatExpected(item: Item): string {
  const v = expectedOf(item);
  return v === null ? `${formatBRL(item.price)}/kg` : formatBRL(v);
}

function purge(c: Compra) {
  const ids = c.items.flatMap((i) => (i.photoId ? [i.photoId] : []));
  if (ids.length) void deletePhotos(ids);
}

function contestView(compra: Compra, summary: ReturnType<typeof summarize>, target: ContestTarget | null, onClose: () => void) {
  if (!target) return null;
  if ('itemId' in target) {
    const result = summary.results.find((r) => r.item.id === target.itemId);
    return result ? <Contestacao result={result} onClose={onClose} /> : null;
  }
  const u: Unlisted | undefined = compra.unlisted.find((x) => x.id === target.unlistedId);
  return u ? <Contestacao unlisted={u} onClose={onClose} /> : null;
}
