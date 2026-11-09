/**
 * Company logo specification.
 *
 * Every company uploads a single landscape logo that is shown on light surfaces
 * (sidebars, login card, welcome header, e-mails). The constraints below are
 * enforced server-side in `validateLogo` and shown to the admin in the upload UI.
 */
export const LOGO_SPEC = {
  /** Accepted MIME types → file extension */
  formats: {
    'image/png': 'png',
    'image/svg+xml': 'svg',
    'image/webp': 'webp',
  } as Record<string, string>,
  /** Target aspect ratio (width / height). */
  aspect: 4,
  /** Allowed deviation from the target aspect ratio (±). */
  aspectTolerance: 0.15,
  /** Raster dimension limits, in pixels. */
  minWidth: 800,
  maxWidth: 2400,
  minHeight: 200,
  maxHeight: 600,
  /** Maximum file size, in bytes. */
  maxBytes: 512 * 1024,
  /** Recommended export size, used in UI copy. */
  recommended: { width: 1200, height: 300 },
} as const

export const LOGO_ACCEPT = Object.keys(LOGO_SPEC.formats).join(',')

export function describeLogoSpec(): string[] {
  return [
    'PNG, SVG or WebP with a transparent background',
    `Landscape 4:1 — recommended ${LOGO_SPEC.recommended.width} × ${LOGO_SPEC.recommended.height} px`,
    `Raster width ${LOGO_SPEC.minWidth}–${LOGO_SPEC.maxWidth} px, height ${LOGO_SPEC.minHeight}–${LOGO_SPEC.maxHeight} px`,
    `Maximum file size ${Math.round(LOGO_SPEC.maxBytes / 1024)} KB`,
    'Designed for light surfaces (dark or coloured artwork)',
  ]
}

export type LogoValidation =
  | { ok: true; ext: string; width: number; height: number }
  | { ok: false; error: string }

/** Read intrinsic dimensions from PNG / WebP headers or SVG attributes. */
export function readImageDimensions(mime: string, bytes: Uint8Array): { width: number; height: number } | null {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)

  if (mime === 'image/png') {
    // Signature (8) + IHDR length (4) + "IHDR" (4) + width (4) + height (4)
    if (bytes.length < 24) return null
    const sig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]
    if (!sig.every((b, i) => bytes[i] === b)) return null
    return { width: view.getUint32(16), height: view.getUint32(20) }
  }

  if (mime === 'image/webp') {
    if (bytes.length < 30) return null
    const ascii = (o: number, n: number) => Array.from(bytes.slice(o, o + n), (b) => String.fromCharCode(b)).join("")
    if (ascii(0, 4) !== 'RIFF' || ascii(8, 4) !== 'WEBP') return null
    const chunk = ascii(12, 4)
    if (chunk === 'VP8 ') {
      // Lossy: 14-bit width/height at offset 26
      return { width: view.getUint16(26, true) & 0x3fff, height: view.getUint16(28, true) & 0x3fff }
    }
    if (chunk === 'VP8L') {
      const b0 = bytes[21], b1 = bytes[22], b2 = bytes[23], b3 = bytes[24]
      const width = 1 + (((b1 & 0x3f) << 8) | b0)
      const height = 1 + (((b3 & 0x0f) << 10) | (b2 << 2) | ((b1 & 0xc0) >> 6))
      return { width, height }
    }
    if (chunk === 'VP8X') {
      // 24-bit little-endian canvas size minus one at offset 24
      const width = 1 + (bytes[24] | (bytes[25] << 8) | (bytes[26] << 16))
      const height = 1 + (bytes[27] | (bytes[28] << 8) | (bytes[29] << 16))
      return { width, height }
    }
    return null
  }

  if (mime === 'image/svg+xml') {
    const text = new TextDecoder('utf-8').decode(bytes.slice(0, 4096))
    const open = text.match(/<svg\b[^>]*>/i)?.[0]
    if (!open) return null
    const viewBox = open.match(/viewBox\s*=\s*["']\s*([-\d.]+)[\s,]+([-\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)\s*["']/i)
    if (viewBox) {
      return { width: parseFloat(viewBox[3]), height: parseFloat(viewBox[4]) }
    }
    const w = open.match(/\swidth\s*=\s*["']([\d.]+)(px)?["']/i)
    const h = open.match(/\sheight\s*=\s*["']([\d.]+)(px)?["']/i)
    if (w && h) return { width: parseFloat(w[1]), height: parseFloat(h[1]) }
    return null
  }

  return null
}

export function validateLogo(mime: string, bytes: Uint8Array): LogoValidation {
  const ext = LOGO_SPEC.formats[mime]
  if (!ext) {
    return { ok: false, error: 'Unsupported format. Upload a PNG, SVG or WebP file.' }
  }
  if (bytes.length === 0) {
    return { ok: false, error: 'The file is empty.' }
  }
  if (bytes.length > LOGO_SPEC.maxBytes) {
    return { ok: false, error: `File is too large (${Math.round(bytes.length / 1024)} KB). Maximum is ${Math.round(LOGO_SPEC.maxBytes / 1024)} KB.` }
  }

  if (mime === 'image/svg+xml') {
    const text = new TextDecoder('utf-8').decode(bytes)
    if (/<script\b|\bon[a-z]+\s*=|javascript:|<foreignObject\b/i.test(text)) {
      return { ok: false, error: 'SVG must not contain scripts, event handlers or foreignObject.' }
    }
  }

  const dims = readImageDimensions(mime, bytes)
  if (!dims || !dims.width || !dims.height) {
    return { ok: false, error: 'Could not read the image dimensions. For SVG, include a viewBox.' }
  }

  const ratio = dims.width / dims.height
  const lo = LOGO_SPEC.aspect * (1 - LOGO_SPEC.aspectTolerance)
  const hi = LOGO_SPEC.aspect * (1 + LOGO_SPEC.aspectTolerance)
  if (ratio < lo || ratio > hi) {
    return {
      ok: false,
      error: `Aspect ratio is ${ratio.toFixed(2)}:1. The logo must be close to ${LOGO_SPEC.aspect}:1 (e.g. ${LOGO_SPEC.recommended.width} × ${LOGO_SPEC.recommended.height} px).`,
    }
  }

  if (mime !== 'image/svg+xml') {
    if (dims.width < LOGO_SPEC.minWidth || dims.width > LOGO_SPEC.maxWidth || dims.height < LOGO_SPEC.minHeight || dims.height > LOGO_SPEC.maxHeight) {
      return {
        ok: false,
        error: `Image is ${dims.width} × ${dims.height} px. Width must be ${LOGO_SPEC.minWidth}–${LOGO_SPEC.maxWidth} px and height ${LOGO_SPEC.minHeight}–${LOGO_SPEC.maxHeight} px.`,
      }
    }
  }

  return { ok: true, ext, width: Math.round(dims.width), height: Math.round(dims.height) }
}
