/** A última pergunta antes de adiar ou cancelar: diz quantas pessoas são avisadas e o que não dá para desfazer. */
import { FolhaQueSobe } from '@acessa-evento/ui';
import { useEnvio } from '../../shared/hooks/useEnvio';
import type { ApiConducao } from './api';
import { pessoasEscritas } from './mudanca';
import type { Acao, NovoPeriodo } from './mudanca';

interface Props {
  readonly slug: string;
  readonly acao: Acao;
  readonly periodo: NovoPeriodo;
  readonly motivo: string;
  readonly total: number;
  readonly api: Pick<ApiConducao, 'adiar' | 'cancelar'>;
  readonly aoFechar: (mudou: boolean) => void;
}

export function FolhaDeMudar({ slug, acao, periodo: { inicio, fim, nome }, motivo, total, api, aoFechar }: Props) {
  const { enviando, erro, enviar } = useEnvio();
  const adiando = acao === 'adiar';
  const avisadas = `${pessoasEscritas(total)} ${total === 1 ? 'é avisada' : 'são avisadas'} agora`;
  const mudar = () => void enviar(async () => {
    await (adiando ? api.adiar(slug, { inicio, fim, motivo: 'Quem organiza mudou o dia.' }) : api.cancelar(slug, motivo));
    aoFechar(true);
  });
  return (
    <FolhaQueSobe titulo={adiando ? `Adiar para ${nome}?` : 'Cancelar de vez?'} texto={adiando ? `${avisadas}.` : `${avisadas}, e os ingressos deixam de valer. Não dá para reabrir este evento.`} onFechar={() => aoFechar(false)}
      botao={adiando ? 'Adiar e avisar' : 'Cancelar o evento'} perigo={!adiando} aoConfirmar={mudar} carregando={enviando} erro={erro} outro="Voltar" aoOutro={() => aoFechar(false)} />
  );
}
