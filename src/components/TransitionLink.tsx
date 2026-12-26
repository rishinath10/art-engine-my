import type { MouseEvent } from 'react';
import { Link, useHref, useLocation, useNavigate, type LinkProps } from 'react-router-dom';
import { useTransition } from '../context/TransitionContext';

/**
 * A Link that changes the page behind the curtain.
 */
export function TransitionLink({ to, onClick, children, ...rest }: LinkProps) {
  const navigate = useNavigate();
  const run = useTransition();
  const here = useHref(useLocation().pathname);
  const there = useHref(to);

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    // let the browser handle modified clicks (new tab, etc.)
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    // no curtain for a link to the page we are on
    if (there.replace(/\/$/, '') === here.replace(/\/$/, '')) return;
    e.preventDefault();
    run(() => navigate(to));
  };

  return (
    <Link to={to} onClick={handleClick} {...rest}>
      {children}
    </Link>
  );
}
