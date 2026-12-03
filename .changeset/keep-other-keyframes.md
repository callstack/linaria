---
'@linaria/server': patch
---

`collect` keeps keyframes that no critical rule uses, and top-level at-rules without rules (`@import`, `@property`, `@counter-style`…), in `other` instead of dropping them.
