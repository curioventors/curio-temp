// Shrinks a photo in the browser before upload: longest side 1600px, JPEG.
// JPEG because older Safari cannot create WebP. Keeps the original if it is already smaller.
export async function compressImage(file: File, maxSide = 1600): Promise<File> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file;
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    // Transparent PNGs (logos, cut-outs) stay PNG so they do not get a white box.
    const type = file.type === "image/png" ? "image/png" : "image/jpeg";
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const transparent =
      type === "image/png" &&
      ctx.getImageData(0, 0, canvas.width, canvas.height).data.some((v, i) => i % 4 === 3 && v < 255);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, transparent ? "image/png" : "image/jpeg", 0.8)
    );
    if (!blob || blob.size >= file.size) return file;
    const ext = blob.type === "image/png" ? ".png" : ".jpg";
    return new File([blob], file.name.replace(/\.\w+$/, "") + ext, { type: blob.type });
  } catch {
    return file;
  } finally {
    URL.revokeObjectURL(url);
  }
}
