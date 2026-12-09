"use client";

import Image from "next/image";
import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { BrandMark } from "./brand-mark";
import styles from "./landing-carousel.module.css";
import { landingPhotos } from "./landing-photos";

const swipeThreshold = 48;
const sceneCount = landingPhotos.length + 1;

function formatNumber(value: number) {
  return String(value).padStart(2, "0");
}

export function LandingCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const gesture = useRef<{ id: number; x: number; y: number } | null>(null);
  const activeTitle = landingPhotos[activeIndex - 1]?.title ?? "Margret Ayala";

  function move(direction: -1 | 1) {
    setActiveIndex((index) => (index + direction + sceneCount) % sceneCount);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      move(event.key === "ArrowLeft" ? -1 : 1);
    }
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.isPrimary && event.pointerType !== "mouse") {
      gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    }
  }

  function onPointerUp(event: PointerEvent<HTMLDivElement>) {
    const start = gesture.current;
    if (start?.id !== event.pointerId) return;
    gesture.current = null;

    const distanceX = event.clientX - start.x;
    const distanceY = event.clientY - start.y;
    if (Math.abs(distanceX) >= swipeThreshold && Math.abs(distanceX) > Math.abs(distanceY)) {
      move(distanceX < 0 ? 1 : -1);
    }
  }

  return (
    <section
      id="inicio"
      aria-label="Portada de Margret Ayala"
      aria-roledescription="carrusel"
      className={`${styles.stage} scroll-mt-24 bg-brand-wine text-brand-cream`}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => { gesture.current = null; }}
    >
      <div
        className={`${styles.visual} grid place-items-center bg-brand-wine px-6`}
        data-active={activeIndex === 0}
        aria-hidden={activeIndex !== 0}
      >
        <BrandMark
          variant="imagotipo"
          preload
          className="hidden h-auto w-[clamp(32rem,38vw,34rem)] md:block"
        />
        <BrandMark
          variant="monograma"
          className="h-auto w-[min(20rem,calc(100vw-3rem))] md:hidden"
        />
      </div>
      {landingPhotos.map((photo, index) => (
        <div
          key={photo.id}
          className={`${styles.visual} ${styles.photo} bg-brand-wine`}
          data-active={index + 1 === activeIndex}
          aria-hidden={index + 1 !== activeIndex}
        >
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            unoptimized
            className="object-cover"
            style={{ objectPosition: photo.position }}
          />
        </div>
      ))}

      <div className={styles.overlay}>
        {landingPhotos.map((photo, index) => (
          <div
            key={photo.id}
            className={styles.caption}
            data-active={index + 1 === activeIndex}
            aria-hidden={index + 1 !== activeIndex}
            inert={index + 1 !== activeIndex}
          >
            <p className="editorial-type text-3xl leading-tight sm:text-5xl">{photo.title}</p>
            <a href={photo.source} className="mt-1 inline-block text-xs font-semibold underline underline-offset-4 focus-visible:outline-brand-cream">
              Foto de referencia · Pexels
            </a>
          </div>
        ))}
        <div role="group" aria-label="Controles del carrusel" className={styles.controls} onKeyDown={onKeyDown}>
          <CarouselButton direction={-1} onClick={() => move(-1)} />
          <span aria-hidden="true" className="text-sm font-semibold tabular-nums">
            {formatNumber(activeIndex + 1)} / {formatNumber(sceneCount)}
          </span>
          <CarouselButton direction={1} onClick={() => move(1)} />
        </div>
      </div>
      <p role="status" className="sr-only">
        Escena {activeIndex + 1} de {sceneCount}: {activeTitle}
      </p>
    </section>
  );
}

function CarouselButton({ direction, onClick }: { direction: -1 | 1; onClick: () => void }) {
  const previous = direction === -1;

  return (
    <button
      type="button"
      aria-label={previous ? "Escena anterior" : "Escena siguiente"}
      className="grid size-11 cursor-pointer place-items-center rounded-full border border-brand-cream/65 transition-colors hover:bg-brand-cream hover:text-brand-wine focus-visible:outline-brand-cream"
      onClick={onClick}
    >
      <span aria-hidden="true">{previous ? "←" : "→"}</span>
    </button>
  );
}
