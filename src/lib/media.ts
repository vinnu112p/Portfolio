import published from './cloudinary.json';

// Only use verified CDN URLs. Local sources also work before the first upload.
const urls: Record<string, string> = published;
const localFiles = new Map<string, string>();

export function media(file: string) {
  const local = import.meta.env.BASE_URL + file;
  const path = urls[file];
  if (!path) return local;
  const url = 'https://res.cloudinary.com/dwhyfscoc/' + path;
  localFiles.set(url, local);
  return url;
}

export function localMedia(url: string) {
  return localFiles.get(url) ?? url;
}

export function retryLocalImage({ currentTarget: image }: { currentTarget: HTMLImageElement }) {
  const fallback = localFiles.get(image.currentSrc || image.src);
  if (!fallback) return;
  image.closest('picture')?.querySelector('source')?.removeAttribute('srcset');
  image.src = fallback;
}

export function retryLocalSvgImage({ currentTarget: image }: { currentTarget: SVGImageElement }) {
  const fallback = localFiles.get(image.href.baseVal);
  if (fallback) image.setAttribute('href', fallback);
}
