---
'@linaria/server': patch
---

`collect` keeps the order of cascade layers. `@layer a, b;` statements go to `critical` instead of `other`, and `critical` names the layers whose rules are all in `other`. Before, critical CSS could load the layers in another order, so the wrong layer won, also after `other` was loaded.
