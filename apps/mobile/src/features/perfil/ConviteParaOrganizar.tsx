/** Chamada para montar um evento (G1), em destaque no Perfil. */
import { Botao, Cartao, Texto } from '@acessa-evento/ui';

export function ConviteParaOrganizar({ onOrganizar }: { readonly onOrganizar: () => void }) {
  return (
    <Cartao>
      <Texto variante="subtitulo">Você organiza eventos?</Texto>
      <Texto tom="suave">Crie em quatro perguntas e veja quem vai, tudo pelo celular.</Texto>
      <Botao variante="secundario" icone="organizar" rotulo="Meus eventos" onPress={onOrganizar} />
    </Cartao>
  );
}
