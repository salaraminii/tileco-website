"use client";

import { useEffect, type RefObject } from "react";

const focusableSelector = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

type DrawerAccessibilityOptions = {
  closeButtonRef: RefObject<HTMLButtonElement | null>;
  onClose: () => void;
  overlayRef: RefObject<HTMLDivElement | null>;
  trigger: HTMLElement | null;
};

export function useDrawerAccessibility({ closeButtonRef, onClose, overlayRef, trigger }: DrawerAccessibilityOptions) {
  useEffect(() => {
    const overlay = overlayRef.current;
    if (!overlay) return;

    const previousOverflow = document.body.style.overflow;
    const background = Array.from(document.body.children).filter((element) => element !== overlay) as HTMLElement[];
    const previousState = background.map((element) => ({
      element,
      ariaHidden: element.getAttribute("aria-hidden"),
      inert: element.inert,
    }));

    document.body.style.overflow = "hidden";
    previousState.forEach(({ element }) => {
      element.inert = true;
      element.setAttribute("aria-hidden", "true");
    });

    const focusCloseButton = () => closeButtonRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab") return;
      const focusable = Array.from(overlay.querySelectorAll<HTMLElement>(focusableSelector));
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.setTimeout(focusCloseButton, 0);
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      previousState.forEach(({ element, ariaHidden, inert }) => {
        element.inert = inert;
        if (ariaHidden === null) element.removeAttribute("aria-hidden");
        else element.setAttribute("aria-hidden", ariaHidden);
      });
      window.removeEventListener("keydown", onKeyDown);
      window.setTimeout(() => trigger?.focus(), 0);
    };
  }, [closeButtonRef, onClose, overlayRef, trigger]);
}
