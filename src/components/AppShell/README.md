# AppShell

Casca do painel (Zenno, Somma): menu lateral fixo de 264 px com rolagem própria, barra de cima fixa, de ponta a ponta, e conteúdo que rola separado embaixo dela (máx. 1240 px, padding 28 px). Abaixo de 860 px o menu vira a barra de baixo com 4 itens e "Mais", que abre o menu inteiro em sheet (`MenuSheet`).

```tsx
<AppShell brand="zenno" groups={GRUPOS} active="products" onNavigate={ir}
  orgSwitcher={<OrgSwitcher .../>} navFooter={<p>Íris conectada · último evento há 2 min</p>}
  topbar={<AppTopbar .../>} mobileItems={['overview','alerts','schedule','products']}>
  <PageHeader .../>
</AppShell>
```

Props: `brand`, `groups` (`NavGroup[]`: `{ id, label, items: NavItem[] }`, itens com `href` são `<a>`), `active`, `onNavigate`, `mobileItems`, `storageKey`, `orgSwitcher`, `navFooter`, `topbar`, `children`.
data-testid: raiz; `-nav`, `-tabbar`, `-menu`, `-content`.
