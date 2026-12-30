---
'@linaria/react': patch
---

Spread `html.elements.svg` into `allTagsSet` in `StyledProcessor` so SVG-only tags (such as `path`, `circle`, `rect`, and `g`) receive `propsAsIs: false`.
