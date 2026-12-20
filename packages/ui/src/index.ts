/**
 * Acessa UI: o kit de interface do Acessa Evento (ADR 0039).
 * Única fonte de cor, tipo, ícone e componente. O app não importa
 * primitivas de texto e toque do React Native: usa as peças daqui.
 *
 * Esta é a única porta de entrada do kit. Cada peça mora num arquivo
 * próprio, agrupado pelo papel (ADR 0041):
 *   base/        Texto, Paragrafo, Icone, Tocavel (o resto é feito delas)
 *   acoes/       Botao, Chip
 *   formulario/  CampoTexto, CampoBusca, CaixaMarcar, OpcaoRadio, MensagemErro
 *   estrutura/   Tela, Secao, Cartao, Linha, Divisor, Duas, NavegacaoFlutuante
 *   feedback/    Aviso, Selo, Carregando, EstadoTela, ConfirmacaoDestrutiva
 *   pessoas/     Avatar, Foto
 */

// Fundamentos: cor, tipo, portas e tema
export * from './cor/index.ts';
export { estiloDeTipo, familias, tipos } from './tipos.ts';
export type { Peso, Variante } from './tipos.ts';
export type { Adaptadores, Guarda, Vibracao } from './adaptadores.ts';
export { ProvedorKit, contornoCartao, contrasteAtivo, resolverTema, useTema } from './tema/ProvedorKit.tsx';
export type { PreferenciaContraste, ValorTema } from './tema/ProvedorKit.tsx';
export { QR } from './qr.ts';
export { faixaDaLargura, useFaixa, LARGURA_FORMULARIO, LARGURA_LEITURA } from './tema/faixa.ts';
export type { Faixa } from './tema/faixa.ts';

// base/
export { Texto, Titulo } from './componentes/base/Texto.tsx';
export type { PropsTexto, Tom } from './componentes/base/Texto.tsx';
export { Paragrafo } from './componentes/base/Paragrafo.tsx';
export { Icone, icones } from './componentes/base/Icone.tsx';
export type { NomeIcone } from './componentes/base/Icone.tsx';
export { Tocavel } from './componentes/base/Tocavel.tsx';
export type { PropsTocavel } from './componentes/base/Tocavel.tsx';

// acoes/
export { Botao } from './componentes/acoes/Botao.tsx';
export type { PropsBotao } from './componentes/acoes/Botao.tsx';
export { Chip } from './componentes/acoes/Chip.tsx';
export type { PropsChip } from './componentes/acoes/Chip.tsx';

// formulario/
export { CampoTexto } from './componentes/formulario/CampoTexto.tsx';
export type { PropsCampo } from './componentes/formulario/CampoTexto.tsx';
export { CampoBusca } from './componentes/formulario/CampoBusca.tsx';
export { CaixaMarcar } from './componentes/formulario/CaixaMarcar.tsx';
export { OpcaoRadio } from './componentes/formulario/OpcaoRadio.tsx';
export type { PropsOpcao } from './componentes/formulario/OpcaoRadio.tsx';
export { MensagemErro } from './componentes/formulario/MensagemErro.tsx';

// estrutura/
export { BarraDeStatus, Tela, useMargensSeguras } from './componentes/estrutura/Tela.tsx';
export type { PropsTela } from './componentes/estrutura/Tela.tsx';
export { Secao } from './componentes/estrutura/Secao.tsx';
export { Cartao } from './componentes/estrutura/Cartao.tsx';
export { Linha } from './componentes/estrutura/Linha.tsx';
export { Divisor } from './componentes/estrutura/Divisor.tsx';
export { Duas } from './componentes/estrutura/Duas.tsx';
export { NavegacaoFlutuante } from './componentes/estrutura/NavegacaoFlutuante.tsx';
export { BotaoDaNavegacao } from './componentes/estrutura/BotaoDaNavegacao.tsx';
export type { ItemDaNavegacao } from './componentes/estrutura/BotaoDaNavegacao.tsx';
export { EntradaNaLista } from './componentes/estrutura/EntradaNaLista.tsx';
export { AbasEmPilula } from './componentes/estrutura/AbasEmPilula.tsx';
export type { OpcaoDaAba } from './componentes/estrutura/AbasEmPilula.tsx';

// feedback/
export { Aviso } from './componentes/feedback/Aviso.tsx';
export { Esqueleto } from './componentes/feedback/Esqueleto.tsx';
export { Selo } from './componentes/feedback/Selo.tsx';
export type { TomSelo } from './componentes/feedback/Selo.tsx';
export { Carregando } from './componentes/feedback/Carregando.tsx';
export { EstadoTela } from './componentes/feedback/EstadoTela.tsx';
export type { TipoEstado } from './componentes/feedback/EstadoTela.tsx';
export { ConfirmacaoDestrutiva } from './componentes/feedback/ConfirmacaoDestrutiva.tsx';
export type { PropsConfirmacao } from './componentes/feedback/ConfirmacaoDestrutiva.tsx';

// pessoas/
export { Avatar, iniciais, tintaDoNome } from './componentes/pessoas/Avatar.tsx';
export { Foto } from './componentes/pessoas/Foto.tsx';
