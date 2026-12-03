import type { ReactNode } from 'react';
import { testIdParte, type TestIdProps } from '../../utils';

export interface PageHeaderProps extends TestIdProps {
  /** Grupo do menu a que a tela pertence, pequeno e acima do título ("Estoque"). */
  group?: string;
  title: string;
  subtitle?: string;
  /** Uma única ação primária, à direita ("Cadastrar produto"). */
  action?: ReactNode;
}

/** Cabeçalho de toda tela do painel. O data-testid vai no header; título, grupo e subtítulo ganham `{base}-title`, `-group` e `-subtitle`. */
export function PageHeader({ group, title, subtitle, action, 'data-testid': testId }: PageHeaderProps) {
  return (
    <header className="ak-pagehead" data-testid={testId}>
      <div className="ak-pagehead-text">
        {group && (
          <p className="ak-pagehead-group" data-testid={testIdParte(testId, 'group')}>
            {group}
          </p>
        )}
        <h1 className="ak-pagehead-title" data-testid={testIdParte(testId, 'title')}>
          {title}
        </h1>
        {subtitle && (
          <p className="ak-pagehead-sub" data-testid={testIdParte(testId, 'subtitle')}>
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="ak-pagehead-action">{action}</div>}
    </header>
  );
}
