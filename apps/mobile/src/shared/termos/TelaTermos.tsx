/** Termos e privacidade na mesma tela, cada assunto numa linha que abre (ADR 0058). Funciona sem internet e com leitor de tela. */
import { useState } from 'react';
import { AbasEmPilula, Bloco, Tela, Texto } from '@acessa-evento/ui';
import { AssuntoQueAbre } from './AssuntoQueAbre';
import { PRIVACIDADE, TERMOS } from './textos';

const DOCUMENTOS = { termos: TERMOS, privacidade: PRIVACIDADE } as const;
export type QualDocumento = keyof typeof DOCUMENTOS;
const ABAS = [{ valor: 'termos', rotulo: 'Termos' }, { valor: 'privacidade', rotulo: 'Privacidade' }] as const;

export function TelaTermos({ inicial, onVoltar }: { readonly inicial: QualDocumento; readonly onVoltar: () => void }) {
  const [qual, setQual] = useState<QualDocumento>(inicial);
  const documento = DOCUMENTOS[qual];
  const [ano, mes, dia] = documento.versao.split('-');
  return (
    <Tela titulo="Termos e privacidade" voltar={onVoltar}>
      <AbasEmPilula rotulo="Documento" opcoes={ABAS} escolhida={qual} aoEscolher={(valor) => setQual(valor as QualDocumento)} />
      <Bloco>{documento.secoes.map((secao) => <AssuntoQueAbre key={`${qual}-${secao.titulo}`} titulo={secao.titulo} paragrafos={secao.paragrafos} />)}</Bloco>
      <Texto variante="legenda" tom="suave" className="px-1.5">{`Versão de ${dia}/${mes}/${ano}.`}</Texto>
    </Tela>
  );
}
