import { useEffect, useState } from 'react';
import api from '../services/api';

interface SecureImageProps {
  src?: string | null;
  alt: string;
  className?: string;
}

/**
 * Hiển thị ảnh bảo vệ (yêu cầu Bearer token) từ `/api/v1/uploads/...`.
 * Tự động tương thích ngược với ảnh `data:image/...` hoặc URL `http(s)://` cũ.
 */
export default function SecureImage({ src, alt, className }: SecureImageProps) {
  const [resolvedUrl, setResolvedUrl] = useState<string>('');
  const [error, setError] = useState(false);

  useEffect(() => {
    setError(false);
    if (!src) {
      setResolvedUrl('');
      return;
    }

    if (!src.startsWith('/api/v1/uploads/')) {
      setResolvedUrl(src);
      return;
    }

    let cancelled = false;
    let objectUrl = '';

    api
      .get(src, { responseType: 'blob' })
      .then((res) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(res.data);
        setResolvedUrl(objectUrl);
      })
      .catch(() => {
        if (!cancelled) {
          setError(true);
          setResolvedUrl('');
        }
      });

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [src]);

  if (error) {
    return (
      <span className="text-[11px] text-rose-500 font-medium px-2 text-center">
        Không thể tải ảnh
      </span>
    );
  }
  if (!resolvedUrl) {
    return <span className="text-[11px] text-slate-400">Đang tải...</span>;
  }
  return <img src={resolvedUrl} alt={alt} className={className} />;
}
