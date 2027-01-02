/** O convite para quem vai falar: sai pelo WhatsApp ou por onde a pessoa quiser, e a resposta já vem no jeito de colar na lista. */
import { useState } from 'react';
import { Share } from 'react-native';
import { FolhaQueSobe } from '@acessa-evento/ui';
import { useEnvio } from '../../shared/hooks/useEnvio';
import { useMontagem } from './ProvedorDaMontagem';

export function FolhaDoConvite({ aoFechar }: { readonly aoFechar: () => void }) {
  const { evento } = useMontagem();
  const [mandou, setMandou] = useState(false);
  const { enviando, erro, enviar } = useEnvio();
  const mandar = () => void enviar(async () => {
    await Share.share({ message: `Você vai falar em ${evento.nome}. Responda com o seu nome e o que você faz, assim: Bruno Lima, professor de Libras.` });
    setMandou(true);
  });
  return (
    <FolhaQueSobe titulo="Convite pronto" texto="Quem recebe responde com o próprio nome e cargo. Depois é só colar em “Trazer uma lista”." onFechar={aoFechar} botao={mandou ? 'Mandar para mais alguém' : 'Mandar convite'} aoConfirmar={mandar} carregando={enviando} erro={erro} outro="Fechar" aoOutro={aoFechar} />
  );
}
