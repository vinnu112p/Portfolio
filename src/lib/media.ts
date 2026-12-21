import published from './cloudinary.json';
import { cloudinaryBase } from './portraits';

// Only use verified CDN URLs. Local sources also work before the first upload.
const urls: Record<string, string> = published;
const localFiles = new Map<string, string>();

export function media(file: string, previewWidth?: number) {
  const local = import.meta.env.BASE_URL + file;
  const path = urls[file];
  if (!path) return local;
  const url = cloudinaryBase + (previewWidth
    ? path.replace('image/upload/', `image/upload/c_limit,w_${previewWidth}/`)
    : path);
  localFiles.set(url, local);
  return url;
}

export function localMedia(url: string) {
  return localFiles.get(url) ?? url;
}

export function retryLocalImage({ currentTarget: image }: { currentTarget: HTMLImageElement }) {
  const fallback = localFiles.get(image.currentSrc) ?? localFiles.get(image.src);
  if (!fallback) return;
  image.removeAttribute('srcset');
  image.closest('picture')?.querySelector('source')?.removeAttribute('srcset');
  image.src = fallback;
}

export function retryLocalSvgImage({ currentTarget: image }: { currentTarget: SVGImageElement }) {
  const fallback = localFiles.get(image.href.baseVal);
  if (fallback) image.setAttribute('href', fallback);
}
