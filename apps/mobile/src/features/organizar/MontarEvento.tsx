/** Montar: o ingresso em cima e, embaixo, o que falta para o evento existir. Quando tudo está escolhido, dá para criar (ADR 0058). */
import { Bilhete, Botao, MensagemErro, Tela, Texto } from '@acessa-evento/ui';
import { hojeEmFortaleza } from '../../shared/evento/bilhete';
import { horaLida, quandoEscrito } from '../../shared/evento/datas';
import { FaltaParaAbrir } from '../../shared/organizador/FaltaParaAbrir';
import type { ItemParaAbrir } from '../../shared/organizador/FaltaParaAbrir';
import { bilheteDoRascunho } from './bilheteDoRascunho';
import { dataIso } from './campos';
import type { RascunhoEvento } from './modelo';
import { PERGUNTA_DO_ITEM } from './passos';

interface Props {
  readonly rascunho: RascunhoEvento;
  readonly hoje?: string;
  readonly enviando: boolean;
  readonly erro: string | null;
  readonly onAbrir: (pergunta: number) => void;
  readonly onCriar: () => void;
  readonly onFechar: () => void;
}

export function itensDoRascunho({ inicio, fim, abre, fecha, local, vagas }: RascunhoEvento, hoje: string): readonly ItemParaAbrir[] {
  const dia = dataIso(inicio);
  return [
    { id: 'dia', titulo: 'Dia e hora', valor: dia ? quandoEscrito({ inicio: dia, fim: dataIso(fim) ?? dia, abre: horaLida(abre), fecha: horaLida(fecha) }, hoje) : null },
    { id: 'lugar', titulo: 'Lugar', valor: local.trim() || null },
    { id: 'vagas', titulo: 'Ingressos', valor: Number(vagas) ? `${vagas} vagas, de graça` : null },
  ];
}

export function MontarEvento({ rascunho, hoje = hojeEmFortaleza(), enviando, erro, onAbrir, onCriar, onFechar }: Props) {
  const itens = itensDoRascunho(rascunho, hoje);
  const falta = itens.find((item) => !item.valor);
  const seguir = () => (falta ? onAbrir(PERGUNTA_DO_ITEM[falta.id] ?? 1) : onCriar());
  return (
    <Tela titulo={rascunho.nome} capa={<Bilhete {...bilheteDoRascunho(rascunho)} recortado />} voltar={onFechar} rotuloVoltar="Fechar" rodape={<Botao rotulo={falta ? 'Continuar' : 'Criar evento'} rotuloCarregando="Criando…" carregando={enviando} onPress={seguir} />}>
      <FaltaParaAbrir itens={itens} onAbrir={(id) => onAbrir(PERGUNTA_DO_ITEM[id] ?? 1)} />
      <Texto variante="legenda" tom="suave" className="px-1.5">Só você vê até abrir as inscrições. Programação, certificado e o resto ficam para depois.</Texto>
      <MensagemErro texto={erro} />
    </Tela>
  );
}
