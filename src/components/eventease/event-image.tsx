import { useEffect, useState, type ImgHTMLAttributes } from "react";

import { FALLBACK_EVENT_IMAGE, resolveEventImage } from "@/lib/event-data";

type EventImageProps = Omit<ImgHTMLAttributes<HTMLImageElement>, "src"> & { src: string | null | undefined };

/** Event/hero image that resolves legacy paths and swaps in a bundled fallback if the file fails to load. */
export function EventImage({ src, alt = "", onError, ...rest }: EventImageProps) {
  const resolved = resolveEventImage(src);
  const [current, setCurrent] = useState(resolved);

  useEffect(() => {
    setCurrent(resolved);
  }, [resolved]);

  return (
    <img
      {...rest}
      src={current}
      alt={alt}
      onError={(event) => {
        if (current !== FALLBACK_EVENT_IMAGE) setCurrent(FALLBACK_EVENT_IMAGE);
        onError?.(event);
      }}
    />
  );
}
