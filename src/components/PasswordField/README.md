# PasswordField

Campo de senha com botão de olho (IRIS-426). Começa escondida; volta a esconder ao enviar o formulário e ao sair da tela
(o campo é desmontado). O botão se chama "Mostrar senha" ou "Ocultar senha" e funciona pelo teclado.

Props: as do `TextField`, menos `type`, `multiline`, `showCount` e `inputMode`.

| data-testid | Onde |
| --- | --- |
| `{base}` | input |
| `{parte}-visibility-button` | botão de olho |
| `{parte}-error` / `{parte}-hint` | mensagem |

`{parte}` é o id sem o sufixo `-input` (`testIdParte`): `iris-login-password-input` → `iris-login-password-visibility-button`.
