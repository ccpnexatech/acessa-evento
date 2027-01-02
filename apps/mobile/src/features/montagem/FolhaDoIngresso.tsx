/** "Quanto custa entrar?": o preço e as vagas; em branco é de graça e sem limite. */
import { useState } from 'react';
import { CampoTexto, FolhaQueSobe } from '@acessa-evento/ui';
import { useEnvio } from '../../shared/hooks/useEnvio';
import { precoGuardado } from './ingresso';
import { useGuardarIngresso } from './useGuardarIngresso';

const soNumeros = (texto: string): string => texto.replace(/\D/g, '').slice(0, 6);

export function FolhaDoIngresso({ aoFechar }: { readonly aoFechar: () => void }) {
  const { atuais, guardar } = useGuardarIngresso();
  const [preco, setPreco] = useState(precoGuardado(atuais));
  const { enviando, erro, setErro, enviar } = useEnvio();
  const mudar = (parte: Partial<typeof preco>) => { setPreco({ ...preco, ...parte }); setErro(null); };
  const pronto = () => void enviar(async () => { await guardar(preco); aoFechar(); });
  return (
    <FolhaQueSobe titulo="Quanto custa entrar?" texto="Deixe em branco para ser gratuito." onFechar={aoFechar} botao="Pronto" aoConfirmar={pronto} carregando={enviando} erro={erro} outro="Decidir depois" aoOutro={aoFechar}>
      <CampoTexto cinza rotulo="Preço em reais" value={preco.reais} onChangeText={(texto) => mudar({ reais: soNumeros(texto) })} placeholder="Gratuito" keyboardType="number-pad" />
      <CampoTexto cinza rotulo="Vagas" value={preco.vagas} onChangeText={(texto) => mudar({ vagas: soNumeros(texto) })} placeholder="Sem limite" keyboardType="number-pad" />
    </FolhaQueSobe>
  );
}
