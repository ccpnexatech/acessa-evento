/** Quem vai: busca pelo nome, e tocar numa pessoa abre a folha com o que dá para fazer (ADR 0060). */
import { useState } from 'react';
import { View } from 'react-native';
import { Bloco, CampoBusca, Carregando, ComFolha, EstadoTela, FileiraDeOpcoes, LinhaComLetra, Paragrafo, Tela, Texto } from '@acessa-evento/ui';
import { useAdiado } from '../../shared/hooks/useAdiado';
import { useCarga } from '../../shared/hooks/useCarga';
import type { ApiConducao } from './api';
import { FolhaDaPessoa } from './FolhaDaPessoa';
import { grupoDa, precoDa } from './modelo';

interface Props {
  readonly slug: string;
  readonly api: Pick<ApiConducao, 'pessoas' | 'reenviar' | 'devolver'>;
  readonly onVoltar: () => void;
}

const TODOS = 'Todos';

export function TelaQuemVai({ slug, api, onVoltar }: Props) {
  const [texto, setTexto] = useState('');
  const busca = useAdiado(texto).trim();
  const { dados, erro, recarregar } = useCarga(() => api.pessoas(slug, busca), [api, slug, busca]);
  const [aberta, setAberta] = useState<string | null>(null);
  const [filtro, setFiltro] = useState(TODOS);
  const pessoas = dados ?? [];
  const grupos = [...new Set(pessoas.map(grupoDa))];
  const visiveis = pessoas.filter((pessoa) => filtro === TODOS || grupoDa(pessoa) === filtro);
  const escolhida = pessoas.find(({ id }) => id === aberta);
  const vao = pessoas.filter(({ devolvido }) => !devolvido).length;
  return (
    <ComFolha folha={escolhida ? <FolhaDaPessoa slug={slug} pessoa={escolhida} api={api} aoMudar={recarregar} aoFechar={() => setAberta(null)} /> : null}>
      <Tela titulo="Quem vai" voltar={onVoltar}>
        <CampoBusca rotulo="Procurar pessoa" placeholder="Nome da pessoa" value={texto} onChangeText={setTexto} autoCorrect={false} />
        {grupos.length ? <FileiraDeOpcoes rotulo="Mostrar" opcoes={[{ valor: TODOS, rotulo: `Todos, ${vao}` }, ...grupos.map((grupo) => ({ valor: grupo, rotulo: grupo }))]} escolhidas={[filtro]} aoTocar={setFiltro} /> : null}
        {!dados && !erro ? <Carregando rotulo="Carregando a lista" /> : null}
        {erro ? <EstadoTela tipo="erro" titulo="Não deu para carregar" texto={erro} rotuloAcao="Tentar de novo" onAcao={recarregar} /> : null}
        {dados && !pessoas.length ? <Paragrafo secundario>{busca ? 'Ninguém com esse nome.' : 'Ainda não tem ninguém. Mande o endereço para as primeiras pessoas.'}</Paragrafo> : null}
        {visiveis.length ? <Bloco>{visiveis.map((pessoa, ordem) => <LinhaComLetra key={pessoa.id} nome={pessoa.nome} detalhe={pessoa.devolvido ? 'Valor devolvido' : `${pessoa.tipo}, ${precoDa(pessoa)}`} ordem={ordem} {...(pessoa.entrou ? { situacao: 'Já entrou' } : {})} onPress={() => setAberta(pessoa.id)} />)}</Bloco> : null}
        <View className="px-1.5"><Texto variante="legenda" tom="suave">O que ajuda cada pessoa só aparece para a portaria, no dia.</Texto></View>
      </Tela>
    </ComFolha>
  );
}
