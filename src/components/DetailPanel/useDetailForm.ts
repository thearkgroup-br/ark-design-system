import { useCallback, useContext, useId, useLayoutEffect, useRef, type FormEvent } from 'react';
import { ContextoDoPainel, type ResultadoDoSalvar } from './contexto';

export interface DetailFormOptions {
  /** Salva o formulário. Promise resolvida é sucesso; `false` é campo inválido; erro lançado vira o Alert do painel. */
  onSave: () => ResultadoDoSalvar;
  /** Há alteração não salva. */
  dirty?: boolean;
  /** Texto do botão principal do rodapé. */
  saveLabel?: string;
  /** data-testid do botão principal, quando o formulário já tem o seu. */
  saveTestId?: string;
  /** Nada a salvar ainda (ou formulário incompleto): o botão fica desativado e o Enter não envia. */
  saveDisabled?: boolean;
}

export interface DetailForm {
  /** Espalhar no `<form>` do formulário: liga o botão do rodapé e o Enter ao salvar. */
  formProps: { id: string; noValidate: true; onSubmit: (evento: FormEvent) => void };
  saving: boolean;
}

/**
 * Liga um formulário (que continua dono dos campos, das validações e do próprio `<form>`) ao DetailPanel em volta:
 * o painel ganha o rodapé "Cancelar" e "Salvar alterações", o spinner, o Alert de erro, a guarda de alteração
 * não salva e o toast. Fora de um painel, o `<form>` só chama o `onSave`.
 */
export function useDetailForm({ onSave, dirty = false, saveLabel, saveTestId, saveDisabled }: DetailFormOptions): DetailForm {
  const painel = useContext(ContextoDoPainel);
  const idProprio = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const salvarAtual = useRef(onSave);
  useLayoutEffect(() => {
    salvarAtual.current = onSave;
  });
  const salvarSempreAtual = useCallback(() => salvarAtual.current(), []);
  const registrar = painel?.registrar;
  useLayoutEffect(() => {
    registrar?.({ dirty, saveLabel, saveTestId, saveDisabled, onSave: salvarSempreAtual });
  }, [registrar, dirty, saveLabel, saveTestId, saveDisabled, salvarSempreAtual]);
  // Layout effect: ao trocar de formulário, a saída do antigo roda antes de o novo se registrar.
  useLayoutEffect(() => () => registrar?.(null), [registrar]);

  return {
    formProps: {
      id: painel?.formId ?? `ak-form-${idProprio}`,
      noValidate: true,
      onSubmit: (evento) => {
        evento.preventDefault();
        if (saveDisabled) return;
        if (painel) painel.salvar();
        else void salvarAtual.current();
      },
    },
    saving: painel?.saving ?? false,
  };
}
