# DetailPanel

Painel de detalhe à direita (440 px, rolagem própria; tela cheia abaixo de 860 px). A lista continua visível. Cabeçalho com código, nome, badge e Fechar; abas; conteúdo em `children`; rodapé fixo.

## Alteração sem rodapé

`useDetailDirty(dirty)` é para o conteúdo que salva pelos próprios botões (uma contagem, preços digitados): o painel guarda a saída sem criar rodapé.

## Modos

| `mode`           | O que mostra                                                                                      |
| ---------------- | ------------------------------------------------------------------------------------------------- |
| `edit` (padrão)  | o formulário; rodapé "Cancelar" e "Salvar alterações"                                             |
| `create`         | painel vazio: sem código, badge e abas; título "Cadastrar <thing>" e botão "Salvar <thing>"       |
| `read`           | a leitura; com `onEdit`, rodapé com "Editar"                                                      |

O rodapé de salvar só aparece quando há o que salvar: um formulário ligado pelo `useDetailForm` ou a prop `onSave`.

## Formulário em children

O formulário continua dono dos campos, das validações e do próprio `<form>`:

```tsx
function Formulario() {
  const painel = useDetailForm({ onSave: salvar, dirty, saveLabel: 'Salvar alterações', saveDisabled: !valido });
  return <form {...painel.formProps}>{campos}</form>;
}

<DetailPanel open={aberto} title="Shampoo" itemKey={id} onClose={fechar} successMessage="Produto salvo">
  <Formulario />
</DetailPanel>
```

`onSave` devolve:
- Promise resolvida: sucesso. O painel mostra o toast, chama `onSaved` e segue o `afterSave` (`close`, padrão; `read`, que chama `onModeChange('read')`; ou `stay`);
- `false`: há campo inválido. O erro fica no próprio campo (`error` do TextField, Select etc.);
- erro lançado: a mensagem vira um Alert dentro do painel (`ak` `Alert` com `tone="danger"`).

Enquanto salva, o botão mostra o spinner e um segundo envio (clique ou Enter) é ignorado. Sem `useDetailForm`, a prop `onSave` funciona igual; devolvendo nada, quem usa controla `saving` e `error`.

Mantenha o `DetailPanel` montado e controle com `open`: o toast continua depois de fechar.

## Alteração não salva

Com `dirty` (ou o `dirty` do formulário), Esc, Fechar e Cancelar perguntam "Descartar alterações?" ("Sim, descartar" ou "Continuar editando"); recarregar ou fechar a aba pede confirmação ao navegador. Para trocar de linha ou sair da tela, passe `leaveRequest={{ proceed, stay }}` com o bloqueio do roteador (no React Router, `useBlocker`) e use `onDirtyChange` para saber quando bloquear. `onDirtyChange(false)` é chamado antes de o painel fechar por sucesso ou descarte.

`itemKey` identifica o item aberto: ao mudar, o erro do anterior some e a resposta atrasada dele é ignorada.

## Props

`open`, `code`, `title`, `badge`, `tabs` (`{ id, label }[]`), `tab`, `onTabChange`, `mode`, `onModeChange`, `thing`, `itemKey`, `dirty`, `onDirtyChange`, `onClose`, `leaveRequest`, `onSave`, `saving`, `error`, `afterSave`, `onSaved`, `successMessage`, `onEdit`, `editLabel`, `saveLabel`, `cancelLabel`.

data-testid: `-code`, `-title`, `-{id}-tab`, `-close-button`, `-cancel-button`, `-save-button` (ou o `saveTestId` do formulário), `-edit-button`, `-error-alert`, `-toast`, `-discard-dialog`, `-keep-editing-button`, `-discard-button`.
