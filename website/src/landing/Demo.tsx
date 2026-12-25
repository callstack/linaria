import type { Sample } from '../types';

import { caption, demo, pane, press, tab, tabs } from './Demo.styles';

type PaneProps = {
  figure: number;
  file: string;
  label: string;
  /** Highlighted code. */
  html: string;
};

const Pane = ({ figure, file, label, html }: PaneProps) => (
  <figure className={pane}>
    <figcaption className={caption}>
      <i>Fig. {figure}</i>
      <b>{file}</b>
      <small>{label}</small>
    </figcaption>
    {/* It scrolls sideways when it is narrow, so the keyboard can reach it */}
    <pre tabIndex={0}>
      <code dangerouslySetInnerHTML={{ __html: html }} />
    </pre>
  </figure>
);

export const Demo = ({ samples }: { samples: Sample[] }) => (
  <div className={demo} data-tabs="">
    <div className={tabs} role="tablist" aria-label="Demo" data-needs-js="">
      {samples.map(({ id }, index) => (
        <button
          className={tab}
          type="button"
          role="tab"
          id={`tab-${id}`}
          aria-controls={`panel-${id}`}
          aria-selected={index === 0}
          tabIndex={index === 0 ? 0 : -1}
          data-needs-js=""
          key={id}
        >
          {id}
        </button>
      ))}
    </div>
    {samples.map((sample, index) => (
      <div
        role="tabpanel"
        id={`panel-${sample.id}`}
        aria-labelledby={`tab-${sample.id}`}
        hidden={index > 0}
        key={sample.id}
      >
        <Pane
          figure={1}
          file={sample.sourceFile}
          label="what you write"
          html={sample.sourceHtml}
        />
        <p className={press}>extracted at build time</p>
        <Pane
          figure={2}
          file={sample.cssFile}
          label="what the build emits"
          html={sample.cssHtml}
        />
        {/* Only a styled component has props to set the value from */}
        <p className={press}>
          {sample.id === 'styled'
            ? 'set from props at render'
            : 'set at render'}
        </p>
        <Pane
          figure={3}
          file="in the page"
          label="what the browser gets"
          html={sample.markupHtml}
        />
      </div>
    ))}
  </div>
);
