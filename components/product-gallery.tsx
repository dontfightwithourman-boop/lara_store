"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Close, Play, Zoom } from "@/components/icons";
import { useShop } from "@/components/shop-provider";

export interface GalleryVideo {
  src: string;
  poster: string;
}

export function ProductGallery({
  images,
  name,
  video,
}: {
  images: string[];
  name: string;
  video?: GalleryVideo;
}) {
  const { chrome } = useShop();
  const [active, setActive] = useState(0);
  const [origin, setOrigin] = useState("50% 50%");
  const [zoomed, setZoomed] = useState(false);
  const [lightbox, setLightbox] = useState(false);

  const videoIndex = video ? images.length : -1;
  const showingVideo = active === videoIndex;

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightbox(false);
    };
    window.addEventListener("keydown", onKey);
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = original;
    };
  }, [lightbox]);

  return (
    <div className="grid gap-4 lg:grid-cols-[76px_1fr]">
      <div className="order-2 flex gap-2 overflow-x-auto no-scrollbar lg:order-1 lg:flex-col lg:overflow-visible">
        {images.map((image, index) => (
          <button
            key={image + index}
            type="button"
            onClick={() => setActive(index)}
            aria-label={`${chrome.pdp.viewImage} ${index + 1}`}
            aria-pressed={active === index}
            className={`group relative aspect-square w-[68px] shrink-0 overflow-hidden border bg-surface transition-colors lg:w-full ${
              active === index ? "border-signal" : "border-line-soft hover:border-line"
            }`}
          >
            <Image
              src={image}
              alt=""
              fill
              sizes="76px"
              className="object-cover transition-transform duration-700 group-hover:scale-110"
            />
          </button>
        ))}
        {video && (
          <button
            type="button"
            onClick={() => setActive(videoIndex)}
            aria-label={chrome.pdp.playFilm}
            aria-pressed={showingVideo}
            className={`relative flex aspect-square w-[68px] shrink-0 items-center justify-center border bg-surface transition-colors lg:w-full ${
              showingVideo ? "border-signal" : "border-line-soft hover:border-line"
            }`}
          >
            <Image src={video.poster} alt="" fill sizes="76px" className="object-cover opacity-50" />
            <Play className="relative h-4 w-4 text-white" />
          </button>
        )}
      </div>

      <div className="order-1 lg:order-2">
        <div
          className="group relative aspect-[4/5] overflow-hidden border border-line-soft bg-surface"
          onMouseMove={(event) => {
            const rect = event.currentTarget.getBoundingClientRect();
            const x = ((event.clientX - rect.left) / rect.width) * 100;
            const y = ((event.clientY - rect.top) / rect.height) * 100;
            setOrigin(`${x}% ${y}%`);
          }}
          onMouseLeave={() => setZoomed(false)}
        >
          {showingVideo && video ? (
            <video
              key={video.src}
              src={video.src}
              poster={video.poster}
              controls
              autoPlay
              muted
              loop
              playsInline
              className="h-full w-full object-cover"
            />
          ) : (
            <button
              type="button"
              onClick={() => setLightbox(true)}
              onMouseEnter={() => setZoomed(true)}
              data-cursor="product"
              data-cursor-label={chrome.pdp.viewImage}
              className="absolute inset-0 h-full w-full cursor-zoom-in"
              aria-label={chrome.pdp.openLarge}
            >
              <Image
                src={images[active] ?? images[0]}
                alt={`${name} — ${active + 1}`}
                fill
                priority
                sizes="(min-width: 1024px) 48vw, 100vw"
                className="object-cover transition-transform duration-500 ease-out"
                style={{ transform: zoomed ? "scale(1.7)" : "scale(1)", transformOrigin: origin }}
              />
            </button>
          )}

          <span className="pointer-events-none absolute end-4 bottom-4 flex items-center gap-1.5 border border-white/15 bg-black/55 px-2.5 py-1.5 text-[10px] text-white/75 backdrop-blur">
            <Zoom className="h-3.5 w-3.5" />
            {chrome.pdp.zoom}
          </span>
        </div>
      </div>

      {lightbox && (
        <div className="fixed inset-0 z-[80] flex flex-col bg-black/95 backdrop-blur-md">
          <div className="flex items-center justify-between px-5 py-4">
            <p className="text-[11px] text-white/50">{name}</p>
            <button
              type="button"
              onClick={() => setLightbox(false)}
              className="flex h-9 w-9 items-center justify-center border border-white/20 text-white/70 transition-colors hover:text-white"
              aria-label={chrome.pdp.closeLarge}
            >
              <Close className="h-4 w-4" />
            </button>
          </div>
          <div className="relative flex-1">
            <Image
              src={images[active] ?? images[0]}
              alt={name}
              fill
              sizes="100vw"
              className="object-contain p-4 md:p-10"
            />
          </div>
        </div>
      )}
    </div>
  );
}
