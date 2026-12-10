# AppTopbar

Barra de cima do painel (sticky): busca global (Ctrl K / ⌘ K; ignora maiúsculas, acento e espaço extra; 2 caracteres; 300 ms; ↑ ↓ escolhem o resultado, Enter abre, Esc fecha; abrir um resultado fecha a lista; no celular o campo não mostra o atalho), sino com contador, botão claro/escuro e avatar com menu.

Props: `onSearch(term)`, `results` (`{ id, label, hint?, href?, onSelect? }[]`), `alerts`, `alertsHref`/`onAlerts`, `dark`, `onToggleTheme`, `user`, `userMenu` (`{ id, label, href?, onSelect? }[]`), `brand` (logo só no celular).
data-testid: `-search-input`, `-alerts-link|button`, `-alerts-count`, `-theme-button`, `-user-button`, `-{id}-result-link|button`, `-{id}-link|button` (menu da conta).

Item de `userMenu` com `disabled` aparece desativado.
