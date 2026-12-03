import { createContext } from 'react';

export type ResultadoDoSalvar = void | boolean | Promise<unknown>;

/** O que o formulário de dentro conta ao painel. */
export interface FormRegistrado {
  dirty: boolean;
  saveLabel?: string;
  saveTestId?: string;
  saveDisabled?: boolean;
  /** O salvar do formulário; estável, chama sempre a versão atual. */
  onSave: () => ResultadoDoSalvar;
}

export interface PainelDoFormulario {
  formId: string;
  saving: boolean;
  registrar: (form: FormRegistrado | null) => void;
  salvar: () => void;
  /** Alteração não salva fora do formulário registrado (useDetailDirty). */
  marcarSujo: (chave: string, sujo: boolean) => void;
}

export const ContextoDoPainel = createContext<PainelDoFormulario | null>(null);
