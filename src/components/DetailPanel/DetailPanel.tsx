import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { testIdParte, type TestIdProps } from '../../utils';
import { Button } from '../Button/Button';
import { Dialog } from '../Dialog/Dialog';
import { IconButton } from '../IconButton/IconButton';

export interface DetailTab {
  /** Chave fixa em inglês (vira parte do data-testid: `{base}-{id}-tab`). */
  id: string;
  label: string;
}

export interface DetailPanelProps extends TestIdProps {
  /** Aberto. Fechado não desenha nada. */
  open: boolean;
  /** Código do item ("PRD-0042"). */
  code?: string;
  /** Nome do item, ou "Cadastrar produto" no painel vazio. */
  title: string;
  /** Situação em Badge, sempre com palavra. */
  badge?: ReactNode;
  /** Abas: "Dados" e as que o domínio pedir. Sem abas, só o conteúdo. */
  tabs?: DetailTab[];
  tab?: string;
  onTabChange?: (id: string) => void;
  /** Há alteração não salva: fechar pergunta "Descartar alterações?". */
  dirty?: boolean;
  /** Fecha o painel (X, Esc, Cancelar). Com `dirty`, só depois de a pessoa confirmar o descarte. */
  onClose: () => void;
  /** Salvar alterações. Sem ele, o rodapé não aparece (painel só de leitura). */
  onSave?: () => void;
  saving?: boolean;
  saveLabel?: string;
  cancelLabel?: string;
  /** Texto de ajuda do botão salvar desativado. */
  children?: ReactNode;
}

const LARGURA_DO_PAINEL = 440;

/**
 * Painel de detalhe à direita (440 px, rolagem própria; a lista continua visível). No celular abre em tela cheia.
 * Cabeçalho com código, nome, situação e Fechar; abas; conteúdo com formulário; rodapé fixo com Cancelar e Salvar alterações.
 * Esc fecha; com alteração não salva pergunta "Descartar alterações?". O data-testid vai no painel;
 * ganha `-close-button`, `-cancel-button`, `-save-button`, `-{aba}-tab` e `-discard-dialog`.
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
  dirty,
  onClose,
  onSave,
  saving,
  saveLabel = 'Salvar alterações',
  cancelLabel = 'Cancelar',
  children,
  'data-testid': testId,
}: DetailPanelProps) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const painel = useRef<HTMLElement>(null);
  const [confirmando, setConfirmando] = useState(false);
  const pedirFechar = () => (dirty ? setConfirmando(true) : onClose());
  const pedir = useRef(pedirFechar);
  useEffect(() => {
    pedir.current = pedirFechar;
  });
  // Descartar vale só para o painel em que a pergunta abriu: sem alteração, a pergunta não fica pendurada.
  const perguntando = confirmando && Boolean(dirty);

  useEffect(() => {
    if (!open) return;
    const antes = document.activeElement as HTMLElement | null;
    painel.current?.focus();
    const shell = painel.current?.closest('.ak-shell');
    shell?.classList.add('ak-shell-painel');
    return () => {
      shell?.classList.remove('ak-shell-painel');
      if (antes && document.contains(antes)) antes.focus();
    };
  }, [open]);

  useEffect(() => {
    if (!open || perguntando) return;
    const aoTecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !e.defaultPrevented) pedir.current();
    };
    document.addEventListener('keydown', aoTecla);
    return () => document.removeEventListener('keydown', aoTecla);
  }, [open, perguntando]);

  if (!open) return null;
  const abaAtual = tab ?? tabs?.[0]?.id;

  return (
    <aside ref={painel} className="ak-detail" aria-labelledby={`${id}-title`} tabIndex={-1} data-testid={testId} style={{ '--ak-detail-w': `${LARGURA_DO_PAINEL}px` } as React.CSSProperties}>
      <header className="ak-detail-head">
        <div className="ak-detail-id">
          {code && (
            <p className="ak-detail-code" data-testid={testIdParte(testId, 'code')}>
              {code}
            </p>
          )}
          <h2 className="ak-detail-title" id={`${id}-title`} data-testid={testIdParte(testId, 'title')}>
            {title}
          </h2>
          {badge && <div className="ak-detail-badge">{badge}</div>}
        </div>
        <IconButton icon="close" label="Fechar" variant="plain" onClick={pedirFechar} data-testid={testIdParte(testId, 'close-button')} />
      </header>
      {tabs && tabs.length > 0 && (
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
      <div className="ak-detail-body" id={`${id}-body`} role={tabs?.length ? 'tabpanel' : undefined} aria-labelledby={tabs?.length ? `${id}-tab-${abaAtual}` : undefined}>
        {children}
      </div>
      {onSave && (
        <footer className="ak-detail-foot">
          <Button variant="secondary" onClick={pedirFechar} data-testid={testIdParte(testId, 'cancel-button')}>
            {cancelLabel}
          </Button>
          <Button onClick={onSave} loading={saving} loadingText="Salvando…" data-testid={testIdParte(testId, 'save-button')}>
            {saveLabel}
          </Button>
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
          onClose={() => setConfirmando(false)}
          data-testid={testIdParte(testId, 'discard-dialog')}
          actions={
            <>
              <Button variant="secondary" onClick={() => setConfirmando(false)} data-testid={testIdParte(testId, 'keep-editing-button')}>
                Continuar editando
              </Button>
              <Button
                variant="danger"
                onClick={() => {
                  setConfirmando(false);
                  onClose();
                }}
                data-testid={testIdParte(testId, 'discard-button')}
              >
                Descartar alterações
              </Button>
            </>
          }
        />
      )}
    </aside>
  );
}
