'use client';

import React, { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Check, ChevronDown, Search } from 'lucide-react';

export interface CustomSelectOption {
  value: string;
  label: string;
  description?: string;
}

interface CustomSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: CustomSelectOption[];
  placeholder?: string;
  disabled?: boolean;
  id?: string;
  ariaLabel?: string;
  className?: string;
  size?: 'xs' | 'sm' | 'md';
  searchable?: boolean;
  searchPlaceholder?: string;
}

export function CustomSelect({
  value,
  onChange,
  options,
  placeholder = 'Select an option',
  disabled = false,
  id,
  ariaLabel,
  className = '',
  size = 'md',
  searchable,
  searchPlaceholder = 'Search options...',
}: CustomSelectProps) {
  const generatedId = useId();
  const controlId = id || generatedId;
  const listboxId = `${controlId}-listbox`;

  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);
  const [menuStyle, setMenuStyle] = useState<{
    top: number;
    left: number;
    width: number;
    placement: 'bottom' | 'top';
    maxHeight: number;
  }>({
    top: 0,
    left: 0,
    width: 240,
    placement: 'bottom',
    maxHeight: 260,
  });

  const showSearch = searchable ?? options.length > 12;

  const filteredOptions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (o) =>
        o.label.toLowerCase().includes(q) ||
        o.value.toLowerCase().includes(q) ||
        (o.description && o.description.toLowerCase().includes(q))
    );
  }, [options, searchQuery]);

  const selectedOption = useMemo(
    () => options.find((o) => o.value === value),
    [options, value]
  );

  const updateMenuPosition = () => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const viewportWidth = window.innerWidth;
    const spaceBelow = viewportHeight - rect.bottom - 12;
    const spaceAbove = rect.top - 12;
    const preferredMax = 280;

    const openUpward = spaceBelow < 180 && spaceAbove > spaceBelow;
    const maxHeight = Math.max(
      140,
      Math.min(preferredMax, openUpward ? spaceAbove : spaceBelow)
    );

    const minMenuWidth = Math.max(rect.width, size === 'xs' ? 160 : 200);
    const clampedWidth = Math.min(minMenuWidth, viewportWidth - 24);
    const left = Math.min(
      Math.max(12, rect.left),
      Math.max(12, viewportWidth - clampedWidth - 12)
    );

    setMenuStyle({
      top: openUpward ? rect.top - 6 : rect.bottom + 6,
      left,
      width: clampedWidth,
      placement: openUpward ? 'top' : 'bottom',
      maxHeight,
    });
  };

  const openMenu = () => {
    if (disabled) return;
    setSearchQuery('');
    const idx = options.findIndex((o) => o.value === value);
    setHighlightedIndex(idx >= 0 ? idx : 0);
    updateMenuPosition();
    setOpen(true);
  };

  const closeMenu = () => {
    setOpen(false);
    setSearchQuery('');
  };

  useEffect(() => {
    if (!open) return;

    if (showSearch) {
      requestAnimationFrame(() => {
        searchInputRef.current?.focus();
      });
    }

    const handleScrollOrResize = () => updateMenuPosition();
    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        menuRef.current?.contains(target)
      ) {
        return;
      }
      closeMenu();
    };

    window.addEventListener('resize', handleScrollOrResize);
    window.addEventListener('scroll', handleScrollOrResize, true);
    document.addEventListener('mousedown', handlePointerDown);

    return () => {
      window.removeEventListener('resize', handleScrollOrResize);
      window.removeEventListener('scroll', handleScrollOrResize, true);
      document.removeEventListener('mousedown', handlePointerDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!open || highlightedIndex < 0) return;
    const activeEl = menuRef.current?.querySelector(
      `[data-option-index="${highlightedIndex}"]`
    ) as HTMLElement | null;
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [highlightedIndex, open]);

  const handleSelect = (optionValue: string) => {
    onChange(optionValue);
    closeMenu();
    requestAnimationFrame(() => triggerRef.current?.focus());
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;

    if (!open) {
      if (
        e.key === 'Enter' ||
        e.key === ' ' ||
        e.key === 'ArrowDown' ||
        e.key === 'ArrowUp'
      ) {
        e.preventDefault();
        openMenu();
      }
      return;
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      closeMenu();
      triggerRef.current?.focus();
      return;
    }

    if (e.key === 'Tab') {
      closeMenu();
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        filteredOptions.length === 0 ? -1 : (prev + 1) % filteredOptions.length
      );
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        filteredOptions.length === 0
          ? -1
          : prev <= 0
          ? filteredOptions.length - 1
          : prev - 1
      );
      return;
    }

    if (e.key === 'Home') {
      e.preventDefault();
      if (filteredOptions.length > 0) setHighlightedIndex(0);
      return;
    }

    if (e.key === 'End') {
      e.preventDefault();
      if (filteredOptions.length > 0) setHighlightedIndex(filteredOptions.length - 1);
      return;
    }

    if (e.key === 'Enter' && highlightedIndex >= 0 && filteredOptions[highlightedIndex]) {
      e.preventDefault();
      handleSelect(filteredOptions[highlightedIndex].value);
    }
  };

  const sizeClasses =
    size === 'xs'
      ? 'px-2.5 py-1.5 min-h-[34px] text-[12px] rounded-lg'
      : size === 'sm'
      ? 'px-3 py-2 min-h-[40px] text-[13px] rounded-xl'
      : 'px-3.5 py-2.5 min-h-[44px] text-[14px] sm:text-[15px] rounded-xl';

  const dropdownPortal =
    mounted &&
    createPortal(
      <AnimatePresence>
        {open && (
          <motion.div
            ref={menuRef}
            id={listboxId}
            role="listbox"
            aria-label={ariaLabel || placeholder}
            initial={{
              opacity: 0,
              y: menuStyle.placement === 'top' ? 6 : -6,
              scale: 0.985,
            }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{
              opacity: 0,
              y: menuStyle.placement === 'top' ? 4 : -4,
              scale: 0.985,
            }}
            transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
            style={{
              position: 'fixed',
              top: menuStyle.placement === 'top' ? undefined : menuStyle.top,
              bottom:
                menuStyle.placement === 'top'
                  ? `calc(100vh - ${menuStyle.top}px)`
                  : undefined,
              left: menuStyle.left,
              width: menuStyle.width,
              zIndex: 80,
            }}
            onKeyDown={handleKeyDown}
            className="bg-white border border-slate-200 rounded-xl shadow-[0_14px_36px_-8px_rgba(15,31,61,0.18)] overflow-hidden font-sans"
          >
            {showSearch && (
              <div className="p-2 border-b border-slate-100 bg-slate-50/70">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setHighlightedIndex(0);
                    }}
                    placeholder={searchPlaceholder}
                    className="w-full pl-8 pr-2.5 py-1.5 text-[13px] font-normal bg-white border border-slate-200 rounded-lg text-[#0F1F3D] placeholder:text-slate-400 focus:outline-none focus:border-[#01A039]"
                  />
                </div>
              </div>
            )}

            <div
              className="overflow-y-auto p-1.5 space-y-0.5"
              style={{ maxHeight: `${menuStyle.maxHeight}px` }}
            >
              {filteredOptions.length === 0 ? (
                <div className="px-3 py-4 text-center text-[13px] text-slate-500">
                  No matching options
                </div>
              ) : (
                filteredOptions.map((option, idx) => {
                  const isSelected = option.value === value;
                  const isHighlighted = idx === highlightedIndex;
                  return (
                    <button
                      key={`${option.value}-${idx}`}
                      type="button"
                      role="option"
                      data-option-index={idx}
                      aria-selected={isSelected}
                      onMouseEnter={() => setHighlightedIndex(idx)}
                      onClick={() => handleSelect(option.value)}
                      className={`w-full text-left px-3 py-2 min-h-[38px] rounded-lg flex items-center justify-between gap-2.5 transition-colors duration-100 ${
                        isSelected
                          ? 'bg-[#01A039] text-white font-semibold shadow-xs'
                          : isHighlighted
                          ? 'bg-[#F1FAF4] text-[#053317] font-medium'
                          : 'text-[#0F1F3D] hover:bg-[#F1FAF4] hover:text-[#053317] font-normal'
                      }`}
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block text-[13px] sm:text-[14px] leading-snug truncate">
                          {option.label}
                        </span>
                        {option.description && (
                          <span
                            className={`block text-[11px] leading-snug truncate mt-0.5 ${
                              isSelected ? 'text-white/85' : 'text-slate-500'
                            }`}
                          >
                            {option.description}
                          </span>
                        )}
                      </span>
                      {isSelected && <Check className="w-4 h-4 shrink-0 text-white" />}
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>,
      document.body
    );

  return (
    <div className={`relative ${className}`}>
      <button
        ref={triggerRef}
        id={controlId}
        type="button"
        disabled={disabled}
        role="combobox"
        aria-controls={listboxId}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={ariaLabel}
        onClick={() => (open ? closeMenu() : openMenu())}
        onKeyDown={handleKeyDown}
        className={`w-full flex items-center justify-between gap-2 text-left bg-white border font-sans transition-all duration-150 shadow-2xs ${sizeClasses} ${
          disabled
            ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
            : open
            ? 'border-[#01A039] ring-2 ring-[#01A039]/15 text-[#0F1F3D]'
            : 'border-slate-300 text-[#0F1F3D] hover:border-[#01A039] focus-visible:border-[#01A039]'
        }`}
      >
        <span
          className={`truncate font-normal ${
            selectedOption ? 'text-[#0F1F3D]' : 'text-slate-400'
          }`}
        >
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          className={`w-4 h-4 shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180 text-[#01A039]' : 'text-slate-400'
          }`}
        />
      </button>

      {dropdownPortal}
    </div>
  );
}
