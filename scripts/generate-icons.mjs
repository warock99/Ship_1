import zlib from 'zlib'
import fs from 'fs'

// CRC32 table
const crcTable = (() => {
  const t = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    t[n] = c
  }
  return t
})()

function crc32(buf) {
  let crc = 0xffffffff
  for (let i = 0; i < buf.length; i++) crc = crcTable[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8)
  return (crc ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const typeBytes = Buffer.from(type, 'ascii')
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length)
  const crcInput = Buffer.concat([typeBytes, data])
  const crcVal = Buffer.alloc(4)
  crcVal.writeUInt32BE(crc32(crcInput))
  return Buffer.concat([len, typeBytes, data, crcVal])
}

function gradientPNG(size, maskable = false) {
  // Draw a ship-branded icon: dark purple BG with rounded pink gradient square center
  // Colors: bg #0d0a14, primary #e91e8c, accent #f50057
  const bg = [13, 10, 20]      // #0d0a14
  const c1 = [233, 30, 140]    // #e91e8c (primary pink)
  const c2 = [245, 0, 87]      // #f50057 (accent)

  const pad = maskable ? Math.round(size * 0.1) : Math.round(size * 0.12)
  const radius = Math.round(size * 0.2)

  const pixels = new Uint8Array(size * size * 4)

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4

      // Background
      let r = bg[0], g = bg[1], b = bg[2], a = 255

      // Rounded rect "app icon" area
      const inX = x - pad
      const inY = y - pad
      const rectW = size - pad * 2
      const rectH = size - pad * 2

      const inside = inX >= 0 && inY >= 0 && inX < rectW && inY < rectH
      if (inside) {
        // Corner rounding
        const cx = Math.max(radius - inX, inX - (rectW - radius), 0)
        const cy = Math.max(radius - inY, inY - (rectH - radius), 0)
        if (cx * cx + cy * cy <= radius * radius) {
          // Diagonal gradient top-left=c1 to bottom-right=c2
          const t = (inX + inY) / (rectW + rectH)
          r = Math.round(c1[0] + (c2[0] - c1[0]) * t)
          g = Math.round(c1[1] + (c2[1] - c1[1]) * t)
          b = Math.round(c1[2] + (c2[2] - c1[2]) * t)
        }
      }

      // Draw an anchor/ship icon in the center (simplified "S" shape)
      const cx = size / 2
      const cy = size / 2
      const iconR = size * 0.22
      const dx = x - cx
      const dy = y - cy
      const dist = Math.sqrt(dx * dx + dy * dy)

      // White circle outline
      if (dist <= iconR && dist >= iconR - size * 0.03) {
        r = 255; g = 255; b = 255
      }
      // Vertical bar
      if (Math.abs(dx) <= size * 0.025 && Math.abs(dy) <= iconR) {
        r = 255; g = 255; b = 255
      }
      // Horizontal bar at top
      if (Math.abs(dy + iconR) <= size * 0.025 && Math.abs(dx) <= iconR * 0.55) {
        r = 255; g = 255; b = 255
      }

      pixels[idx] = r
      pixels[idx + 1] = g
      pixels[idx + 2] = b
      pixels[idx + 3] = a
    }
  }

  // Build raw PNG scanlines (filter byte 0 + RGBA row)
  const scanlines = Buffer.alloc(size * (size * 4 + 1))
  for (let y = 0; y < size; y++) {
    scanlines[y * (size * 4 + 1)] = 0
    for (let x = 0; x < size; x++) {
      const src = (y * size + x) * 4
      const dst = y * (size * 4 + 1) + 1 + x * 4
      scanlines[dst] = pixels[src]
      scanlines[dst + 1] = pixels[src + 1]
      scanlines[dst + 2] = pixels[src + 2]
      scanlines[dst + 3] = pixels[src + 3]
    }
  }

  const compressed = zlib.deflateSync(scanlines)

  const ihdrData = Buffer.alloc(13)
  ihdrData.writeUInt32BE(size, 0)
  ihdrData.writeUInt32BE(size, 4)
  ihdrData[8] = 8  // bit depth
  ihdrData[9] = 6  // RGBA
  ihdrData[10] = 0
  ihdrData[11] = 0
  ihdrData[12] = 0

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  const ihdr = chunk('IHDR', ihdrData)
  const idat = chunk('IDAT', compressed)
  const iend = chunk('IEND', Buffer.alloc(0))

  return Buffer.concat([signature, ihdr, idat, iend])
}

fs.mkdirSync('public', { recursive: true })
fs.writeFileSync('public/icon-192.png', gradientPNG(192))
fs.writeFileSync('public/icon-512.png', gradientPNG(512))
fs.writeFileSync('public/icon-maskable-512.png', gradientPNG(512, true))
console.log('Icons generated: icon-192.png, icon-512.png, icon-maskable-512.png')
