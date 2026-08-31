"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { createPortal } from "react-dom";
import { useReducedMotion } from "framer-motion";
import { SurfaceImage } from "./surface-image";

type ImageQuality = "high" | "medium" | "low";

type ProductImageViewerProps = {
  alt: string;
  primary: string;
  detail?: string;
  gallery?: string[];
  imageQuality: ImageQuality;
  isLowResolution: boolean;
  priority?: boolean;
  sizes: string;
};

type Point = { x: number; y: number };

const clamp = (value: number, minimum: number, maximum: number) => Math.min(Math.max(value, minimum), maximum);
const distanceBetween = (first: Point, second: Point) => Math.hypot(second.x - first.x, second.y - first.y);
const uniqueImages = (images: Array<string | undefined>) => [...new Set(images.filter((image): image is string => Boolean(image)))];
const LIGHTBOX_TRANSITION_MS = 900;

function Icon({ name }: { name: "close" | "plus" | "minus" | "reset" | "previous" | "next" }) {
  const common = { fill: "none", stroke: "currentColor", strokeLinecap: "round" as const, strokeWidth: 1.5, viewBox: "0 0 24 24" };
  if (name === "close") return <svg aria-hidden="true" {...common}><path d="m6 6 12 12M18 6 6 18" /></svg>;
  if (name === "plus") return <svg aria-hidden="true" {...common}><path d="M12 5v14M5 12h14" /></svg>;
  if (name === "minus") return <svg aria-hidden="true" {...common}><path d="M5 12h14" /></svg>;
  if (name === "reset") return <svg aria-hidden="true" {...common}><path d="M19 8a8 8 0 1 0 1 5.1M19 4v4h-4" /></svg>;
  if (name === "previous") return <svg aria-hidden="true" {...common}><path d="m15 18-6-6 6-6" /></svg>;
  return <svg aria-hidden="true" {...common}><path d="m9 18 6-6-6-6" /></svg>;
}

export function ProductImageViewer({ alt, primary, detail, gallery = [], imageQuality, isLowResolution, priority = false, sizes }: ProductImageViewerProps) {
  const reduceMotion = useReducedMotion();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const imageAreaRef = useRef<HTMLDivElement>(null);
  const dragOrigin = useRef<{ point: Point; pan: Point } | null>(null);
  const swipeOrigin = useRef<Point | null>(null);
  const modalSwipeOrigin = useRef<Point | null>(null);
  const activePointers = useRef(new Map<number, Point>());
  const pinchOrigin = useRef<{ distance: number; zoom: number } | null>(null);
  const pinchActive = useRef(false);
  const swiped = useRef(false);
  const [isOpen, setIsOpen] = useState(false);
  const [hoverOrigin, setHoverOrigin] = useState("50% 50%");
  const [isHovering, setIsHovering] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState<Point>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [transition, setTransition] = useState<{ from: string; to: string; direction: 1 | -1 } | null>(null);
  const visibleImages = uniqueImages([primary, ...gallery]);
  const [selectedImage, setSelectedImage] = useState(primary);
  useEffect(() => {
    setSelectedImage((current) => visibleImages.includes(current) ? current : primary);
  }, [primary, gallery]);
  const selectAdjacentImage = (direction: number) => {
    if (visibleImages.length < 2) return;
    const currentIndex = Math.max(0, visibleImages.indexOf(selectedImage));
    setSelectedImage(visibleImages[(currentIndex + direction + visibleImages.length) % visibleImages.length]);
  };
  const maxZoom = imageQuality === "low" ? 2 : imageQuality === "medium" ? 3 : 4;
  const activeImage = visibleImages[activeIndex] ?? primary;
  const imageClass = "object-contain p-5 sm:p-8";

  const resetView = () => { setZoom(1); setPan({ x: 0, y: 0 }); };
  const close = () => { setIsOpen(false); resetView(); };
  const open = () => {
    setActiveIndex(Math.max(0, visibleImages.indexOf(selectedImage)));
    resetView();
    setIsOpen(true);
  };
  const changeImage = (direction: number) => {
    if (visibleImages.length < 2 || transition) return;
    const normalizedDirection: 1 | -1 = direction < 0 ? -1 : 1;
    const currentIndex = Math.max(0, activeIndex);
    const nextIndex = (currentIndex + direction + visibleImages.length) % visibleImages.length;
    if (reduceMotion) setActiveIndex(nextIndex);
    else setTransition({ from: visibleImages[currentIndex], to: visibleImages[nextIndex], direction: normalizedDirection });
    resetView();
  };
  useEffect(() => {
    if (!transition || reduceMotion) return;
    const timeout = window.setTimeout(() => {
      setActiveIndex((current) => {
        const nextIndex = visibleImages.indexOf(transition.to);
        return nextIndex >= 0 ? nextIndex : current;
      });
      setTransition(null);
    }, LIGHTBOX_TRANSITION_MS);
    return () => window.clearTimeout(timeout);
  }, [transition, reduceMotion]);
  const updateZoom = (amount: number) => {
    setZoom((current) => {
      const next = clamp(Number((current + amount).toFixed(2)), 1, maxZoom);
      if (next === 1) setPan({ x: 0, y: 0 });
      return next;
    });
  };

  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const timeout = window.setTimeout(() => dialogRef.current?.focus(), 0);
    return () => {
      window.clearTimeout(timeout);
      document.body.style.overflow = previousOverflow;
      triggerRef.current?.focus();
    };
  }, [isOpen]);

  const handleDialogKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") { event.preventDefault(); close(); return; }
    if (event.key === "+" || event.key === "=") { event.preventDefault(); updateZoom(0.25); return; }
    if (event.key === "-") { event.preventDefault(); updateZoom(-0.25); return; }
    if (event.key === "ArrowLeft" && visibleImages.length > 1) { event.preventDefault(); changeImage(-1); return; }
    if (event.key === "ArrowRight" && visibleImages.length > 1) { event.preventDefault(); changeImage(1); return; }
    if (event.key !== "Tab") return;
    const focusable = dialogRef.current?.querySelectorAll<HTMLElement>('button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])');
    if (!focusable?.length) return;
    const first = focusable[0], last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (transition) return;
    activePointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (activePointers.current.size >= 2) {
      const points = [...activePointers.current.values()];
      pinchOrigin.current = { distance: distanceBetween(points[0], points[1]), zoom };
      pinchActive.current = true;
      dragOrigin.current = null;
      modalSwipeOrigin.current = null;
      setIsDragging(false);
      event.currentTarget.setPointerCapture(event.pointerId);
      return;
    }
    if (zoom === 1) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragOrigin.current = { point: { x: event.clientX, y: event.clientY }, pan };
    setIsDragging(true);
  };
  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (activePointers.current.has(event.pointerId)) activePointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pinchActive.current && activePointers.current.size >= 2 && pinchOrigin.current) {
      const points = [...activePointers.current.values()];
      const nextZoom = clamp(pinchOrigin.current.zoom * distanceBetween(points[0], points[1]) / Math.max(pinchOrigin.current.distance, 1), 1, maxZoom);
      setZoom(nextZoom);
      if (nextZoom === 1) setPan({ x: 0, y: 0 });
      return;
    }
    if (!dragOrigin.current || !imageAreaRef.current) return;
    const rect = imageAreaRef.current.getBoundingClientRect();
    const maxX = (rect.width * (zoom - 1)) / 2, maxY = (rect.height * (zoom - 1)) / 2;
    setPan({ x: clamp(dragOrigin.current.pan.x + event.clientX - dragOrigin.current.point.x, -maxX, maxX), y: clamp(dragOrigin.current.pan.y + event.clientY - dragOrigin.current.point.y, -maxY, maxY) });
  };
  const finishDrag = () => { dragOrigin.current = null; setIsDragging(false); };
  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    activePointers.current.delete(event.pointerId);
    if (pinchActive.current) {
      if (activePointers.current.size < 2) { pinchActive.current = false; pinchOrigin.current = null; }
      finishDrag();
      modalSwipeOrigin.current = null;
      return;
    }
    finishDrag();
    const origin = modalSwipeOrigin.current;
    modalSwipeOrigin.current = null;
    if (!origin || transition || zoom > 1 || visibleImages.length < 2) return;
    const deltaX = event.clientX - origin.x, deltaY = event.clientY - origin.y;
    if (Math.abs(deltaX) < 48 || Math.abs(deltaX) <= Math.abs(deltaY)) return;
    changeImage(deltaX < 0 ? 1 : -1);
  };
  const handlePointerCancel = (event: PointerEvent<HTMLDivElement>) => {
    activePointers.current.delete(event.pointerId);
    pinchActive.current = false;
    pinchOrigin.current = null;
    modalSwipeOrigin.current = null;
    finishDrag();
  };

  return <>
    <div className={`relative aspect-[1.06] w-full overflow-hidden border border-black/[.08] bg-[#FFFFFF] ${isLowResolution ? "mx-auto max-w-[32rem]" : ""}`}>
      <button ref={triggerRef} type="button" aria-label="Open image viewer" onClick={() => { if (swiped.current) { swiped.current = false; return; } open(); }} onKeyDown={(event) => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          selectAdjacentImage(event.key === "ArrowLeft" ? -1 : 1);
        }
      }} onPointerDown={(event) => { swipeOrigin.current = { x: event.clientX, y: event.clientY }; }} onPointerUp={(event) => {
        const origin = swipeOrigin.current;
        swipeOrigin.current = null;
        if (!origin || visibleImages.length < 2) return;
        const deltaX = event.clientX - origin.x, deltaY = event.clientY - origin.y;
        if (Math.abs(deltaX) < 48 || Math.abs(deltaX) <= Math.abs(deltaY)) return;
        swiped.current = true;
        selectAdjacentImage(deltaX < 0 ? 1 : -1);
      }} onPointerCancel={() => { swipeOrigin.current = null; }} onPointerMove={(event) => {
        if (event.pointerType !== "mouse" || reduceMotion) return;
        const rect = event.currentTarget.getBoundingClientRect();
        setHoverOrigin(`${clamp(((event.clientX - rect.left) / rect.width) * 100, 0, 100)}% ${clamp(((event.clientY - rect.top) / rect.height) * 100, 0, 100)}%`);
        setIsHovering(true);
      }} onPointerLeave={() => { setIsHovering(false); swipeOrigin.current = null; }} style={{ touchAction: "pan-y" }} className="absolute inset-0 text-left outline-none focus-visible:ring-2 focus-visible:ring-[#314438] focus-visible:ring-inset md:cursor-zoom-in">
        <div className={reduceMotion ? "absolute inset-0" : "absolute inset-0 transition-transform duration-500 ease-out"} style={{ transform: isHovering ? "scale(1.2)" : "scale(1)", transformOrigin: hoverOrigin }}>
          <SurfaceImage key={selectedImage} alt={alt} className={imageClass} priority={priority && selectedImage === primary} sizes={sizes} src={selectedImage}/>
        </div>
      </button>
      {visibleImages.length > 1 && <>
        <button type="button" aria-label="Previous image" onClick={(event) => { event.stopPropagation(); selectAdjacentImage(-1); }} className="absolute left-3 top-1/2 z-10 grid size-11 -translate-y-1/2 place-items-center border border-[#202420]/20 bg-[#f8f4ea]/85 text-[#202420] transition-colors duration-200 hover:bg-[#f8f4ea] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#314438]"><Icon name="previous"/></button>
        <button type="button" aria-label="Next image" onClick={(event) => { event.stopPropagation(); selectAdjacentImage(1); }} className="absolute right-3 top-1/2 z-10 grid size-11 -translate-y-1/2 place-items-center border border-[#202420]/20 bg-[#f8f4ea]/85 text-[#202420] transition-colors duration-200 hover:bg-[#f8f4ea] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#314438]"><Icon name="next"/></button>
        <span aria-hidden="true" className="absolute bottom-3 right-3 z-10 bg-[#f8f4ea]/85 px-2 py-1 text-[.65rem] font-bold tracking-[.08em] text-[#202420]">{visibleImages.indexOf(selectedImage) + 1} / {visibleImages.length}</span>
      </>}
    </div>
    {visibleImages.length > 1 && <div aria-label="Product image gallery" className="mt-3 flex max-w-full gap-2 overflow-x-auto pb-1" role="list">
      {visibleImages.map((image, index) => <button aria-current={image === selectedImage ? "true" : undefined} aria-label={`${alt} image ${index + 1}${image === primary ? ", primary" : ""}`} className={`relative size-16 shrink-0 overflow-hidden border bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#314438] sm:size-20 ${image === selectedImage ? "border-[#314438]" : "border-black/[.12]"}`} key={image} onClick={() => setSelectedImage(image)} type="button"><SurfaceImage alt="" aria-hidden className="object-contain p-1" sizes="80px" src={image}/></button>)}
    </div>}
    {isOpen && createPortal(<div role="dialog" aria-modal="true" aria-label={alt} ref={dialogRef} tabIndex={-1} onKeyDown={handleDialogKeyDown} onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }} className="fixed inset-0 z-[300] flex items-center justify-center bg-[#101411]/[.92] px-4 py-5 text-[#f8f4ea] outline-none sm:px-8 sm:py-8">
      <div className="relative flex h-full w-full max-w-[112rem] flex-col">
        <div className="flex items-center justify-between gap-3 pb-4">
          <div className="flex gap-2">
            <Control disabled={zoom <= 1} label="Zoom out" onClick={() => updateZoom(-0.25)}><Icon name="minus"/></Control>
            <Control disabled={zoom >= maxZoom} label="Zoom in" onClick={() => updateZoom(0.25)}><Icon name="plus"/></Control>
            <Control disabled={zoom === 1 && pan.x === 0 && pan.y === 0} label="Reset image view" onClick={resetView}><Icon name="reset"/></Control>
          </div>
          <Control label="Close image viewer" onClick={close}><Icon name="close"/></Control>
        </div>
          <div ref={imageAreaRef} onPointerDown={(event) => { handlePointerDown(event); if (!transition && !pinchActive.current && zoom === 1) modalSwipeOrigin.current = { x: event.clientX, y: event.clientY }; }} onPointerMove={handlePointerMove} onPointerUp={handlePointerUp} onPointerCancel={handlePointerCancel} className={`relative min-h-0 w-full flex-1 overflow-hidden ${zoom > 1 ? (isDragging ? "cursor-grabbing" : "cursor-grab") : "cursor-default"}`} style={{ touchAction: "none" }}>
            {transition ? <>
              <div key={`outgoing-${transition.from}-${transition.to}`} className={`absolute inset-0 ${transition.direction === 1 ? "tileco-lightbox-slide-out-next" : "tileco-lightbox-slide-out-previous"}`}><SurfaceImage alt={alt} className="object-contain" priority={false} sizes="(max-width: 767px) 100vw, 92vw" src={transition.from}/></div>
              <div key={`incoming-${transition.from}-${transition.to}`} className={`absolute inset-0 ${transition.direction === 1 ? "tileco-lightbox-slide-in-next" : "tileco-lightbox-slide-in-previous"}`}><SurfaceImage alt={alt} className="object-contain" priority={false} sizes="(max-width: 767px) 100vw, 92vw" src={transition.to}/></div>
            </> : <div className="absolute inset-0" style={{ transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})` }}>
              <SurfaceImage key={activeImage} alt={alt} className="object-contain" priority={false} sizes="(max-width: 767px) 100vw, 92vw" src={activeImage}/>
            </div>}
          </div>
        {visibleImages.length > 1 && <div className="pointer-events-auto absolute inset-x-0 top-1/2 flex -translate-y-1/2 justify-between px-1 sm:px-3">
          <Control label="Previous image" onClick={() => changeImage(-1)}><Icon name="previous"/></Control>
          <Control label="Next image" onClick={() => changeImage(1)}><Icon name="next"/></Control>
        </div>}
        {visibleImages.length > 1 && <span aria-hidden="true" className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-[#101411]/70 px-2 py-1 text-[.68rem] font-bold tracking-[.1em] text-[#f8f4ea]">{activeIndex + 1} / {visibleImages.length}</span>}
      </div>
      <style>{`@keyframes tileco-lightbox-in-next{from{transform:translate3d(100%,0,0)}to{transform:translate3d(0,0,0)}}@keyframes tileco-lightbox-out-next{from{transform:translate3d(0,0,0)}to{transform:translate3d(-100%,0,0)}}@keyframes tileco-lightbox-in-previous{from{transform:translate3d(-100%,0,0)}to{transform:translate3d(0,0,0)}}@keyframes tileco-lightbox-out-previous{from{transform:translate3d(0,0,0)}to{transform:translate3d(100%,0,0)}}.tileco-lightbox-slide-in-next{animation:tileco-lightbox-in-next ${LIGHTBOX_TRANSITION_MS}ms cubic-bezier(0.22,1,0.36,1) both}.tileco-lightbox-slide-out-next{animation:tileco-lightbox-out-next ${LIGHTBOX_TRANSITION_MS}ms cubic-bezier(0.22,1,0.36,1) both}.tileco-lightbox-slide-in-previous{animation:tileco-lightbox-in-previous ${LIGHTBOX_TRANSITION_MS}ms cubic-bezier(0.22,1,0.36,1) both}.tileco-lightbox-slide-out-previous{animation:tileco-lightbox-out-previous ${LIGHTBOX_TRANSITION_MS}ms cubic-bezier(0.22,1,0.36,1) both}@media(prefers-reduced-motion:reduce){.tileco-lightbox-slide-in-next,.tileco-lightbox-slide-out-next,.tileco-lightbox-slide-in-previous,.tileco-lightbox-slide-out-previous{animation:none}}`}</style>
    </div>, document.body)}
  </>;
}

function Control({ children, disabled = false, label, onClick }: { children: React.ReactNode; disabled?: boolean; label: string; onClick: () => void }) {
  return <button type="button" aria-label={label} disabled={disabled} onClick={onClick} onMouseDown={(event) => event.stopPropagation()} className="grid size-11 cursor-pointer place-items-center border border-[#f8f4ea]/40 bg-[#101411]/30 text-[#f8f4ea] transition-colors duration-200 hover:bg-[#f8f4ea]/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f8f4ea] disabled:cursor-not-allowed disabled:opacity-35"><span className="size-5">{children}</span></button>;
}
