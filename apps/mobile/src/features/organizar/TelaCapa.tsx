/**
 * Foto da capa de um evento já criado (ADR 0048): a administração troca ou
 * tira a foto pelo celular, com a mesma conferência de "Montar meu evento".
 * Recebe a navegação e a API por props.
 */
import { useState } from 'react';
import { Aviso, Carregando, EstadoTela, Tela } from '@acessa-evento/ui';
import { useCarga } from '../../shared/hooks/useCarga';
import type { ApiOrganizar } from './api';
import { FormularioDaCapa } from './FormularioDaCapa';

interface Props {
  readonly slug: string;
  readonly api: Pick<ApiOrganizar, 'capa' | 'trocarCapa'>;
  readonly onVoltar: () => void;
}

export function TelaCapa({ slug, api, onVoltar }: Props) {
  const carga = useCarga(() => api.capa(slug), [api, slug]);
  const evento = carga.dados;
  // Fica fora do formulário: salvar recarrega o evento e o formulário recomeça com a foto nova.
  const [salvo, setSalvo] = useState<string | null>(null);
  if (!evento) {
    return (
      <Tela titulo="Foto da capa" voltar={onVoltar}>
        {carga.carregando ? <Carregando rotulo="Carregando o evento" /> : null}
        {carga.erro ? <EstadoTela tipo="erro" titulo="Não deu para abrir o evento" texto={carga.erro} rotuloAcao="Tentar de novo" onAcao={carga.recarregar} /> : null}
      </Tela>
    );
  }
  if (!evento.podeTrocar) {
    return (
      <Tela titulo="Foto da capa" sobretitulo={evento.nome} voltar={onVoltar}>
        <Aviso titulo="Só a administração do evento troca a foto.">Peça a quem administra o evento para mudar a foto ou para dar a você o papel de administração.</Aviso>
      </Tela>
    );
  }
  return (
    <FormularioDaCapa key={`${evento.capaUrl ?? ''}|${evento.capaDescricao ?? ''}`} slug={slug} evento={evento} api={api} onVoltar={onVoltar}
      salvo={salvo} onSalvo={(aviso) => { setSalvo(aviso); carga.recarregar(); }} />
  );
}
