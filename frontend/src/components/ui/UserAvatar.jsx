import React, { useEffect, useState } from 'react';
import API from '../../services/api';

const avatarBlobCache = new Map();
const pendingFetches = new Map();

export function clearAvatarCache(userId = null) {
  if (userId === null || userId === undefined) {
    for (const url of avatarBlobCache.values()) {
      if (url) URL.revokeObjectURL(url);
    }
    avatarBlobCache.clear();
    pendingFetches.clear();
    return;
  }
  const prefix = `${userId}:`;
  for (const [key, url] of avatarBlobCache.entries()) {
    if (key.startsWith(prefix)) {
      if (url) URL.revokeObjectURL(url);
      avatarBlobCache.delete(key);
    }
  }
}

const SIZE_CLASSES = {
  xs: 'w-7 h-7 text-[11px] rounded-lg',
  sm: 'w-9 h-9 text-xs rounded-xl',
  md: 'w-11 h-11 text-sm rounded-xl',
  lg: 'w-14 h-14 text-lg rounded-2xl',
  xl: 'w-16 h-16 text-xl rounded-2xl',
};

const TONE_CLASSES = {
  navy: 'bg-[#12304A] text-white',
  teal: 'bg-[#0F766E] text-white',
  emerald: 'bg-emerald-700 text-white',
  slate: 'bg-slate-700 text-white',
};

function getInitials(name) {
  const cleaned = String(name || '')
    .replace(/^dr\.?\s+/i, '')
    .trim();
  if (!cleaned) return 'U';
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function UserAvatar({
  userId,
  name = 'User',
  hasAvatar = false,
  isPublicDoctor = false,
  version = 0,
  size = 'md',
  tone = 'navy',
  rounded = false,
  className = '',
}) {
  const [src, setSrc] = useState(null);

  useEffect(() => {
    let active = true;
    const numericId = Number(userId);
    if (!numericId || !hasAvatar) {
      setSrc(null);
      return undefined;
    }

    const hasToken = Boolean(localStorage.getItem('token'));
    if (!hasToken && !isPublicDoctor) {
      setSrc(null);
      return undefined;
    }

    const endpoint = isPublicDoctor
      ? `/api/media/public/doctors/${numericId}/avatar`
      : `/api/media/users/${numericId}/avatar`;
    const cacheKey = `${numericId}:${isPublicDoctor ? 'pub' : 'auth'}:${version}`;

    if (avatarBlobCache.has(cacheKey)) {
      setSrc(avatarBlobCache.get(cacheKey));
      return undefined;
    }

    let req = pendingFetches.get(cacheKey);
    if (!req) {
      req = API.get(endpoint, { responseType: 'blob' })
        .then((res) => {
          const url = URL.createObjectURL(res.data);
          avatarBlobCache.set(cacheKey, url);
          return url;
        })
        .catch(() => {
          avatarBlobCache.set(cacheKey, null);
          return null;
        })
        .finally(() => {
          pendingFetches.delete(cacheKey);
        });
      pendingFetches.set(cacheKey, req);
    }

    req.then((url) => {
      if (active) setSrc(url);
    });

    return () => {
      active = false;
    };
  }, [userId, hasAvatar, isPublicDoctor, version]);

  const shapeClass = rounded ? 'rounded-full' : '';
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;
  const toneClass = TONE_CLASSES[tone] || TONE_CLASSES.navy;

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={`${sizeClass} ${shapeClass} object-cover shrink-0 border border-[#CBD5E1] bg-white ${className}`}
      />
    );
  }

  return (
    <div
      aria-label={name}
      className={`${sizeClass} ${shapeClass} ${toneClass} font-extrabold flex items-center justify-center shrink-0 select-none ${className}`}
    >
      {getInitials(name)}
    </div>
  );
}

export default UserAvatar;
