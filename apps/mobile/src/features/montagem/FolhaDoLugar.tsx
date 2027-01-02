/** "Onde vai ser?": um lugar com endereço ou uma transmissão pela internet. */
import { useState } from 'react';
import { CampoTexto, FileiraDeOpcoes, FolhaQueSobe } from '@acessa-evento/ui';
import { FolhaDaMudanca } from './FolhaDaMudanca';
import { useMontagem } from './ProvedorDaMontagem';
import { useGuardarMudanca } from './useGuardarMudanca';

const PELA_INTERNET = 'Pela internet';
const ONDE = [{ valor: 'lugar', rotulo: 'Num lugar' }, { valor: 'internet', rotulo: PELA_INTERNET }] as const;
const ENDERECO_DA_INTERNET = /^https:\/\/[^\s/]+\.[^\s]{2,}$/;

export function FolhaDoLugar({ aoFechar }: { readonly aoFechar: () => void }) {
  const { evento } = useMontagem();
  const [online, setOnline] = useState(Boolean(evento.transmissao));
  const [lugar, setLugar] = useState(evento.semLugar || evento.transmissao ? '' : evento.local);
  const [rua, setRua] = useState(evento.endereco ?? '');
  const [transmissao, setTransmissao] = useState(evento.transmissao ?? '');
  const { pendente, guardar, mudarEAvisar, enviando, erro, setErro } = useGuardarMudanca(aoFechar);
  const pronto = () => {
    if (online) {
      if (!ENDERECO_DA_INTERNET.test(transmissao.trim())) return setErro('Cole o endereço da transmissão. Ele começa com https://');
      return guardar({ local: PELA_INTERNET, endereco: null, transmissao: transmissao.trim(), semLugar: false });
    }
    if (lugar.trim().length < 2) return setErro('Escreva o nome do lugar.');
    if (rua.trim().length < 5) return setErro('Escreva o endereço. É por ele que as pessoas chegam.');
    guardar({ local: lugar.trim(), endereco: rua.trim(), transmissao: null, semLugar: false });
  };
  if (pendente) return <FolhaDaMudanca pessoas={evento.confirmados ?? 0} trocas={pendente.trocas} enviando={enviando} erro={erro} aoConfirmar={mudarEAvisar} aoFechar={aoFechar} />;
  const campo = (rotulo: string, valor: string, mudar: (texto: string) => void, exemplo: string, limite: number) => (
    <CampoTexto cinza rotulo={rotulo} value={valor} onChangeText={(texto) => { mudar(texto); setErro(null); }} placeholder={exemplo} maxLength={limite} autoComplete="off" />
  );
  return (
    <FolhaQueSobe titulo="Onde vai ser?" onFechar={aoFechar} botao="Pronto" aoConfirmar={pronto} carregando={enviando} erro={erro} outro="Decidir depois" aoOutro={aoFechar}>
      <FileiraDeOpcoes cinza rotulo="Onde" opcoes={ONDE} escolhidas={[online ? 'internet' : 'lugar']} aoTocar={(valor) => { setOnline(valor === 'internet'); setErro(null); }} />
      {online ? campo('Endereço da transmissão', transmissao, setTransmissao, 'https://', 300) : <>{campo('Nome do lugar', lugar, setLugar, 'Biblioteca, praça, teatro', 90)}{campo('Endereço', rua, setRua, 'Rua, número e cidade', 160)}</>}
    </FolhaQueSobe>
  );
}
