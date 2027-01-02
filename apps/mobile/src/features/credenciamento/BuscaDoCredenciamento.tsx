/** Busca entre os inscritos, dizendo o ingresso e se a pessoa já entrou. */
import { useState } from 'react';
import { quando } from '../../shared/formato';
import { BuscaPeloNome } from '../../shared/portao/BuscaPeloNome';
import { buscarPorNome } from './entradas';
import type { Participante } from './modelo';
import { useCredenciamento } from './ProvedorCredenciamento';

export function BuscaDoCredenciamento({ onEscolher, agora }: { readonly onEscolher: (participante: Participante) => void; readonly agora: number }) {
  const { pacote, primeiraEntrada } = useCredenciamento();
  const [termo, setTermo] = useState('');
  const pessoas = pacote ? buscarPorNome(pacote, termo, (ingressoId) => primeiraEntrada(ingressoId) !== null) : [];
  const achados = pessoas.map(({ ingressoId, nome, tipo }) => {
    const entrada = primeiraEntrada(ingressoId);
    return { id: ingressoId, nome, detalhe: entrada ? `${tipo}, já entrou ${quando(entrada.em, agora)}` : tipo };
  });
  const escolher = (id: string) => { const achada = pessoas.find((pessoa) => pessoa.ingressoId === id); if (achada) onEscolher(achada); };
  return <BuscaPeloNome termo={termo} aoDigitar={setTermo} achados={achados} aoEscolher={escolher} />;
}
