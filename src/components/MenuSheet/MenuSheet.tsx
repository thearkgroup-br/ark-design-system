import { useIdDoDom, type TestIdProps } from '../../utils';
import { BottomSheet } from '../BottomSheet/BottomSheet';
import { GRUPOS_CHAVE_PADRAO, GruposDeNavegacao, itensDosGrupos, type NavGroup } from '../SideNav/grupos';

export interface MenuSheetProps extends TestIdProps {
  open: boolean;
  onClose: () => void;
  groups: NavGroup[];
  active?: string;
  /** Chamado ao escolher um item (o sheet fecha em seguida). */
  onNavigate?: (id: string) => void;
  storageKey?: string;
  title?: string;
}

/** Menu inteiro em sheet, aberto pelo "Mais" da barra de baixo no celular. Mesmos grupos do menu lateral. */
export function MenuSheet({ open, onClose, groups, active, onNavigate, storageKey = GRUPOS_CHAVE_PADRAO, title = 'Menu', 'data-testid': testId }: MenuSheetProps) {
  const idBase = useIdDoDom('ak-menusheet');
  const atual = active ?? itensDosGrupos(groups)[0]?.id;
  return (
    <BottomSheet id={idBase} title={title} open={open} onClose={onClose} data-testid={testId}>
      <nav className="ak-menusheet" aria-label={title}>
        <GruposDeNavegacao
          groups={groups}
          atual={atual}
          testId={testId}
          storageKey={storageKey}
          idBase={idBase}
          spa
          aoEscolher={(id) => {
            onNavigate?.(id);
            onClose();
          }}
        />
      </nav>
    </BottomSheet>
  );
}
