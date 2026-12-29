---
'@linaria/atomic': patch
---

Give longhands of `inset`, `container`, `contain-intrinsic-size` and the logical shorthands (`margin-inline`, `padding-block`, `border-inline`, …) a higher priority than their shorthand, as for the other properties. Before, `top` and `inset` had the same specificity, so the order of the rules in the generated CSS decided which one applied.
