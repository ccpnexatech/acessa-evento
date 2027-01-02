/** Nova sala, ou mudar uma: nome, onde fica, quantas pessoas cabem e se dá para chegar sem degraus. */
import { useState } from 'react';
import { View } from 'react-native';
import { CampoTexto, FolhaQueSobe, Interruptor } from '@acessa-evento/ui';
import { useEnvio } from '../../shared/hooks/useEnvio';
import { semAcento } from '../../shared/texto';
import type { Sala } from './modelo';
import { useMontagem } from './ProvedorDaMontagem';
import { usePrograma } from './usePrograma';

const LISTA = 'salas';
const SEM_DEGRAUS = 'Sem degraus';

export function FolhaDaSala({ sala, usos, aoFechar }: { readonly sala: Sala | null; readonly usos: number; readonly aoFechar: () => void }) {
  const { evento, api, buscarListas } = useMontagem();
  const { salas } = usePrograma();
  const [campos, setCampos] = useState({ nome: sala?.nome ?? '', onde: sala?.local ?? '', cabem: sala?.capacidade ? String(sala.capacidade) : '', semDegraus: Boolean(sala?.acessibilidade) });
  const { enviando, erro, setErro, enviar } = useEnvio();
  const mudar = (parte: Partial<typeof campos>) => { setCampos({ ...campos, ...parte }); setErro(null); };
  const concluir = (tarefa: () => Promise<unknown>) => void enviar(async () => { await tarefa(); await buscarListas(LISTA); aoFechar(); });
  const pronto = () => {
    const nome = campos.nome.trim();
    if (nome.length < 2) return setErro('Escreva o nome da sala.');
    if (salas.some((outra) => outra.id !== sala?.id && semAcento(outra.nome) === semAcento(nome))) return setErro('Já existe uma sala com esse nome.');
    const valores = { nome, local: campos.onde.trim() || null, capacidade: Number(campos.cabem) || null, acessibilidade: campos.semDegraus ? sala?.acessibilidade ?? SEM_DEGRAUS : null };
    concluir(() => (sala ? api.mudar(evento.slug, LISTA, sala.id, valores) : api.criar(evento.slug, LISTA, Object.fromEntries(Object.entries(valores).filter(([, valor]) => valor !== null)))));
  };
  const tirar = () => (usos ? setErro(`Mude antes o que acontece nela: ${usos} ${usos === 1 ? 'atividade' : 'atividades'}.`) : concluir(() => api.tirar(evento.slug, LISTA, sala?.id ?? '')));
  return (
    <FolhaQueSobe titulo={sala ? 'Mudar a sala' : 'Nova sala'} onFechar={aoFechar} botao="Pronto" aoConfirmar={pronto} carregando={enviando} erro={erro} {...(sala ? { tirar: 'Tirar a sala', aoTirar: tirar } : {})} outro="Fechar" aoOutro={aoFechar}>
      <CampoTexto cinza rotulo="Nome" value={campos.nome} onChangeText={(nome) => mudar({ nome })} placeholder="Auditório, sala 1" maxLength={80} autoComplete="off" />
      <CampoTexto cinza rotulo="Onde fica" value={campos.onde} onChangeText={(onde) => mudar({ onde })} placeholder="Térreo, ao lado da entrada" maxLength={120} autoComplete="off" />
      <CampoTexto cinza rotulo="Quantas pessoas cabem" value={campos.cabem} onChangeText={(texto) => mudar({ cabem: texto.replace(/\D/g, '').slice(0, 5) })} placeholder="Não sei ainda" keyboardType="number-pad" />
      <View className="-mx-4"><Interruptor rotulo="Entrada sem degraus" ligado={campos.semDegraus} onMudar={(semDegraus) => mudar({ semDegraus })} /></View>
    </FolhaQueSobe>
  );
}
