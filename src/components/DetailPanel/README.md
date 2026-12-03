# DetailPanel

Painel de detalhe à direita (440 px, rolagem própria; tela cheia abaixo de 860 px). A lista continua visível. Cabeçalho com código, nome, badge e Fechar; abas; conteúdo (formulário) em `children`; rodapé fixo com "Cancelar" e "Salvar alterações". Esc fecha; com `dirty`, pergunta "Descartar alterações?".

Props: `open`, `code`, `title`, `badge`, `tabs` (`{ id, label }[]`), `tab`, `onTabChange`, `dirty`, `onClose`, `onSave`, `saving`, `saveLabel`, `cancelLabel`.
data-testid: `-code`, `-title`, `-{id}-tab`, `-close-button`, `-cancel-button`, `-save-button`, `-discard-dialog`, `-keep-editing-button`, `-discard-button`.
