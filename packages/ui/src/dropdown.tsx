'use client';

import { cn } from '@retouch-flow/utils';
import {
  type ReactNode,
  type ReactElement,
  type MouseEvent as ReactMouseEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
  cloneElement,
  isValidElement,
} from 'react';

export type DropdownMenuItem = {
  key: string;
  label: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
  danger?: boolean;
  href?: string;
  onSelect?: () => void;
};

export type DropdownMenuDivider = {
  key: string;
  type: 'divider';
};

export type DropdownMenuItemType = DropdownMenuItem | DropdownMenuDivider;

export interface DropdownProps {
  /** Menu items to display */
  items: DropdownMenuItemType[];
  /** Trigger element - receives onClick handler */
  children: ReactElement<{
    onClick?: (e: ReactMouseEvent) => void;
    className?: string;
  }>;
  /** Dropdown placement */
  placement?: 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end';
  /** Additional class for the wrapper */
  className?: string;
  /** Additional class for the menu */
  menuClassName?: string;
  /** Close menu when an item is selected */
  closeOnSelect?: boolean;
  /** Custom link component for href items */
  linkComponent?: React.ComponentType<{
    href: string;
    onClick?: () => void;
    className?: string;
    children?: ReactNode;
  }>;
}

function isDropdownDivider(
  item: DropdownMenuItemType
): item is DropdownMenuDivider {
  return 'type' in item && item.type === 'divider';
}

export function Dropdown({
  items,
  children,
  placement = 'bottom-end',
  className,
  menuClassName,
  closeOnSelect = true,
  linkComponent: LinkComponent,
}: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const toggle = useCallback(() => setIsOpen((prev) => !prev), []);
  const close = useCallback(() => setIsOpen(false), []);

  // Close on click outside
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current?.contains(event.target as Node)) return;
      close();
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        close();
      }
    };

    document.addEventListener('click', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('click', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, close]);

  const handleItemClick = (item: DropdownMenuItem) => {
    if (item.disabled) return;
    if (closeOnSelect) {
      close();
    }
    item.onSelect?.();
  };

  const trigger = (() => {
    if (!isValidElement(children)) {
      return (
        <div
          onClick={(e) => {
            e.stopPropagation();
            toggle();
          }}
        >
          {children}
        </div>
      );
    }

    return cloneElement(children, {
      onClick: (e: ReactMouseEvent) => {
        e.stopPropagation();
        children.props.onClick?.(e);
        toggle();
      },
    });
  })();

  const placementClasses = {
    'bottom-start': 'top-full left-0 mt-2',
    'bottom-end': 'top-full right-0 mt-2',
    'top-start': 'bottom-full left-0 mb-2',
    'top-end': 'bottom-full right-0 mb-2',
  };

  return (
    <div ref={containerRef} className={cn('relative', className)}>
      {trigger}
      {isOpen && (
        <div
          className={cn(
            'absolute z-50 w-48 rounded-lg border border-base-300 bg-base-100 py-1 shadow-lg',
            placementClasses[placement],
            menuClassName
          )}
          role="menu"
        >
          {items.map((item) => {
            if (isDropdownDivider(item)) {
              return (
                <div
                  key={item.key}
                  className="my-1 border-t border-base-300"
                  role="separator"
                />
              );
            }

            const itemClassName = cn(
              'flex w-full items-center gap-2 px-4 py-2 text-sm transition-colors',
              'hover:bg-base-200',
              item.danger && 'text-error',
              item.disabled && 'cursor-not-allowed opacity-50'
            );

            // If it has an href and LinkComponent is provided
            if (item.href && LinkComponent) {
              return (
                <LinkComponent
                  key={item.key}
                  href={item.href}
                  onClick={() => {
                    if (closeOnSelect) close();
                    item.onSelect?.();
                  }}
                  className={itemClassName}
                >
                  {item.icon && <span className="h-4 w-4">{item.icon}</span>}
                  {item.label}
                </LinkComponent>
              );
            }

            // If it has an href but no LinkComponent, use a regular anchor
            if (item.href) {
              return (
                <a
                  key={item.key}
                  href={item.href}
                  onClick={() => {
                    if (closeOnSelect) close();
                    item.onSelect?.();
                  }}
                  className={itemClassName}
                  role="menuitem"
                >
                  {item.icon && <span className="h-4 w-4">{item.icon}</span>}
                  {item.label}
                </a>
              );
            }

            // Regular button item
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => handleItemClick(item)}
                className={itemClassName}
                role="menuitem"
                disabled={item.disabled}
              >
                {item.icon && <span className="h-4 w-4">{item.icon}</span>}
                {item.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Dropdown;
