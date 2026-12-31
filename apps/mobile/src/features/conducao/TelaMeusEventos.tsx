/** Meus eventos: cada um é o próprio ingresso, com quantas pessoas vão embaixo. */
import { useState } from 'react';
import { AbasEmPilula, Botao, Carregando, EstadoTela, Tela } from '@acessa-evento/ui';
import { hojeEmFortaleza } from '../../shared/evento/bilhete';
import { useCarga } from '../../shared/hooks/useCarga';
import { usePuxar } from '../../shared/hooks/usePuxar';
import type { ApiConducao } from './api';
import { CartaoDoMeuEvento } from './CartaoDoMeuEvento';
import { ABAS, abaDo, podeConduzir } from './modelo';
import type { Aba } from './modelo';

interface Props {
  readonly api: Pick<ApiConducao, 'meusEventos'>;
  readonly onAbrir: (slug: string) => void;
  readonly onCriar: () => void;
  readonly onVoltar: () => void;
  readonly hoje?: string;
}

export function TelaMeusEventos({ api, onAbrir, onCriar, onVoltar, hoje = hojeEmFortaleza() }: Props) {
  const { dados, carregando, erro, recarregar } = useCarga(() => api.meusEventos(), [api]);
  const puxar = usePuxar(recarregar, carregando);
  const [escolhida, setEscolhida] = useState<Aba | null>(null);
  const eventos = dados?.filter(podeConduzir) ?? null;
  // Sem escolha, abre na primeira aba que tem algum evento: quem só tem rascunho já cai nele.
  const aba = escolhida ?? ABAS.find(({ valor }) => eventos?.some((evento) => abaDo(evento, hoje) === valor))?.valor ?? 'abertos';
  const mostrados = eventos?.filter((evento) => abaDo(evento, hoje) === aba) ?? [];
  return (
    <Tela titulo="Meus eventos" voltar={onVoltar} {...(dados ? puxar : {})} rodape={<Botao rotulo="Criar um evento" onPress={onCriar} />}>
      {carregando && !dados ? <Carregando rotulo="Carregando seus eventos" /> : null}
      {erro ? <EstadoTela tipo="erro" titulo="Não deu para carregar" texto={erro} rotuloAcao="Tentar de novo" onAcao={recarregar} /> : null}
      {eventos?.length ? <AbasEmPilula rotulo="Situação" opcoes={ABAS} escolhida={aba} aoEscolher={(valor) => setEscolhida(valor as Aba)} /> : null}
      {eventos && !mostrados.length ? <EstadoTela tipo="vazio" titulo={eventos.length ? 'Nada aqui' : 'Você ainda não criou eventos'} texto={eventos.length ? 'Veja nas outras abas.' : 'São quatro perguntas, e o ingresso já nasce pronto.'} /> : null}
      {mostrados.map((evento) => <CartaoDoMeuEvento key={evento.slug} evento={evento} hoje={hoje} onAbrir={() => onAbrir(evento.slug)} />)}
    </Tela>
  );
}
