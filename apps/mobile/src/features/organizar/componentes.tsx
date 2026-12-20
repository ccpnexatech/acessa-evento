/** Peças de "Montar meu evento" usadas em mais de uma tela da feature. */
import { CampoTexto, Foto } from '@acessa-evento/ui';
import { errosDaCapa } from './modelo';
import type { CamposCapa, Erros } from './modelo';

/**
 * Endereço e descrição da foto da capa, com a prévia quando os dois estão
 * certos. A prévia só aparece com descrição: o leitor de tela a lê como lerá
 * o cartão (ADR 0046).
 */
export function CamposDaCapa({ valor, erros, onMudar }: { valor: CamposCapa; erros: Erros; onMudar: (parcial: Partial<CamposCapa>) => void }) {
  const pronta = valor.capaUrl.trim() && !Object.keys(errosDaCapa(valor)).length;
  return (
    <>
      <CampoTexto
        rotulo="Endereço da foto"
        dica="Comece com https://. Use uma foto que você pode publicar."
        value={valor.capaUrl}
        onChangeText={(texto) => onMudar({ capaUrl: texto })}
        erro={erros.capaUrl ?? null}
        keyboardType="url"
        autoCapitalize="none"
        autoCorrect={false}
        maxLength={300}
      />
      <CampoTexto
        rotulo="O que a foto mostra"
        dica="Quem não enxerga ouve este texto. Ex.: banda de forró no palco, com o público dançando"
        value={valor.capaDescricao}
        onChangeText={(texto) => onMudar({ capaDescricao: texto })}
        erro={erros.capaDescricao ?? null}
        maxLength={200}
      />
      {pronta ? <Foto uri={valor.capaUrl.trim()} descricao={valor.capaDescricao.trim()} /> : null}
    </>
  );
}
