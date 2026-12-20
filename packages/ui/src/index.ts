/**
 * Acessa UI: o kit de interface do Acessa Evento (ADR 0039).
 * Única fonte de cor, tipo, ícone e componente. O app não importa
 * primitivas de texto e toque do React Native: usa as peças daqui.
 */
export * from './cor/index.ts';
export { estiloDeTipo, familias, tipos } from './tipos.ts';
export type { Peso, Variante } from './tipos.ts';
export type { Adaptadores, Guarda, Vibracao } from './adaptadores.ts';
export { ProvedorKit, contornoCartao, contrasteAtivo, resolverTema, useTema } from './tema/ProvedorKit.tsx';
export type { PreferenciaContraste, ValorTema } from './tema/ProvedorKit.tsx';
export { Texto, Titulo } from './componentes/Texto.tsx';
export type { PropsTexto, Tom } from './componentes/Texto.tsx';
export { Icone, icones } from './componentes/Icone.tsx';
export type { NomeIcone } from './componentes/Icone.tsx';
export { Tocavel } from './componentes/Tocavel.tsx';
export type { PropsTocavel } from './componentes/Tocavel.tsx';
export { Botao } from './componentes/Botao.tsx';
export type { PropsBotao } from './componentes/Botao.tsx';
export { BarraDeStatus, Tela, useMargensSeguras } from './componentes/Tela.tsx';
export type { PropsTela } from './componentes/Tela.tsx';
export { CaixaMarcar, CampoBusca, CampoTexto, MensagemErro, OpcaoRadio, Paragrafo } from './componentes/Campos.tsx';
export type { PropsCampo, PropsOpcao } from './componentes/Campos.tsx';
export { Aviso, Carregando, Cartao, Divisor, EstadoTela, Linha, Secao, Selo } from './componentes/Blocos.tsx';
export type { TipoEstado, TomSelo } from './componentes/Blocos.tsx';
export { Avatar, Foto, iniciais, tintaDoNome } from './componentes/Pessoas.tsx';
export { ConfirmacaoDestrutiva } from './componentes/Dialogo.tsx';
export type { PropsConfirmacao } from './componentes/Dialogo.tsx';
export { QR } from './qr.ts';
