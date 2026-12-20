/**
 * Foto da capa de um evento já criado (ADR 0048): a administração troca ou
 * tira a foto pelo celular, com a mesma conferência de "Montar meu evento".
 * Recebe a navegação e a API por props.
 */
import { useState } from 'react';
import { Aviso, Botao, Carregando, EstadoTela, MensagemErro, Paragrafo, Tela } from '@acessa-evento/ui';
import { useCarga } from '../../shared/hooks/useCarga';
import type { ApiOrganizar } from './api';
import { CamposDaCapa } from './CamposDaCapa';
import { capaDoRascunho, errosDaCapa } from './modelo';
import type { CamposCapa, CapaDoEvento, Erros } from './modelo';

interface Props {
  readonly slug: string;
  readonly api: Pick<ApiOrganizar, 'capa' | 'trocarCapa'>;
  readonly onVoltar: () => void;
}

export function TelaCapa({ slug, api, onVoltar }: Props) {
  const carga = useCarga(() => api.capa(slug), [api, slug]);
  const capaDoEvento = carga.dados;
  // Fica fora do formulário: salvar recarrega o evento e o formulário recomeça com a foto nova.
  const [salvo, setSalvo] = useState<string | null>(null);
  if (!capaDoEvento) {
    return (
      <Tela titulo="Foto da capa" voltar={onVoltar}>
        {carga.carregando ? <Carregando rotulo="Carregando o evento" /> : null}
        {carga.erro ? <EstadoTela tipo="erro" titulo="Não deu para abrir o evento" texto={carga.erro} rotuloAcao="Tentar de novo" onAcao={carga.recarregar} /> : null}
      </Tela>
    );
  }
  return <FormularioCapa key={`${capaDoEvento.capaUrl ?? ''}|${capaDoEvento.capaDescricao ?? ''}`} slug={slug} evento={capaDoEvento} api={api} onVoltar={onVoltar} salvo={salvo} onSalvo={(aviso) => { setSalvo(aviso); carga.recarregar(); }} />;
}

function FormularioCapa({ slug, evento, api, onVoltar, salvo, onSalvo }: Props & { evento: CapaDoEvento; salvo: string | null; onSalvo: (aviso: string) => void }) {
  const [valor, setValor] = useState<CamposCapa>({ capaUrl: evento.capaUrl ?? '', capaDescricao: evento.capaDescricao ?? '' });
  const [erros, setErros] = useState<Erros>({});
  const [enviando, setEnviando] = useState(false);
  const [erroEnvio, setErroEnvio] = useState<string | null>(null);

  const enviar = async (capa: { capaUrl: string; capaDescricao: string } | null, aviso: string) => {
    setEnviando(true);
    setErroEnvio(null);
    try {
      await api.trocarCapa(slug, capa);
      onSalvo(aviso);
    } catch (erro) {
      setErroEnvio(erro instanceof Error ? erro.message : 'Não deu para salvar a foto.');
    } finally {
      setEnviando(false);
    }
  };
  const salvar = () => {
    const encontrados = errosDaCapa(valor);
    setErros(encontrados);
    if (Object.keys(encontrados).length) return;
    const capa = capaDoRascunho(valor);
    void enviar(capa, capa ? 'Foto salva. Ela já aparece no cartão e na página do evento.' : 'Foto tirada. O evento volta a mostrar a gravura de bandeirolas.');
  };

  if (!evento.podeTrocar) {
    return (
      <Tela titulo="Foto da capa" sobretitulo={evento.nome} voltar={onVoltar}>
        <Aviso titulo="Só a administração do evento troca a foto.">Peça a quem administra o evento para mudar a foto ou para dar a você o papel de administração.</Aviso>
      </Tela>
    );
  }
  const temFoto = Boolean(evento.capaUrl);
  return (
    <Tela
      titulo="Foto da capa"
      sobretitulo={evento.nome}
      voltar={onVoltar}
      largura="formulario"
      rodape={(
        <>
          <Botao rotulo="Salvar a foto" rotuloCarregando="Salvando…" carregando={enviando} onPress={salvar} />
          {temFoto ? (
            <Botao variante="secundario" icone="excluir" rotulo="Tirar a foto" desabilitado={enviando} onPress={() => void enviar(null, 'Foto tirada. O evento volta a mostrar a gravura de bandeirolas.')} />
          ) : null}
        </>
      )}
    >
      <Paragrafo secundario>A foto aparece no cartão, no topo da página do evento e na prévia do link compartilhado. Sem foto, o evento mostra a gravura de bandeirolas na cor dele.</Paragrafo>
      {salvo ? <Aviso tom="sucesso" titulo={salvo} /> : null}
      <CamposDaCapa valor={valor} erros={erros} onMudar={(parcial) => setValor((atual) => ({ ...atual, ...parcial }))} />
      <MensagemErro texto={erroEnvio} />
    </Tela>
  );
}
