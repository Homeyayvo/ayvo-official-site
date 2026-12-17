// Shared by the renderer and the authenticated companion. No renderer-supplied paths.
export const maxTemplateSize = 300 * 1024 * 1024;
export function checkTemplate(header, length) {
  const view = new DataView(header.buffer, header.byteOffset, header.byteLength);
  if (length > maxTemplateSize) throw Error('Cette template dépasse 300 Mo.');
  if (header.length < 22 || view.getUint32(0) !== 0x464c6864 || view.getUint32(4,true) !== 6 ||
      view.getUint32(14) !== 0x464c6474 || !view.getUint32(18,true) || view.getUint32(18,true) > length - 22)
    throw Error('Fichier FL Studio invalide ou incomplet.');
}
export function templateRequest(metadata, file) {
  return new Blob([JSON.stringify(metadata),'\n',file], {type:'application/octet-stream'});
}
export function decodeTemplateRequest(buffer) {
  const split = buffer.indexOf(10);
  if (split < 1 || split > 1024 * 1024) throw Error('Données de création invalides.');
  const metadata = JSON.parse(new TextDecoder().decode(buffer.subarray(0,split)));
  const bytes = buffer.subarray(split+1);
  checkTemplate(bytes, bytes.length);
  return {metadata,bytes};
}
