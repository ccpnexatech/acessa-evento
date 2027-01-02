/** "Como você quer começar?": fazer a primeira ou colar o que já existe num texto ou numa planilha. */
import { Bloco, LinhaComSinal, Secao } from '@acessa-evento/ui';

interface Props { readonly jaTemOutroDia: boolean; readonly aoFazer: () => void; readonly aoColar: () => void }

export const ComecarAProgramacao = ({ jaTemOutroDia, aoFazer, aoColar }: Props) => (
  <Secao forte titulo={jaTemOutroDia ? 'Nada neste dia ainda' : 'Como você quer começar?'}>
    <Bloco>
      <LinhaComSinal nome="Fazer a primeira" detalhe="Nome, hora e pronto" icone="mais" cheio onPress={aoFazer} />
      <LinhaComSinal nome="Colar um texto" detalhe="Do WhatsApp, do e-mail ou do site" icone="mensagem" onPress={aoColar} />
      <LinhaComSinal nome="Trazer de uma planilha" detalhe="Copie as linhas e cole aqui" icone="texto" onPress={aoColar} />
    </Bloco>
  </Secao>
);
