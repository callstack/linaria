---
'@linaria/atomic': patch
---

fix(atomic): keep `@font-face`, `@property`, `@function`, `@-webkit-keyframes` and other at-rules that only work as a whole in one piece, and keep the `@media` or `@supports` around `@keyframes`
