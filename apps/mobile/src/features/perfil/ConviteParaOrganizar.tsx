/** Chamada para montar um evento (G1), em destaque no Perfil. */
import { Botao, Cartao, Texto } from '@acessa-evento/ui';

export function ConviteParaOrganizar({ onOrganizar }: { readonly onOrganizar: () => void }) {
  return (
    <Cartao destaque>
      <Texto variante="subtitulo">Vai organizar um evento?</Texto>
      <Texto tom="suave">Crie em 3 passos, com inscrição, ingresso sem internet e acessibilidade desde o começo.</Texto>
      <Botao variante="secundario" icone="organizar" rotulo="Montar meu evento" onPress={onOrganizar} />
    </Cartao>
  );
}
