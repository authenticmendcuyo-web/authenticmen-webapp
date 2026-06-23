'use client';

import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';

// ── Lightweight dropdown — replaces @/components/ui/dropdown-menu ─────────────

type DropdownCtx = {
  open: boolean;
  close: () => void;
  anchorRef: React.RefObject<HTMLDivElement | null>;
  contentRef: React.RefObject<HTMLDivElement | null>;
};
const Ctx = React.createContext<DropdownCtx>({
  open: false, close: () => {}, anchorRef: { current: null }, contentRef: { current: null },
});

export function DropdownMenu({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handler(e: MouseEvent) {
      const target = e.target as Node;
      // The menu may be portaled outside `ref`, so check both.
      const insideAnchor  = ref.current?.contains(target);
      const insideContent = contentRef.current?.contains(target);
      if (!insideAnchor && !insideContent) setOpen(false);
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  return (
    <Ctx.Provider value={{ open, close: () => setOpen(false), anchorRef: ref, contentRef }}>
      <div ref={ref} className="relative">
        {React.Children.map(children, child => {
          if (!React.isValidElement(child)) return child;
          if ((child.type as { displayName?: string }).displayName === 'DropdownMenuTrigger') {
            return React.cloneElement(child as React.ReactElement<{ onClick?: () => void }>, {
              onClick: () => setOpen(o => !o),
            });
          }
          return child;
        })}
      </div>
    </Ctx.Provider>
  );
}

export function DropdownMenuTrigger({
  children,
  asChild,
  onClick,
}: {
  children: React.ReactNode;
  asChild?: boolean;
  onClick?: () => void;
}) {
  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children as React.ReactElement<{ onClick?: () => void }>, { onClick });
  }
  return <button onClick={onClick}>{children}</button>;
}
DropdownMenuTrigger.displayName = 'DropdownMenuTrigger';

export function DropdownMenuContent({
  children,
  align = 'end',
  side = 'bottom',
  portal = false,
  className = '',
}: {
  children: React.ReactNode;
  align?: 'start' | 'end';
  side?: 'top' | 'bottom' | 'left' | 'right';
  /** Render in a fixed-positioned portal so the menu isn't clipped by an
   *  overflow container (e.g. a scrollable table). */
  portal?: boolean;
  className?: string;
}) {
  const { open, anchorRef, contentRef } = React.useContext(Ctx);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);

  useLayoutEffect(() => {
    if (!open || !portal || !anchorRef.current) return;
    function place() {
      const r = anchorRef.current!.getBoundingClientRect();
      // Anchor the menu's top-right to the trigger's bottom-right by default.
      setPos({ top: r.bottom + 4, left: align === 'end' ? r.right : r.left });
    }
    place();
    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);
    return () => {
      window.removeEventListener('scroll', place, true);
      window.removeEventListener('resize', place);
    };
  }, [open, portal, align, anchorRef]);

  if (!open) return null;

  const menuCls = `bg-white rounded-xl border border-stone-200 shadow-lg py-1 min-w-[13rem] ${className}`;

  if (portal && typeof document !== 'undefined') {
    if (!pos) return null;
    return createPortal(
      <div
        ref={contentRef}
        className={`fixed z-[200] ${align === 'end' ? '-translate-x-full' : ''} ${menuCls}`}
        style={{ top: pos.top, left: pos.left }}
      >
        {children}
      </div>,
      document.body,
    );
  }

  const alignCls = align === 'end' ? 'right-0' : 'left-0';
  const sideCls  = side === 'top' ? 'bottom-full mb-1' : 'top-full mt-1';
  const leftCls  = side === 'right' ? 'left-full ml-1 top-0' : '';

  return (
    <div ref={contentRef} className={`absolute z-[200] ${alignCls} ${leftCls || sideCls} ${menuCls}`}>
      {children}
    </div>
  );
}

export function DropdownMenuItem({
  children,
  onClick,
  disabled,
  className = '',
}: {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
}) {
  const { close } = React.useContext(Ctx);
  return (
    <button
      onClick={() => { if (!disabled) { onClick?.(); close(); } }}
      disabled={disabled}
      className={`w-full flex items-center px-3 py-2 text-sm text-stone-700 hover:bg-stone-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
    >
      {children}
    </button>
  );
}

export function DropdownMenuSeparator() {
  return <hr className="my-1 border-stone-100" />;
}
