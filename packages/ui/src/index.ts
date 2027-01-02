/**
 * Acessa UI: o kit de interface do Picote (ADR 0039).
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
 *   evento/      Bilhete, IngressoAberto, PaginaComArte (as artes do ingresso, ADR 0056)
 *   pessoas/     Avatar, Foto
 */

// Fundamentos: cor, tipo, portas e tema
export * from './cor/index.ts';
export { estiloDeTipo, familias, tipos, type Peso, type Variante } from './tipos.ts';
export type { Adaptadores, Guarda, Vibracao } from './adaptadores.ts';
export { ProvedorKit } from './tema/ProvedorKit.tsx';
export { useTema, type ValorTema } from './tema/contexto.ts';
export { contornoCartao, contrasteAtivo, resolverTema, type PreferenciaContraste, type TamanhoDaLetra } from './tema/resolucao.ts';
export { QR } from './qr.ts';
export { faixaDaLargura, useFaixa, LARGURA_FORMULARIO, LARGURA_LEITURA, type Faixa } from './tema/faixa.ts';

// base/
export { Texto, Titulo, type PropsTexto, type Tom } from './componentes/base/Texto.tsx';
export { Paragrafo } from './componentes/base/Paragrafo.tsx';
export { Icone, icones, type NomeIcone } from './componentes/base/Icone.tsx';
export { Tocavel, type PropsTocavel } from './componentes/base/Tocavel.tsx';

// acoes/
export { Botao, type PropsBotao } from './componentes/acoes/Botao.tsx';
export { BotaoFlutuante } from './componentes/acoes/BotaoFlutuante.tsx';
export { BotaoRedondo } from './componentes/acoes/BotaoRedondo.tsx';
export { Chip, type PropsChip } from './componentes/acoes/Chip.tsx';

// formulario/
export { CampoTexto, type PropsCampo } from './componentes/formulario/CampoTexto.tsx';
export { CampoBusca } from './componentes/formulario/CampoBusca.tsx';
export { CaixaMarcar } from './componentes/formulario/CaixaMarcar.tsx';
export { OpcaoRadio, type PropsOpcao } from './componentes/formulario/OpcaoRadio.tsx';
export { GradeDeOpcoes } from './componentes/formulario/GradeDeOpcoes.tsx';
export { EscolhaDaLetra } from './componentes/formulario/EscolhaDaLetra.tsx';
export { Interruptor } from './componentes/formulario/Interruptor.tsx';
export { FileiraDeOpcoes } from './componentes/formulario/FileiraDeOpcoes.tsx';
export { Passador } from './componentes/formulario/Passador.tsx';
export { MensagemErro } from './componentes/formulario/MensagemErro.tsx';

// estrutura/
export * from './componentes/estrutura/index.ts';

// feedback/
export { Aviso } from './componentes/feedback/Aviso.tsx';
export { Esqueleto } from './componentes/feedback/Esqueleto.tsx';
export { Selo, type TomSelo } from './componentes/feedback/Selo.tsx';
export { SeloColorido } from './componentes/feedback/SeloColorido.tsx';
export { Carregando } from './componentes/feedback/Carregando.tsx';
export { EstadoTela, type TipoEstado } from './componentes/feedback/EstadoTela.tsx';
export { ConfirmacaoDestrutiva, type PropsConfirmacao } from './componentes/feedback/ConfirmacaoDestrutiva.tsx';

// entrada/
export * from './componentes/entrada/index.ts';

// portaria/
export * from './componentes/portaria/index.ts';

// montagem/
export * from './componentes/montagem/index.ts';

// conversa/
export * from './componentes/conversa/index.ts';

// movimento/ e guia/
export * from './componentes/movimento/index.ts';
export * from './componentes/guia/index.ts';

// marca/
export { AberturaDaMarca } from './componentes/marca/AberturaDaMarca.tsx';
export { SimboloDoPicote } from './componentes/marca/SimboloDoPicote.tsx';
export { BotaoDaAbertura } from './componentes/marca/BotaoDaAbertura.tsx';

// evento/
export { arteDoEvento, ARTES, NOMES_DAS_ARTES, type Arte, type NomeDaArte } from './artes/artes.ts';
export * from './componentes/evento/index.ts';

// pessoas/
export { Avatar, iniciais } from './componentes/pessoas/Avatar.tsx';
export { tintaDoNome } from './componentes/pessoas/tinta.ts';
export { Foto } from './componentes/pessoas/Foto.tsx';
