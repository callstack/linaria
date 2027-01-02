---
'@linaria/server': patch
---

Recognize vendor-prefixed keyframes in `collect`. By default the built CSS has `@-webkit-keyframes` next to each `@keyframes`, and the prefixed ones were put into the critical CSS of every page, also when no critical rule used the animation. Keyframes inside an at-rule without other rules, such as `@supports`, now stay in that at-rule and are no longer dropped when only other rules use them.
