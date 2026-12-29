/* ZIP builder for the Docker self-host pack. The pack file contents
   live server-side (server/src/dockerPackData.ts) and are only
   returned by getDockerPackFiles when an admin has made the pack
   public, or to an admin session. */
export type PackFile = { path: string; content: string };

/* Minimal store-only ZIP writer (no compression library needed;
   the pack is small text). */
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();
function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (const b of bytes) {
    crc = (CRC_TABLE[(crc ^ b) & 0xff] ?? 0) ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

export function buildDockerPackZip(files: PackFile[]): Blob {
  const enc = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let offset = 0;
  const u16 = (v: number) => new Uint8Array([v & 0xff, (v >> 8) & 0xff]);
  const u32 = (v: number) => new Uint8Array([
    v & 0xff, (v >> 8) & 0xff, (v >> 16) & 0xff, (v >> 24) & 0xff,
  ]);
  const push = (arr: Uint8Array[], bytes: Uint8Array) => arr.push(bytes);

  for (const file of files) {
    const name = enc.encode(`taipei101-docker/${file.path}`);
    const data = enc.encode(file.content);
    const crc = crc32(data);
    const local = [
      u32(0x04034b50), u16(20), u16(0x0800), u16(0), u16(0), u16(0),
      u32(crc), u32(data.length), u32(data.length),
      u16(name.length), u16(0), name, data,
    ];
    const localSize = local.reduce((n, c) => n + c.length, 0);
    local.forEach((c) => push(chunks, c));
    const cent = [
      u32(0x02014b50), u16(20), u16(20), u16(0x0800), u16(0), u16(0), u16(0),
      u32(crc), u32(data.length), u32(data.length),
      u16(name.length), u16(0), u16(0), u16(0), u16(0),
      u32(0), u32(offset), name,
    ];
    cent.forEach((c) => push(central, c));
    offset += localSize;
  }
  const centralSize = central.reduce((n, c) => n + c.length, 0);
  central.forEach((c) => push(chunks, c));
  const end = [
    u32(0x06054b50), u16(0), u16(0),
    u16(files.length), u16(files.length),
    u32(centralSize), u32(offset), u16(0),
  ];
  end.forEach((c) => push(chunks, c));
  return new Blob(chunks as BlobPart[], { type: "application/zip" });
}

export function downloadBlob(blob: Blob, filename: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
