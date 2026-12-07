// Tudo fica no IndexedDB do próprio navegador do celular: sem servidor.
// A Compra é um único registro; cada Foto da etiqueta é um Blob separado,
// para que salvar a Compra não regrave as imagens.
import { del, delMany, get, keys, set } from 'idb-keyval';
import { emptyCompra, newId, type Compra } from '../core/compra';

const COMPRA_KEY = 'compra_v1';
const photoKey = (id: string) => `foto:${id}`;

export async function loadCompra(): Promise<Compra> {
  const raw = await get<Compra>(COMPRA_KEY);
  const compra = raw && Array.isArray(raw.items) && Array.isArray(raw.unlisted) ? raw : emptyCompra();
  await purgeOrphanPhotos(compra);
  return compra;
}

/**
 * Apaga fotos que nenhum Item referencia — sobram quando o app é fechado
 * durante o "desfazer" de limpar, ou no meio de uma edição.
 */
async function purgeOrphanPhotos(compra: Compra): Promise<void> {
  const used = new Set(compra.items.map((i) => i.photoId).filter(Boolean).map((id) => photoKey(id!)));
  const orphans = (await keys()).filter((k) => typeof k === 'string' && k.startsWith('foto:') && !used.has(k));
  if (orphans.length) await delMany(orphans);
}

export function saveCompra(compra: Compra): Promise<void> {
  return set(COMPRA_KEY, compra);
}

export async function savePhoto(blob: Blob): Promise<string> {
  const id = newId();
  await set(photoKey(id), blob);
  return id;
}

export function getPhoto(id: string): Promise<Blob | undefined> {
  return get<Blob>(photoKey(id));
}

export function deletePhoto(id: string): Promise<void> {
  return del(photoKey(id));
}

export function deletePhotos(ids: string[]): Promise<void> {
  return delMany(ids.map(photoKey));
}
