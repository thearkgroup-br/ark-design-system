import { useCallback, useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { haSobreposicao } from '../../utils/useOverlay';
import { testIdParte, type TestIdProps } from '../../utils';
import { Alert } from '../Alert/Alert';
import { Button } from '../Button/Button';
import { Dialog } from '../Dialog/Dialog';
import { IconButton } from '../IconButton/IconButton';
import { Toast } from '../Toast/Toast';
import { ContextoDoPainel, type FormRegistrado, type PainelDoFormulario, type ResultadoDoSalvar } from './contexto';

export interface DetailTab {
  /** Chave fixa em inglês (vira parte do data-testid: `{base}-{id}-tab`). */
  id: string;
  label: string;
}

/** `read` só lê, `edit` altera o item, `create` é o painel vazio de cadastro. */
export type DetailMode = 'read' | 'edit' | 'create';

/** Alguém quer sair da tela ou trocar de linha (o bloqueio do roteador, por exemplo). */
export interface LeaveRequest {
  /** "Sim, descartar": segue para onde ia. */
  proceed: () => void;
  /** "Continuar editando": fica. */
  stay: () => void;
}

export interface DetailPanelProps extends TestIdProps {
  /** Aberto. Fechado não desenha o painel (mas o toast de "Salvo" continua). */
  open: boolean;
  /** Código do item ("PRD-0042"). */
  code?: string;
  /** Nome do item. No modo `create`, sem título vira "Cadastrar <thing>". */
  title?: string;
  /** Situação em Badge, sempre com palavra. */
  badge?: ReactNode;
  /** Abas: "Dados" e as que o domínio pedir. Sem abas, só o conteúdo. */
  tabs?: DetailTab[];
  tab?: string;
  onTabChange?: (id: string) => void;
  mode?: DetailMode;
  onModeChange?: (mode: 'read') => void;
  /** O que se cadastra ("produto"): título "Cadastrar produto" e botão "Salvar produto". */
  thing?: string;
  /** Identidade do item aberto. Mudou: o erro e a resposta atrasada do item anterior não valem mais. */
  itemKey?: string;
  /** Há alteração não salva (ou o formulário diz pelo `useDetailForm`). */
  dirty?: boolean;
  onDirtyChange?: (dirty: boolean) => void;
  /** Fecha o painel (X, Esc, Cancelar). Com alteração, só depois de a pessoa confirmar o descarte. */
  onClose: () => void;
  /** Pedido de saída vindo de fora (trocar de linha, sair da tela): com ele, o painel pergunta. */
  leaveRequest?: LeaveRequest | null;
  /**
   * Salvar. Devolvendo uma Promise, o painel cuida do spinner, do duplo envio, do erro e do sucesso
   * (`false` é campo inválido). Sem Promise, quem usa controla com `saving` e `error`.
   */
  onSave?: () => ResultadoDoSalvar;
  saving?: boolean;
  /** Erro do servidor: Alert dentro do painel. */
  error?: string | null;
  /** O que acontece quando salva: fecha, volta para a leitura ou fica como está. */
  afterSave?: 'close' | 'read' | 'stay';
  onSaved?: (resultado: unknown) => void;
  /** Texto do toast de sucesso. */
  successMessage?: string;
  /** No modo `read`, mostra o botão "Editar". */
  onEdit?: () => void;
  editLabel?: string;
  saveLabel?: string;
  cancelLabel?: string;
  /** Conteúdo: a leitura ou o formulário. */
  children?: ReactNode;
}

const LARGURA_DO_PAINEL = 440;
const ERRO_PADRAO = 'Não foi possível salvar. Tente de novo.';

const ehPromessa = (valor: unknown): valor is Promise<unknown> => typeof (valor as { then?: unknown } | null)?.then === 'function';

/**
 * Painel de detalhe à direita (440 px, rolagem própria; a lista continua visível). No celular abre em tela cheia.
 * Cabeçalho com código, nome, situação e Fechar; abas; conteúdo; rodapé fixo com Cancelar e Salvar alterações.
 * Esc, Fechar, Cancelar e `leaveRequest` com alteração não salva perguntam "Descartar alterações?".
 * O formulário de dentro se liga pelo `useDetailForm`. O data-testid vai no painel; ganha `-close-button`,
 * `-cancel-button`, `-save-button`, `-edit-button`, `-error-alert`, `-toast`, `-{aba}-tab` e `-discard-dialog`.
 * Dentro do AppShell, o conteúdo abre espaço para o painel (classe `ak-shell-painel` no `.ak-shell`).
 */
export function DetailPanel({
  open,
  code,
  title,
  badge,
  tabs,
  tab,
  onTabChange,
  mode = 'edit',
  onModeChange,
  thing,
  itemKey,
  dirty,
  onDirtyChange,
  onClose,
  leaveRequest,
  onSave,
  saving,
  error,
  afterSave = 'close',
  onSaved,
  successMessage = 'Salvo',
  onEdit,
  editLabel = 'Editar',
  saveLabel,
  cancelLabel = 'Cancelar',
  children,
  'data-testid': testId,
}: DetailPanelProps) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const painel = useRef<HTMLElement>(null);
  const [form, setForm] = useState<FormRegistrado | null>(null);
  const [confirmando, setConfirmando] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [falha, setFalha] = useState<string | null>(null);
  const [aviso, setAviso] = useState<{ texto: string; vez: number } | null>(null);
  const [avulsos, setAvulsos] = useState<string[]>([]);
  const criando = mode === 'create';
  const sujo = Boolean(dirty || form?.dirty || avulsos.length > 0);
  const ocupado = Boolean(saving) || enviando;
  const erro = error ?? falha;
  const salvarDoFormulario = useRef<(() => ResultadoDoSalvar) | null>(null);
  // Cada item aberto é uma "vez": a resposta que chega depois de trocar de item não mexe no novo.
  const vez = useRef(0);
  const trava = useRef(false);

  // Outro item, ou painel fechado: nada do anterior fica na tela.
  const identidade = `${open}:${itemKey ?? ''}`;
  const [anterior, setAnterior] = useState(identidade);
  if (anterior !== identidade) {
    setAnterior(identidade);
    setFalha(null);
    setEnviando(false);
    setConfirmando(false);
  }
  useEffect(() => {
    vez.current += 1;
    trava.current = false;
  }, [identidade]);
  useEffect(() => () => void (vez.current += 1), []);

  const avisarSujo = useRef(onDirtyChange);
  const atual = useRef({ onSave, onSaved, onClose, onModeChange, afterSave, successMessage, saving });
  useEffect(() => {
    avisarSujo.current = onDirtyChange;
    atual.current = { onSave, onSaved, onClose, onModeChange, afterSave, successMessage, saving };
  });
  useEffect(() => {
    avisarSujo.current?.(open && sujo);
  }, [open, sujo]);

  const salvar = useCallback(() => {
    if (trava.current || atual.current.saving) return;
    const acao = salvarDoFormulario.current ?? atual.current.onSave;
    if (!acao) return;
    setFalha(null);
    const minha = vez.current;
    const falhou = (e: unknown) => {
      if (vez.current !== minha) return;
      trava.current = false;
      setEnviando(false);
      setFalha(e instanceof Error && e.message ? e.message : ERRO_PADRAO);
    };
    let resposta: ResultadoDoSalvar;
    try {
      resposta = acao();
    } catch (e) {
      falhou(e);
      return;
    }
    if (!ehPromessa(resposta)) return;
    trava.current = true;
    setEnviando(true);
    resposta.then((resultado) => {
      if (vez.current !== minha) return;
      trava.current = false;
      setEnviando(false);
      if (resultado === false) return;
      const agora = atual.current;
      setAviso((a) => ({ texto: agora.successMessage, vez: (a?.vez ?? 0) + 1 }));
      // Salvo é limpo: quem bloqueia a saída precisa saber antes de o painel fechar.
      avisarSujo.current?.(false);
      agora.onSaved?.(resultado);
      if (agora.afterSave === 'close') agora.onClose();
      else if (agora.afterSave === 'read') agora.onModeChange?.('read');
    }, falhou);
  }, []);

  const registrar = useCallback((novo: FormRegistrado | null) => {
    salvarDoFormulario.current = novo?.onSave ?? null;
    setForm(novo);
  }, []);
  const marcarSujo = useCallback((chave: string, marcado: boolean) => {
    setAvulsos((antes) => (marcado ? [...antes.filter((c) => c !== chave), chave] : antes.filter((c) => c !== chave)));
  }, []);
  const contexto = useMemo<PainelDoFormulario>(
    () => ({ formId: `${id}-form`, saving: ocupado, registrar, salvar, marcarSujo }),
    [id, ocupado, registrar, salvar, marcarSujo],
  );

  const pedirFechar = () => (sujo ? setConfirmando(true) : onClose());
  const pedir = useRef(pedirFechar);
  useEffect(() => {
    pedir.current = pedirFechar;
  });
  // Descartar vale só enquanto há alteração: sem ela, a pergunta não fica pendurada.
  const perguntando = open && sujo && (confirmando || Boolean(leaveRequest));
  const continuar = () => {
    setConfirmando(false);
    leaveRequest?.stay();
  };
  const descartar = () => {
    setConfirmando(false);
    avisarSujo.current?.(false);
    if (leaveRequest) leaveRequest.proceed();
    else onClose();
  };
  // Pedido de saída sem nada a perder segue direto.
  useEffect(() => {
    if (leaveRequest && !(open && sujo)) leaveRequest.proceed();
  }, [leaveRequest, open, sujo]);

  // Recarregar ou fechar a aba com alteração: o navegador pergunta.
  useEffect(() => {
    if (!open || !sujo) return;
    const aoSair = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', aoSair);
    return () => window.removeEventListener('beforeunload', aoSair);
  }, [open, sujo]);

  useEffect(() => {
    if (!open) return;
    const antes = document.activeElement as HTMLElement | null;
    painel.current?.focus();
    const shell = painel.current?.closest<HTMLElement>('.ak-shell');
    shell?.classList.add('ak-shell-painel');
    // A largura da barra de rolagem do conteúdo fica livre à direita do painel; ela pode aparecer depois (a lista carrega).
    const rolagem = shell?.querySelector<HTMLElement>('.ak-shell-main');
    const medir = () => shell?.style.setProperty('--ak-scrollbar', `${rolagem ? rolagem.offsetWidth - rolagem.clientWidth : 0}px`);
    medir();
    const conteudo = shell?.querySelector('.ak-shell-content');
    const observador = conteudo && typeof ResizeObserver !== 'undefined' ? new ResizeObserver(medir) : null;
    if (conteudo) observador?.observe(conteudo);
    return () => {
      observador?.disconnect();
      shell?.classList.remove('ak-shell-painel');
      if (antes && document.contains(antes)) antes.focus();
    };
  }, [open]);

  useEffect(() => {
    if (!open || perguntando) return;
    const aoTecla = (e: KeyboardEvent) => {
      // Com um Dialog ou BottomSheet por cima, o Esc é dele.
      if (e.key === 'Escape' && !e.defaultPrevented && !haSobreposicao()) pedir.current();
    };
    document.addEventListener('keydown', aoTecla);
    return () => document.removeEventListener('keydown', aoTecla);
  }, [open, perguntando]);

  const toast = aviso && (
    <div className="ak-detail-toast">
      <Toast key={aviso.vez} onClose={() => setAviso(null)} data-testid={testIdParte(testId, 'toast')}>
        {aviso.texto}
      </Toast>
    </div>
  );

  const abaAtual = tab ?? tabs?.[0]?.id;
  const titulo = title ?? (criando ? `Cadastrar ${thing ?? 'item'}` : '');
  const podeSalvar = mode !== 'read' && Boolean(form || onSave);
  const textoDoSalvar = form?.saveLabel ?? saveLabel ?? (criando && thing ? `Salvar ${thing}` : 'Salvar alterações');
  const podeEditar = mode === 'read' && Boolean(onEdit);

  return (
    <>
      {open && (
        <aside ref={painel} className="ak-detail" aria-labelledby={`${id}-title`} tabIndex={-1} data-testid={testId} style={{ '--ak-detail-w': `${LARGURA_DO_PAINEL}px` } as CSSProperties}>
          <header className="ak-detail-head">
            <div className="ak-detail-id">
              {code && !criando && (
                <p className="ak-detail-code" data-testid={testIdParte(testId, 'code')}>
                  {code}
                </p>
              )}
              <h2 className="ak-detail-title" id={`${id}-title`} data-testid={testIdParte(testId, 'title')}>
                {titulo}
              </h2>
              {badge && !criando && <div className="ak-detail-badge">{badge}</div>}
            </div>
            <IconButton icon="close" label="Fechar" variant="plain" onClick={pedirFechar} data-testid={testIdParte(testId, 'close-button')} />
          </header>
          {tabs && tabs.length > 0 && !criando && (
            <div className="ak-detail-tabs" role="tablist" aria-label="Seções do detalhe">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  id={`${id}-tab-${t.id}`}
                  aria-selected={t.id === abaAtual}
                  aria-controls={`${id}-body`}
                  tabIndex={t.id === abaAtual ? 0 : -1}
                  className="ak-detail-tab"
                  onClick={() => onTabChange?.(t.id)}
                  data-testid={testIdParte(testId, `${t.id}-tab`)}
                >
                  {t.label}
                </button>
              ))}
            </div>
          )}
          <div className="ak-detail-body" id={`${id}-body`} role={tabs?.length && !criando ? 'tabpanel' : undefined} aria-labelledby={tabs?.length && !criando ? `${id}-tab-${abaAtual}` : undefined}>
            {erro && (
              <div ref={(el) => el?.scrollIntoView?.({ block: 'nearest' })} key={erro}>
                <Alert tone="danger" data-testid={testIdParte(testId, 'error-alert')}>
                  {erro}
                </Alert>
              </div>
            )}
            <ContextoDoPainel.Provider value={contexto}>{children}</ContextoDoPainel.Provider>
          </div>
          {(podeSalvar || podeEditar) && (
            <footer className="ak-detail-foot">
              {podeSalvar ? (
                <>
                  <Button variant="secondary" onClick={pedirFechar} data-testid={testIdParte(testId, 'cancel-button')}>
                    {cancelLabel}
                  </Button>
                  <Button
                    key="salvar"
                    type={form ? 'submit' : 'button'}
                    form={form ? `${id}-form` : undefined}
                    onClick={form ? undefined : salvar}
                    loading={ocupado}
                    disabled={form?.saveDisabled}
                    loadingText="Salvando…"
                    data-testid={form?.saveTestId ?? testIdParte(testId, 'save-button')}
                  >
                    {textoDoSalvar}
                  </Button>
                </>
              ) : (
                <Button key="editar" onClick={onEdit} data-testid={testIdParte(testId, 'edit-button')}>
                  {editLabel}
                </Button>
              )}
            </footer>
          )}
          {perguntando && (
            <Dialog
              id={`${id}-discard`}
              alert
              title="Descartar alterações?"
              text="O que você mudou neste item ainda não foi salvo."
              tone="warning"
              icon="alert"
              onClose={continuar}
              data-testid={testIdParte(testId, 'discard-dialog')}
              actions={
                <>
                  <Button variant="secondary" onClick={continuar} data-testid={testIdParte(testId, 'keep-editing-button')}>
                    Continuar editando
                  </Button>
                  <Button variant="danger" onClick={descartar} data-testid={testIdParte(testId, 'discard-button')}>
                    Sim, descartar
                  </Button>
                </>
              }
            />
          )}
        </aside>
      )}
      {toast}
    </>
  );
}
