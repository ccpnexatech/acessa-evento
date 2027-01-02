/** Nova atividade, tudo numa folha: o nome, a hora, quanto dura, onde, quem fala e os recursos. Se algo se atropela, o próprio botão resolve. */
import { useState } from 'react';
import { CampoTexto, FolhaQueSobe, Passador } from '@acessa-evento/ui';
import { useEnvio } from '../../shared/hooks/useEnvio';
import { conflitoDa } from './conflitos';
import { EscolhasDaAtividade } from './EscolhasDaAtividade';
import { horaDe } from './horas';
import type { NoRelogio } from './programa';
import { termina } from './programa';
import { useGuardarAtividade } from './useGuardarAtividade';
import { usePrograma } from './usePrograma';

const PASSO = 15;
const ULTIMO_COMECO = 1425;

export function FolhaDaAtividade({ inicial, aoFechar }: { readonly inicial: NoRelogio; readonly aoFechar: () => void }) {
  const { atividades, salas, palestrantes } = usePrograma();
  const [atividade, setAtividade] = useState(inicial);
  const [outra, setOutra] = useState<string | null>(null);
  const [feita, setFeita] = useState('');
  const [tirando, setTirando] = useState(false);
  const { guardar, tirar } = useGuardarAtividade();
  const { enviando, erro, setErro, enviar } = useEnvio();
  const mudar = (parte: Partial<NoRelogio>) => { setAtividade({ ...atividade, ...parte }); setErro(null); };
  const conflito = conflitoDa(atividade, atividades, salas, palestrantes);
  const { livreAs, empurradas } = conflito;
  const existe = Boolean(atividade.id);
  const colocar = (fazerOutra: boolean) => {
    if (atividade.titulo.trim().length < 3) return setErro('Escreva o que vai acontecer.');
    if (livreAs !== null) return mudar({ comeca: livreAs });
    void enviar(async () => {
      await guardar(atividade, outra ?? '', conflito);
      if (!fazerOutra) return aoFechar();
      setFeita(atividade.titulo.trim());
      setOutra(null);
      setAtividade({ ...atividade, titulo: '', comeca: termina(atividade), quemFala: [], recursos: [] });
    });
  };
  if (tirando) return <FolhaQueSobe titulo="Tirar da programação?" texto={`${inicial.titulo} sai do evento.`} onFechar={() => setTirando(false)} botao="Tirar" aoConfirmar={() => void enviar(async () => { await tirar(atividade.id); aoFechar(); })} carregando={enviando} erro={erro} outro="Não tirar" aoOutro={() => setTirando(false)} />;
  const botao = livreAs !== null ? `Começar às ${horaDe(livreAs)}` : empurradas.length ? (empurradas.length > 1 ? `Empurrar as ${empurradas.length} seguintes` : 'Empurrar a seguinte') : existe ? 'Pronto' : 'Colocar';
  return (
    <FolhaQueSobe comFechar titulo={existe ? 'Mudar a atividade' : 'Nova atividade'} {...(feita ? { texto: `${feita} entrou na programação.` } : {})} onFechar={aoFechar} botao={botao} aoConfirmar={() => colocar(false)} carregando={enviando} erro={erro ?? (conflito.aviso || null)}
      {...(existe ? { tirar: 'Tirar da programação', aoTirar: () => setTirando(true) } : livreAs === null && !empurradas.length ? { outro: 'Colocar e fazer outra', aoOutro: () => colocar(true) } : {})}>
      <CampoTexto cinza rotulo="O que vai acontecer" value={atividade.titulo} onChangeText={(titulo) => mudar({ titulo })} placeholder="Abertura, oficina, mesa" maxLength={90} autoComplete="off" />
      <Passador rotulo="Começa" valor={horaDe(atividade.comeca)} falaMenos="Quinze minutos antes" falaMais="Quinze minutos depois" onMenos={() => mudar({ comeca: Math.max(0, atividade.comeca - PASSO) })} onMais={() => mudar({ comeca: Math.min(ULTIMO_COMECO, atividade.comeca + PASSO) })} />
      <EscolhasDaAtividade atividade={atividade} outra={outra} aoMudar={mudar} aoMudarOutra={setOutra} />
    </FolhaQueSobe>
  );
}
