---
'@linaria/atomic': patch
'@linaria/react': patch
---

Keep a component that is defined inside the `styled` call. `styled((props) => <b {...props} />)` and `styled(function Title(props) { … })` were compiled to `styled(() => {})`, so the component rendered nothing. Such a component now runs, so a `css` or `styled` call inside it throws an error.
