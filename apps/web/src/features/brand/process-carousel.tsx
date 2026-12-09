"use client";

import Image from "next/image";
import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { FlorTrazo } from "./ornaments";
import styles from "./process-carousel.module.css";
import { processScenes } from "./process-scenes";

const swipeThreshold = 48;
const sceneCount = processScenes.length;
const toneClasses = {
  wine: "bg-brand-wine text-brand-pink",
  pink: "bg-brand-pink text-brand-wine",
  raspberry: "bg-brand-raspberry text-brand-cream",
};

function formatNumber(value: number) {
  return String(value).padStart(2, "0");
}

export function ProcessCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const gesture = useRef<{ id: number; x: number; y: number } | null>(null);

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
      aria-labelledby="process-title"
      aria-roledescription="carrusel"
      className="bg-brand-cream text-brand-wine"
    >
      <div className="mx-auto w-full max-w-6xl px-6 py-16 md:py-24">
        <p className="text-xs font-semibold tracking-[0.22em] text-brand-raspberry uppercase">
          Nuestro proceso
        </p>
        <h2 id="process-title" className="mt-3 mb-7 font-display text-4xl leading-tight sm:text-5xl">
          Así toma forma tu prenda
        </h2>

        <div
          className={`${styles.stage} bg-brand-wine`}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => { gesture.current = null; }}
        >
          {processScenes.map((scene, index) => (
            <div
              key={scene.id}
              className={`${styles.visual} ${toneClasses[scene.tone]}`}
              data-tone={scene.tone}
              data-active={index === activeIndex}
              aria-hidden={index !== activeIndex}
            >
              {scene.photo ? (
                <Image
                  src={scene.photo.src}
                  alt={scene.photo.alt}
                  fill
                  sizes="(min-width: 72rem) 69rem, calc(100vw - 3rem)"
                  className="object-cover"
                />
              ) : (
                <div className={styles.chapterArt} aria-hidden="true">
                  <span className={`${styles.chapterNumber} font-display`}>{formatNumber(index + 1)}</span>
                  <FlorTrazo className={styles.flower} />
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="grid items-start gap-5 border-b border-brand-wine/25 pt-5 pb-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-8">
          <div className="grid">
            {processScenes.map((scene, index) => (
              <div
                key={scene.id}
                className={styles.caption}
                data-active={index === activeIndex}
                aria-hidden={index !== activeIndex}
              >
                <h3 className="font-display text-3xl leading-tight sm:text-4xl">{scene.title}</h3>
                <p className="mt-2 max-w-xl text-sm leading-relaxed sm:text-base">{scene.description}</p>
              </div>
            ))}
          </div>

          <div role="group" aria-label="Controles del carrusel" className="flex items-center gap-3" onKeyDown={onKeyDown}>
            <CarouselButton direction={-1} onClick={() => move(-1)} />
            <span aria-hidden="true" className="text-sm font-semibold tabular-nums">
              {formatNumber(activeIndex + 1)} / {formatNumber(sceneCount)}
            </span>
            <CarouselButton direction={1} onClick={() => move(1)} />
          </div>
        </div>

        <p role="status" className="sr-only">
          Escena {activeIndex + 1} de {sceneCount}: {processScenes[activeIndex].title}
        </p>
      </div>
    </section>
  );
}

function CarouselButton({ direction, onClick }: { direction: -1 | 1; onClick: () => void }) {
  const previous = direction === -1;

  return (
    <button
      type="button"
      aria-label={previous ? "Escena anterior" : "Escena siguiente"}
      className="grid size-11 cursor-pointer place-items-center rounded-full border border-brand-wine transition-colors hover:bg-brand-wine hover:text-brand-cream focus-visible:outline-brand-wine"
      onClick={onClick}
    >
      <span aria-hidden="true">{previous ? "←" : "→"}</span>
    </button>
  );
}
