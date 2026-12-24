import { bar, close, dialog, field, hits, status } from './SearchDialog.styles';

/** The search over the documentation. client/search.ts opens and fills it. */
export const SearchDialog = () => (
  <dialog className={dialog} aria-label="Search docs" data-search="">
    <div className={bar}>
      <input
        className={field}
        type="text"
        role="combobox"
        aria-label="Search docs"
        aria-autocomplete="list"
        aria-controls="search-hits"
        aria-expanded="false"
        autoCapitalize="off"
        autoComplete="off"
        autoCorrect="off"
        placeholder="Search docs"
        spellCheck={false}
      />
      <button
        className={close}
        type="button"
        data-search-close=""
        data-needs-js=""
      >
        Close
      </button>
    </div>
    <p className={status} role="status" />
    <div
      className={hits}
      id="search-hits"
      role="listbox"
      aria-label="Results"
      hidden
    />
  </dialog>
);
