/** Termos e privacidade dentro do app: funcionam sem internet e com leitor de tela. */
import { Paragrafo, Secao, Tela } from '@acessa-evento/ui';
import type { Documento } from './textos';

export function TelaTexto({ documento, onVoltar }: { readonly documento: Documento; readonly onVoltar: () => void }) {
  const [ano, mes, dia] = documento.versao.split('-');
  return (
    <Tela titulo={documento.titulo} voltar={onVoltar} sobretitulo={`Versão de ${dia}/${mes}/${ano}`}>
      {documento.secoes.map((secao) => (
        <Secao key={secao.titulo} titulo={secao.titulo}>
          {secao.paragrafos.map((paragrafo) => (
            <Paragrafo key={paragrafo}>{paragrafo}</Paragrafo>
          ))}
        </Secao>
      ))}
    </Tela>
  );
}
