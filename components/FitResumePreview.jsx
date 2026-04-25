"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import ResumePreview from "./ResumePreview";

function parsePx(value) {
  const number = Number.parseFloat(value);
  return Number.isFinite(number) ? number : 0;
}

function useMediaQuery(query) {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const media = window.matchMedia(query);

    const update = () => setMatches(media.matches);
    update();

    if (typeof media.addEventListener === "function") {
      media.addEventListener("change", update);
      return () => media.removeEventListener("change", update);
    }

    media.addListener(update);
    return () => media.removeListener(update);
  }, [query]);

  return matches;
}

export default function FitResumePreview({
  zoom = 1,
  capToFitOnMobile = true,
  mobileQuery = "(max-width: 767px)",
  onFitZoom,
  onZoomClamp,
  onPageCountChange,
  className = "",
  ...props
}) {
  const containerRef = useRef(null);
  const [fitZoom, setFitZoom] = useState(null);
  const isMobile = useMediaQuery(mobileQuery);

  useEffect(() => {
    const root = containerRef.current;
    if (!root || typeof window === "undefined") return;

    const measure = () => {
      const canvas = root.querySelector(".resume-canvas");
      const sheet = root.querySelector(".resume-sheet");
      if (!canvas || !sheet) return;

      const computed = window.getComputedStyle(canvas);
      const availableWidth =
        canvas.clientWidth - parsePx(computed.paddingLeft) - parsePx(computed.paddingRight);
      const sheetWidth = sheet.offsetWidth;

      if (!availableWidth || !sheetWidth) return;

      const nextFit = availableWidth / sheetWidth;
      if (!Number.isFinite(nextFit) || nextFit <= 0) return;

      setFitZoom(nextFit);
      onFitZoom?.(nextFit);

      const sheetHeight = sheet.offsetHeight;
      const a4Height = 1122;
      const pageCount = Math.ceil(sheetHeight / a4Height);
      onPageCountChange?.(pageCount);
    };

    const rafMeasure = () => window.requestAnimationFrame(measure);
    rafMeasure();

    let resizeObserver;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(rafMeasure);
      resizeObserver.observe(root);
    } else {
      window.addEventListener("resize", rafMeasure);
    }

    return () => {
      if (resizeObserver) resizeObserver.disconnect();
      else window.removeEventListener("resize", rafMeasure);
    };
  }, [onFitZoom, onPageCountChange, props.data, props.templateId, props.templateConfig]);

  const shouldCap = Boolean(capToFitOnMobile && isMobile && fitZoom);
  const effectiveZoom = useMemo(() => {
    if (!shouldCap) return zoom;
    return Math.min(zoom, fitZoom);
  }, [fitZoom, shouldCap, zoom]);

  useEffect(() => {
    if (!shouldCap) return;
    if (zoom <= fitZoom) return;
    onZoomClamp?.(fitZoom);
  }, [fitZoom, onZoomClamp, shouldCap, zoom]);

  const overflowClass = shouldCap ? "!overflow-x-hidden" : "";
  const nextClassName = `${className} ${overflowClass}`.trim();

  return (
    <div ref={containerRef}>
      <ResumePreview {...props} zoom={effectiveZoom} className={nextClassName} />
    </div>
  );
}
