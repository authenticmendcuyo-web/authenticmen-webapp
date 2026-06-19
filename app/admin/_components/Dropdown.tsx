'use client';

import React, { useState, useRef, useEffect } from 'react';

// ── Lightweight dropdown — replaces @/components/ui/dropdown-menu ─────────────

type DropdownCtx = { open: boolean; close: () => void };
const Ctx = React.createContext<DropdownCtx>({ open: false, close: () => {} });

export function DropdownMenu({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  return (
    <Ctx.Provider value={{ open, close: () => setOpen(false) }}>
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
  className = '',
}: {
  children: React.ReactNode;
  align?: 'start' | 'end';
  side?: 'top' | 'bottom' | 'left' | 'right';
  className?: string;
}) {
  const { open } = React.useContext(Ctx);
  if (!open) return null;

  const alignCls = align === 'end' ? 'right-0' : 'left-0';
  const sideCls  = side === 'top' ? 'bottom-full mb-1' : 'top-full mt-1';
  const leftCls  = side === 'right' ? 'left-full ml-1 top-0' : '';

  return (
    <div className={`absolute z-[200] bg-white rounded-xl border border-stone-200 shadow-lg py-1 min-w-[13rem] ${alignCls} ${leftCls || sideCls} ${className}`}>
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
