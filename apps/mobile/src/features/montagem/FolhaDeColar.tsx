/** Colar a programação: o app lê as horas, mostra o que achou e só então coloca. */
import { useState } from 'react';
import { CampoTexto, FolhaQueSobe, ListaDaLeitura } from '@acessa-evento/ui';
import { useEnvio } from '../../shared/hooks/useEnvio';
import { horaDe } from './horas';
import { lerProgramacao } from './leitura';
import { nomesEmLista, termina } from './programa';
import { useColocarLidas } from './useColocarLidas';
import { usePrograma } from './usePrograma';

const EXEMPLO = '9h Abertura, Auditório\n10h às 11h Oficina de Libras, Sala 1, Bruno Lima\n14h Mesa de encerramento';

export function FolhaDeColar({ dia, aoFechar }: { readonly dia: number; readonly aoFechar: () => void }) {
  const { salas } = usePrograma();
  const [texto, setTexto] = useState('');
  const [conferindo, setConferindo] = useState(false);
  const { enviando, erro, setErro, enviar } = useEnvio();
  const colocar = useColocarLidas();
  const lidas = lerProgramacao(texto, salas.map(({ nome }) => nome), dia);
  if (!conferindo) {
    return (
      <FolhaQueSobe titulo="Cole a programação" texto="Pode ser do WhatsApp, do e-mail, do site ou de uma planilha." onFechar={aoFechar} botao="Ler o texto" erro={erro} outro="Fechar" aoOutro={aoFechar}
        aoConfirmar={() => (lidas.length ? setConferindo(true) : setErro('Não achei horários. Comece cada linha com a hora, como 9h.'))}>
        <CampoTexto cinza multiline rotulo="Texto da programação" rotuloNoTitulo value={texto} onChangeText={(novo) => { setTexto(novo); setErro(null); }} placeholder={EXEMPLO} />
      </FolhaQueSobe>
    );
  }
  return (
    <FolhaQueSobe titulo={lidas.length === 1 ? 'Achei 1 atividade' : `Achei ${lidas.length} atividades`} texto="Confira antes de colocar. Dá para mudar depois." onFechar={aoFechar} botao="Colocar na programação"
      aoConfirmar={() => void enviar(async () => { await colocar(lidas); aoFechar(); })} carregando={enviando} erro={erro} outro="Voltar ao texto" aoOutro={() => setConferindo(false)}>
      <ListaDaLeitura itens={lidas.map((lida) => ({ hora: horaDe(lida.comeca), titulo: lida.titulo, detalhe: [`até ${horaDe(termina(lida))}`, lida.sala || 'sem sala', nomesEmLista(lida.quemFala)].filter(Boolean).join(', ') }))} />
    </FolhaQueSobe>
  );
}
