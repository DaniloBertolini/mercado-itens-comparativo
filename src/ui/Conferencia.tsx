import { useState } from 'preact/hooks';
import type { Check, Compra, Item, Unlisted } from '../core/compra';
import type { ItemResult, Summary } from '../core/conferencia';
import { centsToInput, formatBRL, gramsToInput, parseKilos, parsePrice } from '../core/money';
import { CheckIcon, Chip, describeAnnotated, NotEqualIcon, Stepper } from './common';

interface Props {
  compra: Compra;
  summary: Summary;
  onTotal: (cents: number | null) => void;
  onCheck: (id: string, check: Check) => void;
  onAddUnlisted: (u: Omit<Unlisted, 'id'>) => void;
  onRemoveUnlisted: (id: string) => void;
  onContest: (target: { itemId: string } | { unlistedId: string }) => void;
}

export function Conferencia({ compra, summary, onTotal, onCheck, onAddUnlisted, onRemoveUnlisted, onContest }: Props) {
  const [total, setTotal] = useState(compra.totalCharged === null ? '' : centsToInput(compra.totalCharged));

  return (
    <div class="conferencia">
      <section class="card total-card">
        <label class="field big">
          <span>Total cobrado no caixa</span>
          <input
            inputMode="decimal"
            placeholder="0,00"
            value={total}
            onInput={(e) => {
              setTotal(e.currentTarget.value);
              onTotal(parsePrice(e.currentTarget.value));
            }}
          />
        </label>
        <TotalVerdict summary={summary} totalCharged={compra.totalCharged} />
      </section>

      <p class="hint">
        Confira cada item com o cupom: <b>✓</b> se bateu, <b>≠</b> se cobrou diferente.
        {summary.pendingCount > 0 && ` Faltam ${summary.pendingCount}.`}
      </p>

      <ul class="list">
        {summary.results.map((r) => (
          <CheckRow key={r.item.id} result={r} onCheck={(c) => onCheck(r.item.id, c)} onContest={() => onContest({ itemId: r.item.id })} />
        ))}
      </ul>

      <UnlistedSection unlisted={compra.unlisted} onAdd={onAddUnlisted} onRemove={onRemoveUnlisted} onContest={(id) => onContest({ unlistedId: id })} />
    </div>
  );
}

function TotalVerdict({ summary, totalCharged }: { summary: Summary; totalCharged: number | null }) {
  const expected = (
    <div class="totals">
      <span>esperado</span> <b>{formatBRL(summary.expectedTotal)}</b>
      {totalCharged !== null && (
        <>
          {' · '}
          <span>cobrado</span> <b>{formatBRL(totalCharged)}</b>
        </>
      )}
    </div>
  );
  if (summary.unknownCount > 0) {
    return (
      <div class="verdict neutral">
        {expected}
        {summary.unknownCount} item(ns) por kg sem peso ficam fora do total — confira o preço/kg item a item.
      </div>
    );
  }
  if (totalCharged === null || summary.totalDiff === null) return <div class="verdict neutral">{expected}</div>;
  const d = summary.totalDiff;
  if (d > 0)
    return (
      <div class="verdict bad">
        {expected}
        <strong>Cobrou {formatBRL(d)} a mais.</strong> Confira item a item abaixo.
      </div>
    );
  if (d < 0)
    return (
      <div class="verdict favor">
        {expected}
        {formatBRL(-d)} a seu favor.
      </div>
    );
  return (
    <div class="verdict good">
      {expected}
      <strong>Bateu ✓</strong>
    </div>
  );
}

const VERDICT_LABEL = { ok: 'bateu', favor: 'a seu favor', divergent: 'cobrou a mais', pending: '' } as const;

function CheckRow({ result, onCheck, onContest }: { result: ItemResult; onCheck: (c: Check) => void; onContest: () => void }) {
  const { item, verdict } = result;
  const [editing, setEditing] = useState(false);

  return (
    <li class={`check-row ${verdict}`}>
      <div class="line" onClick={verdict === 'divergent' ? onContest : undefined}>
        <Chip item={item} />
        <div class="what">
          <div class="name">{item.name}</div>
          <div class="sub">{describeAnnotated(item)}</div>
          {item.check.kind === 'charged' && <div class="sub charged">cobrado: {describeCharged(item, item.check)}</div>}
        </div>
        {verdict === 'pending' ? (
          !editing && (
            <div class="buttons" onClick={(e) => e.stopPropagation()}>
              <button class="ok-btn" aria-label="bateu" onClick={() => onCheck({ kind: 'ok' })}>
                <CheckIcon />
              </button>
              <button class="diff-btn" aria-label="cobrou diferente" onClick={() => setEditing(true)}>
                <NotEqualIcon />
              </button>
            </div>
          )
        ) : (
          <div class="status">
            <span class="badge">{VERDICT_LABEL[verdict]}</span>
            {result.diff !== null && result.diff !== 0 && <span class="diff">{signed(result.diff)}</span>}
            {result.diff === null && result.priceDiff ? <span class="diff">{signed(result.priceDiff)}/kg</span> : null}
            <button
              class="link"
              onClick={(e) => {
                e.stopPropagation();
                onCheck({ kind: 'pending' });
                setEditing(false);
              }}
            >
              refazer
            </button>
          </div>
        )}
      </div>
      {verdict === 'divergent' && (
        <button class="contest-btn" onClick={onContest}>
          mostrar ao atendente →
        </button>
      )}
      {editing && verdict === 'pending' && (
        <ChargedForm
          item={item}
          onCancel={() => setEditing(false)}
          onSave={(c) => {
            onCheck(c);
            setEditing(false);
          }}
        />
      )}
    </li>
  );
}

function ChargedForm({ item, onSave, onCancel }: { item: Item; onSave: (c: Check) => void; onCancel: () => void }) {
  const [price, setPrice] = useState(centsToInput(item.price));
  const [quantity, setQuantity] = useState(item.kind === 'unit' ? item.quantity : 1);
  const [kilos, setKilos] = useState(item.kind === 'weight' && item.grams ? gramsToInput(item.grams) : '');
  const cents = parsePrice(price);
  const grams = parseKilos(kilos);

  return (
    <form
      class="charged-form"
      onSubmit={(e) => {
        e.preventDefault();
        if (cents === null) return;
        onSave({ kind: 'charged', price: cents, quantity: item.kind === 'unit' ? quantity : 1, grams: item.kind === 'weight' ? grams : null });
      }}
    >
      <label class={`field ${cents === null ? 'invalid' : ''}`}>
        <span>{item.kind === 'weight' ? 'R$/kg cobrado' : 'R$ cobrado (un.)'}</span>
        <input inputMode="decimal" value={price} autoFocus onFocus={(e) => e.currentTarget.select()} onInput={(e) => setPrice(e.currentTarget.value)} />
      </label>
      {item.kind === 'unit' ? (
        <Stepper value={quantity} onChange={setQuantity} label="Qtd. cobrada" />
      ) : (
        <label class="field">
          <span>peso cobrado (kg)</span>
          <input inputMode="decimal" placeholder="opcional" value={kilos} onInput={(e) => setKilos(e.currentTarget.value)} />
        </label>
      )}
      <div class="row actions">
        <button type="button" class="ghost" onClick={onCancel}>
          cancelar
        </button>
        <button type="submit" class="primary">
          salvar
        </button>
      </div>
    </form>
  );
}

function UnlistedSection({
  unlisted,
  onAdd,
  onRemove,
  onContest,
}: {
  unlisted: Unlisted[];
  onAdd: (u: Omit<Unlisted, 'id'>) => void;
  onRemove: (id: string) => void;
  onContest: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [quantity, setQuantity] = useState(1);
  const cents = parsePrice(price);

  return (
    <section class="unlisted">
      {unlisted.length > 0 && (
        <ul class="list">
          {unlisted.map((u) => (
            <li key={u.id} class="check-row divergent">
              <div class="line" onClick={() => onContest(u.id)}>
                <span class="chip">{u.quantity}×</span>
                <div class="what">
                  <div class="name">{u.name}</div>
                  <div class="sub">
                    não anotado · {u.quantity} × {formatBRL(u.price)}
                  </div>
                </div>
                <div class="status">
                  <span class="diff">{signed(u.price * u.quantity)}</span>
                  <button
                    class="link danger"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemove(u.id);
                    }}
                  >
                    remover
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      {open ? (
        <form
          class="charged-form card"
          onSubmit={(e) => {
            e.preventDefault();
            if (cents === null || !name.trim()) return;
            onAdd({ name: name.trim(), price: cents, quantity });
            setName('');
            setPrice('');
            setQuantity(1);
            setOpen(false);
          }}
        >
          <label class="field">
            <span>Produto cobrado</span>
            <input autoFocus value={name} placeholder="como aparece no cupom" onInput={(e) => setName(e.currentTarget.value)} />
          </label>
          <label class="field">
            <span>R$ (un.)</span>
            <input inputMode="decimal" placeholder="0,00" value={price} onInput={(e) => setPrice(e.currentTarget.value)} />
          </label>
          <Stepper value={quantity} onChange={setQuantity} label="Qtd." />
          <div class="row actions">
            <button type="button" class="ghost" onClick={() => setOpen(false)}>
              cancelar
            </button>
            <button type="submit" class="primary" disabled={cents === null || !name.trim()}>
              adicionar
            </button>
          </div>
        </form>
      ) : (
        <button class="ghost wide dashed" onClick={() => setOpen(true)}>
          + cobrado e não anotei
        </button>
      )}
    </section>
  );
}

function describeCharged(item: Item, c: Extract<Check, { kind: 'charged' }>): string {
  if (item.kind === 'unit') return `${c.quantity} × ${formatBRL(c.price)}`;
  return `${formatBRL(c.price)}/kg${c.grams ? ` · ${gramsToInput(c.grams)} kg` : ''}`;
}

export function signed(cents: number): string {
  return cents > 0 ? `+${formatBRL(cents)}` : formatBRL(cents);
}
