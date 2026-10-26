const placeholderImage = '/assets/images/product-placeholder.svg';
const apiOrigin = 'http://localhost:8080';

export function productImageSrc(imageUrl: string | null | undefined): string {
  const trimmedImageUrl = imageUrl?.trim();
  if (!trimmedImageUrl) return placeholderImage;

  if (/^https?:\/\//i.test(trimmedImageUrl)) {
    return encodeURI(trimmedImageUrl);
  }

  const path = trimmedImageUrl.startsWith('/') ? trimmedImageUrl : `/${trimmedImageUrl}`;
  const encodedPath = encodeURI(path);

  return path.startsWith('/uploads/') ? `${apiOrigin}${encodedPath}` : encodedPath;
}
