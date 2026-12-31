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
 *   evento/      Bilhete, CapaComArte (as artes do ingresso, ADR 0056)
 *   pessoas/     Avatar, Foto
 */

// Fundamentos: cor, tipo, portas e tema
export * from './cor/index.ts';
export { estiloDeTipo, familias, tipos, type Peso, type Variante } from './tipos.ts';
export type { Adaptadores, Guarda, Vibracao } from './adaptadores.ts';
export { ProvedorKit } from './tema/ProvedorKit.tsx';
export { useTema, type ValorTema } from './tema/contexto.ts';
export { contornoCartao, contrasteAtivo, resolverTema, type PreferenciaContraste } from './tema/resolucao.ts';
export { QR } from './qr.ts';
export { faixaDaLargura, useFaixa, LARGURA_FORMULARIO, LARGURA_LEITURA, type Faixa } from './tema/faixa.ts';

// base/
export { Texto, Titulo, type PropsTexto, type Tom } from './componentes/base/Texto.tsx';
export { Paragrafo } from './componentes/base/Paragrafo.tsx';
export { Icone, icones, type NomeIcone } from './componentes/base/Icone.tsx';
export { Tocavel, type PropsTocavel } from './componentes/base/Tocavel.tsx';

// acoes/
export { Botao, type PropsBotao } from './componentes/acoes/Botao.tsx';
export { BotaoRedondo } from './componentes/acoes/BotaoRedondo.tsx';
export { Chip, type PropsChip } from './componentes/acoes/Chip.tsx';

// formulario/
export { CampoTexto, type PropsCampo } from './componentes/formulario/CampoTexto.tsx';
export { CampoBusca } from './componentes/formulario/CampoBusca.tsx';
export { CaixaMarcar } from './componentes/formulario/CaixaMarcar.tsx';
export { OpcaoRadio, type PropsOpcao } from './componentes/formulario/OpcaoRadio.tsx';
export { MensagemErro } from './componentes/formulario/MensagemErro.tsx';

// estrutura/
export { Tela, type PropsTela } from './componentes/estrutura/Tela.tsx';
export { BarraDeStatus, useMargensSeguras } from './componentes/estrutura/MargensSeguras.tsx';
export { Secao } from './componentes/estrutura/Secao.tsx';
export { Cartao } from './componentes/estrutura/Cartao.tsx';
export { Bloco } from './componentes/estrutura/Bloco.tsx';
export { Linha } from './componentes/estrutura/Linha.tsx';
export { Divisor } from './componentes/estrutura/Divisor.tsx';
export { Duas } from './componentes/estrutura/Duas.tsx';
export { NavegacaoFlutuante } from './componentes/estrutura/NavegacaoFlutuante.tsx';
export { BotaoDaNavegacao, type ItemDaNavegacao } from './componentes/estrutura/BotaoDaNavegacao.tsx';
export { EntradaNaLista } from './componentes/estrutura/EntradaNaLista.tsx';
export { AbasEmPilula, type OpcaoDaAba } from './componentes/estrutura/AbasEmPilula.tsx';

// feedback/
export { Aviso } from './componentes/feedback/Aviso.tsx';
export { Esqueleto } from './componentes/feedback/Esqueleto.tsx';
export { Selo, type TomSelo } from './componentes/feedback/Selo.tsx';
export { Carregando } from './componentes/feedback/Carregando.tsx';
export { EstadoTela, type TipoEstado } from './componentes/feedback/EstadoTela.tsx';
export { ConfirmacaoDestrutiva, type PropsConfirmacao } from './componentes/feedback/ConfirmacaoDestrutiva.tsx';

// marca/
export { AberturaDaMarca } from './componentes/marca/AberturaDaMarca.tsx';
export { BotaoDaAbertura } from './componentes/marca/BotaoDaAbertura.tsx';

// evento/
export { arteDoEvento, ARTES, NOMES_DAS_ARTES, type Arte, type NomeDaArte } from './artes/artes.ts';
export { Bilhete, type PropsBilhete } from './componentes/evento/Bilhete.tsx';
export { Conquista } from './componentes/evento/Conquista.tsx';
export { lugaresOcupados, Plateia } from './componentes/evento/Plateia.tsx';
export { CapaComArte } from './componentes/evento/CapaComArte.tsx';

// pessoas/
export { Avatar, iniciais, tintaDoNome } from './componentes/pessoas/Avatar.tsx';
export { Foto } from './componentes/pessoas/Foto.tsx';
