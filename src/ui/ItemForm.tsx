import { useEffect, useRef, useState } from 'preact/hooks';
import type { Item } from '../core/compra';
import { centsToInput, gramsToInput, parseKilos, parsePrice } from '../core/money';
import { compressPhoto, usePhotoUrl } from './photo';

export interface ItemDraft {
  name: string;
  price: number;
  kind: Item['kind'];
  quantity: number;
  grams: number | null;
  note: string;
  /** `undefined`: manter a foto atual; `null`: remover; Blob: nova foto. */
  photo: Blob | null | undefined;
}

interface Props {
  initial?: Item;
  submitLabel: string;
  onSubmit: (draft: ItemDraft) => void;
  onRemove?: () => void;
  onCancel?: () => void;
}

export function ItemForm({ initial, submitLabel, onSubmit, onRemove, onCancel }: Props) {
  const [price, setPrice] = useState(initial ? centsToInput(initial.price) : '');
  const [name, setName] = useState(initial?.name ?? '');
  const [kind, setKind] = useState<Item['kind']>(initial?.kind ?? 'unit');
  const [quantity, setQuantity] = useState(initial?.kind === 'unit' ? initial.quantity : 1);
  const [kilos, setKilos] = useState(initial?.kind === 'weight' && initial.grams ? gramsToInput(initial.grams) : '');
  const [note, setNote] = useState(initial?.note ?? '');
  const [showNote, setShowNote] = useState(Boolean(initial?.note));
  const [photo, setPhoto] = useState<Blob | null | undefined>(undefined);
  const [tried, setTried] = useState(false);

  const priceRef = useRef<HTMLInputElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const savedUrl = usePhotoUrl(photo === undefined ? (initial?.photoId ?? null) : null);
  const [newUrl, setNewUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!(photo instanceof Blob)) return setNewUrl(null);
    const u = URL.createObjectURL(photo);
    setNewUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [photo]);
  const previewUrl = photo === undefined ? savedUrl : newUrl;

  const priceCents = parsePrice(price);
  const grams = parseKilos(kilos);
  const kilosInvalid = kind === 'weight' && kilos.trim() !== '' && grams === null;
  const valid = priceCents !== null && name.trim() !== '' && !kilosInvalid;

  function reset() {
    setPrice('');
    setName('');
    setKind('unit');
    setQuantity(1);
    setKilos('');
    setNote('');
    setShowNote(false);
    setPhoto(undefined);
    setTried(false);
    priceRef.current?.focus();
  }

  function submit(e: Event) {
    e.preventDefault();
    setTried(true);
    if (!valid || priceCents === null) {
      (priceCents === null ? priceRef : nameRef).current?.focus();
      return;
    }
    onSubmit({
      name: name.trim(),
      price: priceCents,
      kind,
      quantity: kind === 'unit' ? quantity : 1,
      grams: kind === 'weight' ? grams : null,
      note: note.trim(),
      photo,
    });
    if (!initial) reset();
  }

  async function pickPhoto(e: Event) {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;
    try {
      setPhoto(await compressPhoto(file));
    } catch {
      setPhoto(file);
    }
    (e.target as HTMLInputElement).value = '';
  }

  return (
    <form class="item-form" onSubmit={submit} noValidate>
      <div class="row">
        <label class={`field price ${tried && priceCents === null ? 'invalid' : ''}`}>
          <span>{kind === 'weight' ? 'R$ / kg' : 'R$'}</span>
          <input
            ref={priceRef}
            inputMode="decimal"
            enterKeyHint="next"
            placeholder="0,00"
            value={price}
            onInput={(e) => {
              setPrice(e.currentTarget.value);
              setTried(false);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                nameRef.current?.focus();
              }
            }}
          />
        </label>
        <label class={`field name ${tried && !name.trim() ? 'invalid' : ''}`}>
          <span>Produto</span>
          <input
            ref={nameRef}
            enterKeyHint="done"
            autoCapitalize="sentences"
            placeholder="ex.: arroz 5kg"
            value={name}
            onInput={(e) => {
              setName(e.currentTarget.value);
              setTried(false);
            }}
          />
        </label>
      </div>

      <div class="row controls">
        <div class="segmented" role="group" aria-label="Tipo de venda">
          <button type="button" class={kind === 'unit' ? 'on' : ''} onClick={() => setKind('unit')}>
            un
          </button>
          <button type="button" class={kind === 'weight' ? 'on' : ''} onClick={() => setKind('weight')}>
            kg
          </button>
        </div>

        {kind === 'unit' ? (
          <div class="stepper" aria-label="Quantidade">
            <button type="button" onClick={() => setQuantity((q) => Math.max(1, q - 1))} aria-label="menos">
              −
            </button>
            <output>{quantity}</output>
            <button type="button" onClick={() => setQuantity((q) => q + 1)} aria-label="mais">
              +
            </button>
          </div>
        ) : (
          <label class={`field kilos ${kilosInvalid ? 'invalid' : ''}`}>
            <input
              inputMode="decimal"
              placeholder="peso (opcional)"
              value={kilos}
              onInput={(e) => setKilos(e.currentTarget.value)}
            />
          </label>
        )}

        <button type="button" class={`icon ${previewUrl ? 'has' : ''}`} onClick={() => fileRef.current?.click()} aria-label="Foto da etiqueta">
          {previewUrl ? <img src={previewUrl} alt="" /> : '📷'}
        </button>
        <input ref={fileRef} type="file" accept="image/*" capture="environment" hidden onChange={pickPhoto} />

        <button type="button" class={`icon ${showNote ? 'has' : ''}`} onClick={() => setShowNote((s) => !s)} aria-label="Observação">
          ✎
        </button>
      </div>

      {showNote && (
        <label class="field note">
          <input
            placeholder='observação (ex.: "leve 3 pague 2")'
            value={note}
            onInput={(e) => setNote(e.currentTarget.value)}
          />
        </label>
      )}

      {previewUrl && initial && (
        <button type="button" class="link danger" onClick={() => setPhoto(null)}>
          remover foto
        </button>
      )}

      <div class="row actions">
        {onRemove && (
          <button type="button" class="ghost danger" onClick={onRemove}>
            remover item
          </button>
        )}
        {onCancel && (
          <button type="button" class="ghost" onClick={onCancel}>
            cancelar
          </button>
        )}
        <button type="submit" class="primary">
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
