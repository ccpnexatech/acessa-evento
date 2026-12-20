/** Termos e privacidade dentro do app: funcionam sem internet e com leitor de tela. */
import { Paragrafo, Secao, Tela } from '../../shared/ui/componentes';
import type { Documento } from './textos';

export function TelaTexto({ documento, onVoltar }: { readonly documento: Documento; readonly onVoltar: () => void }) {
  const [ano, mes, dia] = documento.versao.split('-');
  return (
    <Tela titulo={documento.titulo} voltar={onVoltar} sobretitulo={`Versão de ${dia}/${mes}/${ano}`}>
      {documento.secoes.map((s) => (
        <Secao key={s.titulo} titulo={s.titulo}>
          {s.paragrafos.map((p) => (
            <Paragrafo key={p}>{p}</Paragrafo>
          ))}
        </Secao>
      ))}
    </Tela>
  );
}
