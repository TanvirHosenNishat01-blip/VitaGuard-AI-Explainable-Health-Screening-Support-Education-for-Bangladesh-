import API from '../services/api';

export const AVATAR_ACCEPT = 'image/jpeg,image/png,image/webp';
export const DOCUMENT_ACCEPT = 'image/jpeg,image/png,image/webp,application/pdf';

const AVATAR_MAX_BYTES = 2 * 1024 * 1024;
const DOC_MAX_BYTES = 5 * 1024 * 1024;

export function validateSelectedFile(file, kind, isBn = false) {
  if (!file) return null;
  const isAvatar = kind === 'profile_picture';
  const maxBytes = isAvatar ? AVATAR_MAX_BYTES : DOC_MAX_BYTES;
  const allowedTypes = isAvatar
    ? ['image/jpeg', 'image/png', 'image/webp']
    : ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];

  if (file.type && !allowedTypes.includes(file.type)) {
    return isAvatar
      ? isBn
        ? 'প্রোফাইল ছবির জন্য কেবল JPG, PNG বা WebP ফাইল ব্যবহার করুন।'
        : 'Profile picture must be a JPG, PNG, or WebP image.'
      : isBn
      ? 'সার্টিফিকেটের জন্য কেবল JPG, PNG, WebP বা PDF ফাইল ব্যবহার করুন।'
      : 'Document must be a JPG, PNG, WebP image, or PDF file.';
  }
  if (file.size > maxBytes) {
    const mb = Math.round(maxBytes / (1024 * 1024));
    return isBn
      ? `ফাইলের আকার সর্বোচ্চ ${mb} MB হতে পারে।`
      : `File size cannot exceed ${mb} MB.`;
  }
  return null;
}

export function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Could not read file.'));
    reader.readAsDataURL(file);
  });
}

export async function uploadUserMedia(kind, file, tokenOverride = null) {
  const dataUrl = await fileToBase64(file);
  const headers = tokenOverride ? { Authorization: `Bearer ${tokenOverride}` } : undefined;
  const res = await API.post(
    '/api/media/me/upload',
    {
      kind,
      filename: file.name,
      content_type: file.type || undefined,
      data_base64: dataUrl,
    },
    headers ? { headers } : undefined
  );
  return res.data;
}

export async function removeUserMedia(kind) {
  const res = await API.delete(`/api/media/me/${kind}`);
  return res.data;
}
