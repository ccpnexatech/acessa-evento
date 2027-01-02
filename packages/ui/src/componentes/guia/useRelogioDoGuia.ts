/** O relógio da demonstração: anda sozinho de passo em passo, para no fim e respeita quem pediu menos movimento. Passo par mostra o campo; ímpar, onde ele aparece. */
import { useEffect, useState } from 'react';

const TEMPO = 1500;

export function useRelogioDoGuia(campos: number, calmo: boolean) {
  const [passo, setPasso] = useState(0);
  const [parado, setParado] = useState(false);
  const fim = passo >= campos * 2;
  useEffect(() => {
    if (fim || parado || calmo) return;
    const relogio = setTimeout(() => setPasso((atual) => atual + 1), TEMPO);
    return () => clearTimeout(relogio);
  }, [passo, fim, parado, calmo]);
  const ir = (novo: number) => { setParado(false); setPasso(novo); };
  const outro = () => {
    if (fim) return ir(0);
    if (calmo) return setPasso((atual) => Math.min(campos * 2, atual + (atual % 2 ? 1 : 2)));
    setParado(!parado);
  };
  return { passo, fim, ir, outro, rotulo: fim ? 'Ver de novo' : calmo ? 'Próximo' : parado ? 'Continuar' : 'Pausar' };
}
