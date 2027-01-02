/** Colar uma lista de quem vai falar: uma pessoa por linha, do texto ou da planilha. */
import { useState } from 'react';
import { CampoTexto, FolhaQueSobe } from '@acessa-evento/ui';
import { useEnvio } from '../../shared/hooks/useEnvio';
import { lerPessoas } from './leitura';
import { useMontagem } from './ProvedorDaMontagem';

const EXEMPLO = 'Bruno Lima, professor\nCarla Dias, pedagoga';

export function FolhaDaLista({ aoFechar }: { readonly aoFechar: () => void }) {
  const { evento, api, buscarListas } = useMontagem();
  const [texto, setTexto] = useState('');
  const { enviando, erro, setErro, enviar } = useEnvio();
  const pessoas = lerPessoas(texto);
  const colocar = () => {
    if (!pessoas.length) return setErro('Escreva pelo menos um nome.');
    void enviar(async () => {
      for (const { nome, cargo } of pessoas) await api.criar(evento.slug, 'palestrantes', { nome, ...(cargo ? { cargo } : {}), situacao: 'falta_convidar' });
      await buscarListas('palestrantes');
      aoFechar();
    });
  };
  return (
    <FolhaQueSobe titulo="Cole a lista" texto="Uma pessoa por linha: nome e cargo." onFechar={aoFechar} carregando={enviando} erro={erro} outro="Fechar" aoOutro={aoFechar}
      botao={pessoas.length ? `Colocar ${pessoas.length} ${pessoas.length === 1 ? 'pessoa' : 'pessoas'}` : 'Colocar'} aoConfirmar={colocar}>
      <CampoTexto cinza multiline rotulo="Lista de pessoas" rotuloNoTitulo value={texto} onChangeText={(novo) => { setTexto(novo); setErro(null); }} placeholder={EXEMPLO} />
    </FolhaQueSobe>
  );
}
