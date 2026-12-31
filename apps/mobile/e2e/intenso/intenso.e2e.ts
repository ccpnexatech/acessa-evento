/** Uma das cinco pessoas do teste intenso. E2E_PERFIL escolhe quem; sem ele, este arquivo não roda. */
import { abrirAppNovo, rede } from '../apoio';
import { pausa, PERFIL, resumo, resultados, usarAteOFim } from './apoio';
import * as equipe from './equipe';
import * as organizacao from './organizacao';
import * as participante from './participante';
import * as portaria from './portaria';
import * as visitante from './visitante';

const PESSOAS = { visitante, participante, portaria, equipe, organizacao } as const;
const MINUTOS = Number(process.env.E2E_MINUTOS ?? '30');
const INICIO = Number(process.env.E2E_INICIO ?? '0');
const pessoa = PESSOAS[PERFIL as keyof typeof PESSOAS];

(pessoa ? describe : describe.skip)('Uso intenso', () => {
  it(`${PERFIL} usa o app sem parar`, async () => {
    if (!pessoa) return;
    rede(true);
    await abrirAppNovo();
    if (INICIO > Date.now()) await pausa(INICIO - Date.now());
    await pessoa.comecar();
    await usarAteOFim(MINUTOS, pessoa.dia);
    const linhas = resumo();
    if (resultados.some((resultado) => !resultado.certo)) throw new Error(`Houve falhas:\n${linhas.join('\n')}`);
  }, (MINUTOS + 25) * 60_000);
});
