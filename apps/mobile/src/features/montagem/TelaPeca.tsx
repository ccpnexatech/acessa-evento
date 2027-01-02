/** Uma peça do evento: o que já foi colocado, os ajustes que já vêm prontos e como tirar (ADR 0060). */
import { useState } from 'react';
import { Bloco, Botao, FileiraDeOpcoes, LinhaComLetra, LugarVazio, Secao, Texto } from '@acessa-evento/ui';
import { View } from 'react-native';
import { escolherResposta, respostaEscolhida } from './ajustes';
import { AjustesDaPeca } from './AjustesDaPeca';
import { AmostraDoCertificado } from './AmostraDoCertificado';
import { FolhaDoItem } from './FolhaDoItem';
import { FolhaDeTirar } from './FolhaDeTirar';
import { detalheDoItem, itensDa } from './itens';
import { PaginaDaPeca } from './PaginaDaPeca';
import { useMontagem } from './ProvedorDaMontagem';
import type { ConfiguracaoDaPeca } from './textos';

interface Props { readonly peca: string; readonly configuracao: ConfiguracaoDaPeca; readonly onVoltar: () => void }

export function TelaPeca({ peca, configuracao, onVoltar }: Props) {
  const { evento, listas, ajustar } = useMontagem();
  const { titulo, texto, novo, vazio, campos = [], pergunta, respostas = [], tituloDosAjustes = 'Mais ajustes', nota, ajustes } = configuracao;
  const itens = itensDa(peca, listas);
  /** O item aberto na folha: o id dele, ou vazio para um novo. */
  const [aberto, setAberto] = useState<string | null>(null);
  const [tirando, setTirando] = useState(false);
  const folha = tirando ? <FolhaDeTirar peca={peca} titulo={titulo} comItens={itens.length > 0} aoFechar={() => setTirando(false)} aoTirar={onVoltar} />
    : aberto !== null ? <FolhaDoItem peca={peca} configuracao={configuracao} item={itens.find(({ id }) => id === aberto) ?? null} aoFechar={() => setAberto(null)} /> : null;
  return (
    <PaginaDaPeca tela={peca} titulo={titulo} {...(texto ? { texto } : {})} voltar={onVoltar} vazia={!itens.length} folha={folha} {...(novo ? { novo: { rotulo: novo, abrir: () => setAberto('') } } : {})}>
      {peca === 'certificado' ? <AmostraDoCertificado /> : null}
      {pergunta ? (
        <Secao titulo={pergunta}>
          <FileiraDeOpcoes rotulo={pergunta} opcoes={respostas.map((rotulo, posicao) => ({ valor: String(posicao), rotulo }))} escolhidas={[String(respostaEscolhida(evento.ajustes, peca))]}
            aoTocar={(valor) => ajustar({ ajustes: escolherResposta(evento.ajustes, peca, Number(valor)), ...(peca === 'idade' ? { idadeMinima: Number(respostas[Number(valor)]) || null } : {}) })} />
        </Secao>
      ) : null}
      {novo && !itens.length ? <LugarVazio texto={vazio ?? ''} onPress={() => setAberto('')} /> : null}
      {itens.length ? <Bloco>{itens.map((item, ordem) => <LinhaComLetra key={item.id} nome={item.textos[0] ?? ''} detalhe={detalheDoItem(item, campos)} situacao={item.escolha} ordem={ordem} onPress={() => setAberto(item.id)} />)}</Bloco> : null}
      <Secao titulo={tituloDosAjustes}><AjustesDaPeca peca={peca} ajustes={ajustes} /></Secao>
      {nota ? <View className="px-1.5"><Texto variante="legenda" tom="suave">{nota}</Texto></View> : null}
      <Botao variante="textoPerigo" rotulo="Tirar do evento" onPress={() => setTirando(true)} />
    </PaginaDaPeca>
  );
}
