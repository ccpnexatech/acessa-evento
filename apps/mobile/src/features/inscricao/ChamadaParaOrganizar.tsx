/** Fim da vitrine: convite para quem quer montar o próprio evento. */
import { Botao, Cartao, Paragrafo, Titulo } from '@acessa-evento/ui';
import { Xilo } from '../../shared/xilo/Xilo';

export function ChamadaParaOrganizar({ onOrganizar }: { readonly onOrganizar: () => void }) {
  return (
    <Cartao>
      <Xilo nome="faixaBandeirolas" largura="cheia" maxima={280} decorativa />
      <Titulo nivel="cartao">Vai organizar um evento?</Titulo>
      <Paragrafo secundario>São quatro perguntas, e o ingresso já nasce pronto.</Paragrafo>
      <Botao variante="secundario" icone="organizar" rotulo="Criar meu evento" onPress={onOrganizar} />
    </Cartao>
  );
}
