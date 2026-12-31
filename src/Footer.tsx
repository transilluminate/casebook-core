/** The foot of every page: where its small print is. */
import { Fragment } from 'preact';

export type FooterLink = readonly [words: string, href: string];

export function Footer({ links }: { links: readonly FooterLink[] }) {
  return (
    <footer class="site-footer">
      {/* The second click of a double click may land here if the page has just become shorter: it is not for a link. */}
      <p onClick={(e) => e.detail > 1 && e.preventDefault()}>
        {links.map(([words, href], i) => (
          <Fragment key={href}>
            {i > 0 && <span aria-hidden="true"> · </span>}
            <a href={href}>{words}</a>
          </Fragment>
        ))}
      </p>
    </footer>
  );
}
