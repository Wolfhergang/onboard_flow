import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type DependencyList,
  type RefObject,
} from 'react';

/**
 * Shared behaviour of the dropdown menus (MultiSelect, SearchSelect): the menu is portaled to <body>
 * with fixed positioning so it overflows any scrolling/clipping container (tables, cards, modals),
 * opens upwards when there's no room below, and closes on a click outside the anchor and the menu.
 *
 * `deps` re-place the menu when its height may change (search query, option count).
 * `focusRef` (e.g. the search box) gets focus once the menu is placed: `autoFocus` can't do it,
 * because the menu is still hidden for measuring when it mounts.
 */
export function useDropdownMenu(
  open: boolean,
  onClose: () => void,
  deps: DependencyList,
  focusRef?: RefObject<HTMLElement | null>,
) {
  const anchorRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [menuStyle, setMenuStyle] = useState<CSSProperties>();
  const onCloseRef = useRef(onClose);
  useLayoutEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!anchorRef.current?.contains(t) && !menuRef.current?.contains(t)) onCloseRef.current();
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [open]);

  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const r = anchorRef.current?.getBoundingClientRect();
      if (!r) return;
      const menuH = menuRef.current?.offsetHeight ?? 0;
      const below = window.innerHeight - r.bottom;
      const up = below < menuH + 8 && r.top > below;
      setMenuStyle({
        position: 'fixed',
        left: r.left,
        width: r.width,
        ...(up ? { bottom: window.innerHeight - r.top + 4 } : { top: r.bottom + 4 }),
      });
    };
    place();
    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);
    return () => {
      window.removeEventListener('scroll', place, true);
      window.removeEventListener('resize', place);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, ...deps]);

  const placed = open && Boolean(menuStyle);
  useEffect(() => {
    if (placed) focusRef?.current?.focus();
  }, [placed, focusRef]);

  /** Until the first placement the menu is rendered hidden, so it can be measured without a flash. */
  const style = menuStyle ?? ({ position: 'fixed', visibility: 'hidden' } as CSSProperties);
  return { anchorRef, menuRef, menuStyle: style };
}
