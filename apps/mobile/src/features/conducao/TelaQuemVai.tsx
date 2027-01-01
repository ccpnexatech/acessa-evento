/** Quem vai: busca pelo nome, e tocar numa pessoa mostra o que dá para fazer. */
import { useState } from 'react';
import { AbasEmPilula, Bloco, CampoBusca, Carregando, EstadoTela, Tela, Texto } from '@acessa-evento/ui';
import { useAdiado } from '../../shared/hooks/useAdiado';
import { useCarga } from '../../shared/hooks/useCarga';
import type { ApiConducao } from './api';
import { FolhaDaPessoa } from './FolhaDaPessoa';
import { grupoDaPessoa, LinhaDaPessoa } from './LinhaDaPessoa';
import type { PessoaDoEvento } from './modelo';

interface Props {
  readonly slug: string;
  readonly api: Pick<ApiConducao, 'pessoas' | 'reenviar' | 'devolver'>;
  readonly onVoltar: () => void;
}

export function TelaQuemVai({ slug, api, onVoltar }: Props) {
  const [texto, setTexto] = useState('');
  const busca = useAdiado(texto).trim();
  const { dados: pessoas, carregando, erro, recarregar } = useCarga(() => api.pessoas(slug, busca), [api, slug, busca]);
  const [aberta, setAberta] = useState<PessoaDoEvento | null>(null);
  const [filtro, setFiltro] = useState('Todos');
  const grupos = ['Todos', ...new Set((pessoas ?? []).map(grupoDaPessoa))];
  const visiveis = (pessoas ?? []).filter((pessoa) => filtro === 'Todos' || grupoDaPessoa(pessoa) === filtro);
  if (aberta) return <FolhaDaPessoa slug={slug} pessoa={aberta} api={api} onMudou={recarregar} onVoltar={() => setAberta(null)} />;
  return (
    <Tela titulo="Quem vai" voltar={onVoltar}>
      <CampoBusca rotulo="Buscar pessoa" placeholder="Nome da pessoa" value={texto} onChangeText={setTexto} autoCorrect={false} />
      {grupos.length > 2 ? <AbasEmPilula rotulo="Mostrar" opcoes={grupos.map((grupo) => ({ valor: grupo, rotulo: grupo === 'Todos' ? `Todos, ${pessoas?.length ?? 0}` : grupo }))} escolhida={filtro} aoEscolher={setFiltro} /> : null}
      {carregando && !pessoas ? <Carregando rotulo="Carregando a lista" /> : null}
      {erro ? <EstadoTela tipo="erro" titulo="Não deu para carregar" texto={erro} rotuloAcao="Tentar de novo" onAcao={recarregar} /> : null}
      {pessoas?.length === 0 ? <EstadoTela tipo="vazio" titulo={busca ? 'Ninguém com esse nome' : 'Ainda não tem ninguém'} texto={busca ? 'Confira como o nome foi escrito.' : 'Compartilhe o evento para as primeiras pessoas chegarem.'} /> : null}
      {visiveis.length ? <Bloco>{visiveis.map((pessoa) => <LinhaDaPessoa key={pessoa.id} pessoa={pessoa} onAbrir={() => setAberta(pessoa)} />)}</Bloco> : null}
      <Texto variante="legenda" tom="suave" className="px-1.5">O que ajuda cada pessoa só aparece para a portaria, no dia.</Texto>
    </Tela>
  );
}
