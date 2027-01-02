/** Escrever quem vai falar, ou mudar quem já está na lista. */
import { useState } from 'react';
import { CampoTexto, FolhaQueSobe } from '@acessa-evento/ui';
import { useEnvio } from '../../shared/hooks/useEnvio';
import type { Palestrante } from './modelo';
import { useMontagem } from './ProvedorDaMontagem';

const LISTA = 'palestrantes';

export function FolhaDaPessoa({ pessoa, aoFechar }: { readonly pessoa: Palestrante | null; readonly aoFechar: () => void }) {
  const { evento, api, buscarListas } = useMontagem();
  const [nome, setNome] = useState(pessoa?.nome ?? '');
  const [cargo, setCargo] = useState(pessoa?.cargo ?? '');
  const { enviando, erro, setErro, enviar } = useEnvio();
  const concluir = (tarefa: () => Promise<unknown>) => void enviar(async () => { await tarefa(); await buscarListas(LISTA, 'atividades'); aoFechar(); });
  const pronto = () => {
    if (nome.trim().length < 2) return setErro('Escreva o nome.');
    const valores = { nome: nome.trim(), cargo: cargo.trim() || null, situacao: 'pronto' };
    concluir(() => (pessoa ? api.mudar(evento.slug, LISTA, pessoa.id, valores) : api.criar(evento.slug, LISTA, { nome: valores.nome, ...(valores.cargo ? { cargo: valores.cargo } : {}), situacao: 'pronto' })));
  };
  return (
    <FolhaQueSobe titulo={pessoa ? 'Mudar' : 'Quem vai falar?'} onFechar={aoFechar} botao={pessoa ? 'Pronto' : 'Colocar'} aoConfirmar={pronto} carregando={enviando} erro={erro} outro="Fechar" aoOutro={aoFechar}
      {...(pessoa ? { tirar: 'Tirar', aoTirar: () => concluir(() => api.tirar(evento.slug, LISTA, pessoa.id)) } : {})}>
      <CampoTexto cinza rotulo="Nome" value={nome} onChangeText={(texto) => { setNome(texto); setErro(null); }} placeholder="Nome de quem vai falar" maxLength={90} autoComplete="off" />
      <CampoTexto cinza rotulo="Cargo" value={cargo} onChangeText={setCargo} placeholder="O que a pessoa faz" maxLength={90} autoComplete="off" />
    </FolhaQueSobe>
  );
}
