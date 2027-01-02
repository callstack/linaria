---
'@linaria/atomic': patch
---

Replace invalid characters in the result of `variableNameSlug` with an underscore, as its documentation says. A slug such as `[componentName].[valueSlug]` produced `var(--Title.abc)`, which browsers reject, so the declaration was ignored.
