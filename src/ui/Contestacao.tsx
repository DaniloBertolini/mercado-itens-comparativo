import type { Unlisted } from '../core/compra';
import type { ItemResult } from '../core/conferencia';
import { formatBRL, gramsToInput } from '../core/money';
import { usePhotoUrl } from './photo';

type Props = { onClose: () => void } & ({ result: ItemResult } | { unlisted: Unlisted });

/** Tela para virar o celular para o atendente. Letra grande, só o essencial. */
export function Contestacao(props: Props) {
  const photoId = 'result' in props ? props.result.item.photoId : null;
  const photoUrl = usePhotoUrl(photoId);

  return (
    <div class="contestacao" role="dialog" aria-modal="true">
      <button class="close" onClick={props.onClose} aria-label="fechar">
        ×
      </button>
      {'result' in props ? <ItemBody result={props.result} photoUrl={photoUrl} /> : <UnlistedBody u={props.unlisted} />}
      <p class="legal">
        Havendo divergência entre o preço exposto e o cobrado, o consumidor paga o menor preço (Decreto 5.903/2006, art. 5º; CDC, art.
        30 e 31).
      </p>
    </div>
  );
}

function ItemBody({ result, photoUrl }: { result: ItemResult; photoUrl: string | null }) {
  const { item } = result;
  const check = item.check.kind === 'charged' ? item.check : null;
  const perKg = item.kind === 'weight' ? '/kg' : '';

  return (
    <>
      <h2>{item.name}</h2>
      {photoUrl && <img class="evidence" src={photoUrl} alt="Foto da etiqueta da gôndola" />}
      <div class="compare">
        <div>
          <span>na gôndola</span>
          <strong class="good">
            {formatBRL(item.price)}
            {perKg}
          </strong>
          {item.kind === 'unit' ? <small>{item.quantity} un.</small> : item.grams ? <small>{gramsToInput(item.grams)} kg</small> : null}
        </div>
        <div>
          <span>cobrado</span>
          <strong class="bad">
            {check ? formatBRL(check.price) : '—'}
            {perKg}
          </strong>
          {check && (item.kind === 'unit' ? <small>{check.quantity} un.</small> : check.grams ? <small>{gramsToInput(check.grams)} kg</small> : null)}
        </div>
      </div>
      {result.diff !== null && result.diff > 0 && <p class="total-diff">Diferença: {formatBRL(result.diff)}</p>}
      {result.diff === null && result.priceDiff !== null && result.priceDiff > 0 && (
        <p class="total-diff">Diferença: {formatBRL(result.priceDiff)}/kg</p>
      )}
      {item.note && <p class="note">“{item.note}”</p>}
    </>
  );
}

function UnlistedBody({ u }: { u: Unlisted }) {
  return (
    <>
      <h2>{u.name}</h2>
      <p class="unlisted-claim">Este item foi cobrado, mas não está na minha compra.</p>
      <div class="compare">
        <div>
          <span>cobrado</span>
          <strong class="bad">
            {u.quantity} × {formatBRL(u.price)}
          </strong>
        </div>
      </div>
      <p class="total-diff">Diferença: {formatBRL(u.price * u.quantity)}</p>
    </>
  );
}
