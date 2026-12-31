/** Fim da vitrine: convite para quem quer montar o próprio evento. */
import { Botao, Cartao, Paragrafo, Titulo } from '@acessa-evento/ui';

export function ChamadaParaOrganizar({ onOrganizar }: { readonly onOrganizar: () => void }) {
  return (
    <Cartao>
      <Titulo nivel="cartao">Vai organizar um evento?</Titulo>
      <Paragrafo secundario>São quatro perguntas, e o ingresso já nasce pronto.</Paragrafo>
      <Botao variante="secundario" icone="organizar" rotulo="Criar meu evento" onPress={onOrganizar} />
    </Cartao>
  );
}
