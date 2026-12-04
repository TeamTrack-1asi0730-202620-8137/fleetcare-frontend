const MAX_SIDE = 1600
const QUALITY = 0.8

/** Resizes a photo and returns it as a JPEG data URL, so it fits in the evidence record. */
export async function toEvidenceImage(file) {
    if (!file?.type?.startsWith('image/')) throw new Error('INVALID_IMAGE')

    const bitmap = await createImageBitmap(file)
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)

    const context = canvas.getContext('2d')
    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    bitmap.close()

    return canvas.toDataURL('image/jpeg', QUALITY)
}
