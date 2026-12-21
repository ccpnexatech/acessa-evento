/** Formulário da foto da capa: endereço e descrição, salvar e tirar. Só a administração vê. */
import { useState } from 'react';
import { Aviso, Botao, MensagemErro, Paragrafo, Tela } from '@acessa-evento/ui';
import type { ApiOrganizar } from './api';
import { CamposDaCapa } from './CamposDaCapa';
import { capaDoRascunho, errosDaCapa } from './capa';
import type { CamposCapa, CapaDoEvento } from './capa';
import type { Erros } from './validacao';
import { semErros } from './pedido';
import { useTrocaDaCapa } from './useTrocaDaCapa';

interface PropsFormulario {
  readonly slug: string;
  readonly evento: CapaDoEvento;
  readonly api: Pick<ApiOrganizar, 'trocarCapa'>;
  readonly salvo: string | null;
  readonly onSalvo: (aviso: string) => void;
  readonly onVoltar: () => void;
}

export function FormularioDaCapa({ slug, evento, api, salvo, onSalvo, onVoltar }: PropsFormulario) {
  const [valor, setValor] = useState<CamposCapa>({ capaUrl: evento.capaUrl ?? '', capaDescricao: evento.capaDescricao ?? '' });
  const [erros, setErros] = useState<Erros>({});
  const troca = useTrocaDaCapa(api, slug, onSalvo);
  const salvar = () => {
    const encontrados = errosDaCapa(valor);
    setErros(encontrados);
    if (semErros(encontrados)) void troca.trocar(capaDoRascunho(valor));
  };
  const acoes = (
    <>
      <Botao rotulo="Salvar a foto" rotuloCarregando="Salvando…" carregando={troca.enviando} onPress={salvar} />
      {evento.capaUrl ? <Botao variante="secundario" icone="excluir" rotulo="Tirar a foto" desabilitado={troca.enviando} onPress={() => void troca.trocar(null)} /> : null}
    </>
  );
  return (
    <Tela titulo="Foto da capa" sobretitulo={evento.nome} voltar={onVoltar} largura="formulario" rodape={acoes}>
      <Paragrafo secundario>A foto aparece no cartão, no topo da página do evento e na prévia do link compartilhado. Sem foto, o evento mostra a gravura de bandeirolas na cor dele.</Paragrafo>
      {salvo ? <Aviso tom="sucesso" titulo={salvo} /> : null}
      <CamposDaCapa valor={valor} erros={erros} onMudar={(parcial) => setValor((atual) => ({ ...atual, ...parcial }))} />
      <MensagemErro texto={troca.erroEnvio} />
    </Tela>
  );
}
