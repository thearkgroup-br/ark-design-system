import type { ComponentType } from 'react';
import { Cores, Icones, Logos, Tipografia } from './Fundamentos';
import { AlternarTema, Botoes, CampoDeArquivo, CamposDeTexto } from './Lote1';
import { Busca, Escolhas, Interruptores, Segmentos, Selecao } from './Lote2';
import { Avisos, Carregando, Selos, Sobreposicoes } from './Lote4';
import { Agendamento, CardsELista, Notas, Site as PecasDoSite, Tabela } from './Lote5';
import { ModeloDeLp } from './ModeloDeLp';
import { Icones as IconesComponente, Logos as LogosComponente, NavegacaoDoApp, Site } from './Lote3';

export const SECOES: { id: string; titulo: string; Componente: ComponentType }[] = [
  { id: 'cores', titulo: 'Cores', Componente: Cores },
  { id: 'tipografia', titulo: 'Tipografia', Componente: Tipografia },
  { id: 'icones', titulo: 'Ícones', Componente: Icones },
  { id: 'logos', titulo: 'Logos', Componente: Logos },
  { id: 'button', titulo: 'Button', Componente: Botoes },
  { id: 'textfield', titulo: 'TextField', Componente: CamposDeTexto },
  { id: 'filefield', titulo: 'FileField', Componente: CampoDeArquivo },
  { id: 'themetoggle', titulo: 'ThemeToggle', Componente: AlternarTema },
  { id: 'searchfield', titulo: 'SearchField', Componente: Busca },
  { id: 'select', titulo: 'Select', Componente: Selecao },
  { id: 'checkbox', titulo: 'Checkbox', Componente: Escolhas },
  { id: 'switch', titulo: 'Switch', Componente: Interruptores },
  { id: 'segmented', titulo: 'Segmented', Componente: Segmentos },
  { id: 'logo', titulo: 'Logo', Componente: LogosComponente },
  { id: 'icon', titulo: 'Icon e IconButton', Componente: IconesComponente },
  { id: 'topbar', titulo: 'TopBar, TabBar, SideNav', Componente: NavegacaoDoApp },
  { id: 'siteheader', titulo: 'SiteHeader e Footer', Componente: Site },
  { id: 'alert', titulo: 'Alert e Toast', Componente: Avisos },
  { id: 'dialog', titulo: 'Dialog e BottomSheet', Componente: Sobreposicoes },
  { id: 'skeleton', titulo: 'Skeleton e EmptyState', Componente: Carregando },
  { id: 'badge', titulo: 'Badge e Chip', Componente: Selos },
  { id: 'card', titulo: 'Card, ListItem, Avatar', Componente: CardsELista },
  { id: 'rating', titulo: 'Rating e Favorito', Componente: Notas },
  { id: 'serviceitem', titulo: 'Agendamento', Componente: Agendamento },
  { id: 'table', titulo: 'Table', Componente: Tabela },
  { id: 'sectionheader', titulo: 'Peças do site', Componente: PecasDoSite },
  { id: 'modelo-de-lp', titulo: 'Modelo de LP', Componente: ModeloDeLp },
];
