# FileField

Escolha de um arquivo, com rótulo sempre visível, nome do arquivo escolhido e dica ou erro abaixo.

**Textos**
- O rótulo diz o que escolher ("Arquivo CSV"). Formatos e tamanho máximo vão na `hint`.
- Erro diz como resolver: "O arquivo passa de 5 MB. Escolha um menor."

**Regras**
- O componente não valida tipo nem tamanho: quem usa confere no `onChange` e passa o `error`.
- O controle é o `<input type="file">` nativo, transparente sobre o desenho: Tab chega nele, Enter e Espaço abrem o seletor, e o nome escolhido o descreve (`aria-describedby`).
- Um arquivo por vez.

## API

| Prop | Tipo | Observação |
| --- | --- | --- |
| `id` | `string` | obrigatório; base de `{id}-name`, `{id}-hint` e `{id}-error` |
| `label` | `string` | obrigatório |
| `hint`, `error` | `string` | o erro substitui a dica |
| `optional` | `boolean` | mostra "(opcional)" |
| `accept`, `disabled`, `required`, `name` | | repassados ao input |
| `onChange` | | recebe o evento; o arquivo está em `e.target.files?.[0]` |
| `ref` | | aponta para o input |

## data-testid

| Parte | data-testid (com `zenno-import-file-input`) |
| --- | --- |
| Input | `zenno-import-file-input` |
| Nome do arquivo | `zenno-import-file-name` |
| Mensagem de erro | `zenno-import-file-error` |
| Dica | `zenno-import-file-hint` |
