/** A folha de um item da peça: os campos, a escolha em pílulas e, se ele já existe, como tirar. */
import { useState } from 'react';
import { CampoTexto, FileiraDeOpcoes, FolhaQueSobe } from '@acessa-evento/ui';
import { useEnvio } from '../../shared/hooks/useEnvio';
import type { ItemDaPeca } from './modelo';
import type { ConfiguracaoDaPeca } from './textos';
import { useGuardarItem } from './useGuardarItem';

interface Props {
  readonly peca: string;
  readonly configuracao: ConfiguracaoDaPeca;
  readonly item: ItemDaPeca | null;
  readonly aoFechar: () => void;
}

export function FolhaDoItem({ peca, configuracao, item, aoFechar }: Props) {
  const { campos = [], escolhas = [], rotuloDaEscolha = '', novo = '' } = configuracao;
  const [rascunho, setRascunho] = useState<ItemDaPeca>(item ?? { id: '', textos: campos.map(() => ''), escolha: escolhas[0] ?? '' });
  const { guardar, tirar, falta } = useGuardarItem(peca);
  const { enviando, erro, setErro, enviar } = useEnvio();
  const mudar = (parte: Partial<ItemDaPeca>) => { setRascunho({ ...rascunho, ...parte }); setErro(null); };
  const pronto = () => {
    const vazio = campos.find(({ numero }, posicao) => (rascunho.textos[posicao] ?? '').trim().length < (posicao ? Number(Boolean(numero)) : 2));
    const recado = vazio ? `Preencha: ${vazio.rotulo.toLowerCase()}.` : falta(rascunho);
    if (recado) return setErro(recado);
    void enviar(async () => { await guardar(rascunho); aoFechar(); });
  };
  const naEquipe = peca === 'equipe' && item !== null;
  return (
    <FolhaQueSobe titulo={naEquipe ? item.textos[0] ?? '' : item ? 'Mudar' : novo} {...(naEquipe ? { texto: [item.textos[1], `Cuida de ${item.escolha.toLowerCase()}`].filter(Boolean).join('. ') } : {})} onFechar={aoFechar} erro={erro} carregando={enviando}
      botao={naEquipe ? 'Tirar da equipe' : peca === 'equipe' ? 'Mandar convite' : 'Pronto'} aoConfirmar={naEquipe ? () => void enviar(async () => { await tirar(item.id); aoFechar(); }) : pronto}
      {...(item && !naEquipe ? { tirar: 'Tirar', aoTirar: () => void enviar(async () => { await tirar(item.id); aoFechar(); }) } : {})} outro="Fechar" aoOutro={aoFechar}>
      {naEquipe ? null : campos.map(({ rotulo, exemplo, numero }, posicao) => (
        <CampoTexto key={rotulo} cinza rotulo={rotulo} placeholder={exemplo} value={rascunho.textos[posicao] ?? ''} maxLength={numero ? 6 : 90} autoComplete="off" {...(numero ? { keyboardType: 'number-pad' as const } : peca === 'equipe' && posicao === 1 ? { keyboardType: 'email-address' as const, autoCapitalize: 'none' as const } : {})}
          onChangeText={(texto) => mudar({ textos: rascunho.textos.map((atual, indice) => (indice === posicao ? (numero ? texto.replace(/\D/g, '') : texto) : atual)) })} />
      ))}
      {naEquipe ? null : <FileiraDeOpcoes cinza aVista rotulo={rotuloDaEscolha} opcoes={escolhas.map((rotulo) => ({ valor: rotulo, rotulo }))} escolhidas={[rascunho.escolha]} aoTocar={(escolha) => mudar({ escolha })} />}
    </FolhaQueSobe>
  );
}
