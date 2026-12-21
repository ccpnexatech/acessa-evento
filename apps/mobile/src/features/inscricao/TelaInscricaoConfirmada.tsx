/** Fim da inscrição: o ingresso já está no celular e funciona sem internet. */
import { Botao, Paragrafo, Tela } from '@acessa-evento/ui';
import type { Ingresso } from './modelo';

export function TelaInscricaoConfirmada({ evento, ingresso, onVerIngresso }: { readonly evento: string; readonly ingresso: Ingresso; readonly onVerIngresso: () => void }) {
  return (
    <Tela titulo={`Inscrição confirmada: ${evento}`} rodape={<Botao rotulo="Ver meu ingresso" onPress={onVerIngresso} />}>
      <Paragrafo>{`Ingresso ${ingresso.tipo}. Ele já está na aba Ingresso e funciona sem internet.`}</Paragrafo>
      <Paragrafo secundario>Enviamos o recibo para o seu e-mail.</Paragrafo>
    </Tela>
  );
}
