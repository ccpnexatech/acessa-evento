/** Busca nas credenciais do evento, sem acento, dizendo a categoria de cada pessoa. */
import { useState } from 'react';
import { BuscaPeloNome } from '../../shared/portao/BuscaPeloNome';
import { NOME_DA_CATEGORIA } from '../../shared/portao/rotulos';
import { buscarCredencial } from './explicacao';
import type { Credencial } from './modelo';
import { useLeitor } from './ProvedorLeitor';

export function BuscaDoLeitor({ onEscolher }: { readonly onEscolher: (credencial: Credencial) => void }) {
  const { pacote } = useLeitor();
  const [termo, setTermo] = useState('');
  const credenciais = pacote ? buscarCredencial(pacote, termo) : [];
  const achados = credenciais.map(({ id, nome, categoria }) => ({ id, nome, detalhe: NOME_DA_CATEGORIA[categoria] ?? categoria }));
  const escolher = (id: string) => { const achada = credenciais.find((credencial) => credencial.id === id); if (achada) onEscolher(achada); };
  return <BuscaPeloNome termo={termo} aoDigitar={setTermo} achados={achados} aoEscolher={escolher} />;
}
