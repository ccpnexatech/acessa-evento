/** A arte parada no alto da página do evento, com o nome. O relógio e a bateria do celular ficam claros ou escuros conforme a cor dela. */
import type { ComponentProps } from 'react';
import { arteDoEvento, ARTES } from '../../artes/artes.ts';
import { BarraDeStatus } from '../estrutura/MargensSeguras.tsx';
import { Anima } from '../movimento/Anima.tsx';
import { ArteAmpliada } from './ArteAmpliada.tsx';

export function CapaDaPagina(props: Omit<ComponentProps<typeof ArteAmpliada>, 'titulo'>) {
  const desenho = ARTES[arteDoEvento(props.arte, props.tipo)];
  return (
    <>
      <BarraDeStatus sobre={desenho.toldo?.[0] ?? desenho.fundo} />
      <Anima jeito="capa" className="absolute inset-x-0 top-0" style={{ transformOrigin: ['50%', '40%', 0] }}><ArteAmpliada titulo {...props} /></Anima>
    </>
  );
}
