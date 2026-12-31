/** Uma peça do evento: como funciona, o que já tem e o botão de criar. Ajuste abre direto no formulário. */
import { useState } from 'react';
import { Aviso, Bloco, Botao, Carregando, EstadoTela, Linha, MensagemErro, Tela } from '@acessa-evento/ui';
import { useCarga } from '../../shared/hooks/useCarga';
import { useEnvio } from '../../shared/hooks/useEnvio';
import type { ApiConducao, Item } from './api';
import { resumoDoItem } from './resumoDoItem';
import { FormularioDaPeca } from './FormularioDaPeca';
import type { EventoConduzido } from './modelo';
import type { Peca } from './pecas';

interface Props {
  readonly peca: Peca & { readonly lista: string };
  readonly evento: EventoConduzido;
  readonly api: ApiConducao;
  readonly onVoltar: () => void;
}

export function TelaPeca({ peca, evento, api, onVoltar }: Props) {
  const { slug, nome } = evento;
  const { dados: itens, carregando, erro, recarregar } = useCarga(() => api.itens(slug, peca.lista), [api, slug, peca.lista]);
  const [aberto, setAberto] = useState<Item | 'novo' | null>(null);
  const envio = useEnvio();
  const concluir = async (trabalho: Promise<void>) => { await trabalho; setAberto(null); recarregar(); };
  const opcoesDe = async (lista: string) => (await api.itens(slug, lista)).map((item) => ({ valor: item.id, rotulo: String(item['nome'] ?? '') }));
  if (aberto) {
    const origem = aberto === 'novo' ? null : aberto;
    return (
      <FormularioDaPeca key={origem?.id ?? 'novo'} peca={peca} nomeDoEvento={nome} origem={origem} opcoesDe={opcoesDe} onVoltar={() => setAberto(null)}
        onSalvar={(valores) => concluir(origem ? api.alterarItem(slug, peca.lista, origem.id, valores) : api.criarItem(slug, peca.lista, valores))}
        {...(origem ? { onApagar: () => envio.enviar(() => concluir(api.apagarItem(slug, peca.lista, origem.id)), () => setAberto(null)) } : {})} />
    );
  }
  return (
    <Tela titulo={peca.titulo} voltar={onVoltar} rodape={<Botao icone="mais" rotulo={peca.novo ?? 'Criar'} onPress={() => setAberto('novo')} />}>
      <Aviso titulo="Como funciona">{peca.ajuda}</Aviso>
      <MensagemErro texto={envio.erro} />
      {carregando && !itens ? <Carregando rotulo="Carregando" /> : null}
      {erro ? <EstadoTela tipo="erro" titulo="Não deu para carregar" texto={erro} rotuloAcao="Tentar de novo" onAcao={recarregar} /> : null}
      {itens?.length ? <Bloco>{itens.map((item) => <Linha key={item.id} {...resumoDoItem(peca.campos, item)} onPress={() => setAberto(item)} />)}</Bloco> : null}
    </Tela>
  );
}
