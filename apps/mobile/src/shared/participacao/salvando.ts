/** Salvar e tirar vão um de cada vez, e quem pergunta pelos salvos espera o que ainda está a caminho: a lista nunca abre atrasada. */
let ultimo: Promise<unknown> = Promise.resolve();

export function salvarEmOrdem(enviar: () => Promise<void>): Promise<void> {
  const vez = ultimo.then(enviar);
  ultimo = vez.catch(() => undefined);
  return vez;
}

export const depoisDeSalvar = async <Resposta>(perguntar: () => Promise<Resposta>): Promise<Resposta> => {
  await ultimo;
  return perguntar();
};
