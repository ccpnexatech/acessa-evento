/** "Quando vai ser?": o mês, os dias e a hora, sem teclado. */
import { useState } from 'react';
import { FaixaDeDatas, FileiraDeOpcoes, FolhaQueSobe, Texto } from '@acessa-evento/ui';
import { View } from 'react-native';
import { diasDoMes, mesesParaEscolher, tocarNoDia } from './calendario';
import type { Dias } from './calendario';
import { diasEscritos, horasDoEvento } from './essenciais';
import { FolhaDaMudanca } from './FolhaDaMudanca';
import { HorasDoDia } from './HorasDoDia';
import { horaGuardada } from './horas';
import { useMontagem } from './ProvedorDaMontagem';
import { useGuardarMudanca } from './useGuardarMudanca';

export function FolhaDoDia({ aoFechar }: { readonly aoFechar: () => void }) {
  const { evento, hoje } = useMontagem();
  const [dias, setDias] = useState<Dias>(evento.semDia ? { inicio: null, fim: null } : { inicio: evento.inicio, fim: evento.fim === evento.inicio ? null : evento.fim });
  const [mes, setMes] = useState((dias.inicio ?? hoje).slice(0, 7));
  const [horas, setHoras] = useState(horasDoEvento(evento));
  const { pendente, guardar, mudarEAvisar, enviando, erro, setErro } = useGuardarMudanca(aoFechar);
  const pronto = () => {
    if (!dias.inicio) return setErro('Escolha o dia.');
    guardar({ inicio: dias.inicio, fim: dias.fim ?? dias.inicio, abre: horaGuardada(horas.abre), fecha: horaGuardada(horas.fecha), semDia: false });
  };
  if (pendente) return <FolhaDaMudanca pessoas={evento.confirmados ?? 0} trocas={pendente.trocas} enviando={enviando} erro={erro} aoConfirmar={mudarEAvisar} aoFechar={aoFechar} />;
  const escrito = !dias.inicio ? 'Toque no dia. Se durar mais, toque também no último.'
    : `${diasEscritos(dias.inicio, dias.fim ?? dias.inicio, hoje)}${dias.fim ? '' : '. Se durar mais, toque no último dia.'}`;
  return (
    <FolhaQueSobe titulo="Quando vai ser?" onFechar={aoFechar} botao="Pronto" aoConfirmar={pronto} carregando={enviando} erro={erro} outro="Decidir depois" aoOutro={aoFechar}>
      <View className="gap-2">
        <FileiraDeOpcoes discreta rotulo="Mês" opcoes={mesesParaEscolher(hoje)} escolhidas={[mes]} aoTocar={setMes} />
        <FaixaDeDatas datas={diasDoMes(mes, hoje)} inicio={dias.inicio} fim={dias.fim} mostrar={dias.inicio ?? hoje} aoTocar={(dia) => { setDias(tocarNoDia(dias, dia)); setErro(null); }} />
        <View className="min-h-[44px] justify-center px-1"><Texto tom="suave" accessibilityLiveRegion="polite">{escrito}</Texto></View>
        <HorasDoDia horas={horas} variosDias={Boolean(dias.fim)} aoMudar={setHoras} />
      </View>
    </FolhaQueSobe>
  );
}
