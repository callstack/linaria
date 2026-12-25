import { cx } from '@linaria/core';

import { CONTENT_ID } from '../components/SkipLink';
import { skipTarget } from '../components/SkipLink.styles';
import type { Doc, MenuGroup } from '../types';

import {
  article,
  aside,
  close,
  codeBlock,
  copy,
  crumb,
  docs,
  drawer,
  edit,
  label,
  menu,
  nested,
  pager,
  side,
  title,
  toc,
} from './DocPage.styles';
import { prose } from './prose.styles';

type Props = { doc: Doc; groups: MenuGroup[]; editUrl: string };

/** The drawer button of the header is a link to this id. */
export const MENU_ID = 'docs-menu';

const Menu = ({ groups }: Pick<Props, 'groups'>) => (
  <nav className={menu} aria-label="Documentation">
    {groups.map((group) => (
      <div key={group.title}>
        <p className={label}>{group.title}</p>
        <ul>
          {group.items.map((item) => (
            <li key={item.path}>
              <a
                href={item.path}
                aria-current={item.current ? 'page' : undefined}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    ))}
  </nav>
);

// The button is outside of <pre>, so it stays in place when the code scrolls.
// The code is escaped, so the first </pre> is the end of the block.
const withCopyButtons = (html: string) =>
  html.replace(
    /<pre\b.*?<\/pre>/gs,
    (block) =>
      `<div class="${codeBlock}">${block}<button class="${copy}" type="button" aria-live="polite" data-copy="" data-needs-js="">Copy</button></div>`
  );

export const DocPage = ({ doc, groups, editUrl }: Props) => {
  const contents = doc.headings.filter(({ depth }) => depth <= 3);
  return (
    <>
      <div className={docs}>
        <div className={side}>
          <Menu groups={groups} />
        </div>

        <article
          className={cx(article, skipTarget)}
          id={CONTENT_ID}
          tabIndex={-1}
        >
          <p className={crumb}>
            {doc.group} <span aria-hidden="true">/</span> {doc.label}
          </p>
          <h1 className={title} id={doc.titleId}>
            {doc.title}
          </h1>
          <div
            className={prose}
            dangerouslySetInnerHTML={{ __html: withCopyButtons(doc.html) }}
          />
          <nav className={pager} aria-label="Previous and next">
            {doc.prev && (
              <a href={doc.prev.path} rel="prev">
                <small>Previous</small>
                {doc.prev.label}
              </a>
            )}
            {doc.next && (
              <a href={doc.next.path} rel="next">
                <small>Next</small>
                {doc.next.label}
              </a>
            )}
          </nav>
        </article>

        <div className={aside}>
          {contents.length > 0 && (
            <nav className={toc} aria-label="On this page" data-toc="">
              <p className={label}>On this page</p>
              <ul>
                {contents.map(({ depth, id, text }) => (
                  <li key={id} className={depth === 3 ? nested : undefined}>
                    <a href={`#${id}`}>{text}</a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
          <a className={edit} href={editUrl}>
            Edit this page on GitHub
          </a>
        </div>
      </div>

      {/* Open in the HTML: without JavaScript it is the menu at the foot of a
          narrow page. client/drawer.ts closes it and opens it as a drawer. */}
      <dialog
        className={drawer}
        id={MENU_ID}
        aria-label="Documentation menu"
        data-drawer=""
        open
      >
        <button
          className={close}
          type="button"
          data-drawer-close=""
          data-needs-js=""
        >
          Close
        </button>
        <Menu groups={groups} />
      </dialog>
    </>
  );
};
