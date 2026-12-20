/**
 * Preset do Tailwind do kit (ADR 0049): as classes do app falam a língua da
 * cartela. Cada cor é uma variável que o ProvedorKit preenche com o tema da
 * vez (claro, escuro, alto contraste e a chave do evento), então trocar o
 * tema não muda nenhuma classe.
 */
const papeis = [
  'fundo', 'superficie', 'superficie-suave', 'texto', 'texto-suave', 'borda', 'borda-controle',
  'marca', 'sobre-marca', 'marca-clara', 'marca-suave', 'sobre-marca-suave', 'marca-forte',
  'destaque', 'sobre-destaque', 'sucesso', 'sucesso-suave', 'aviso', 'aviso-suave',
  'erro', 'erro-suave', 'vivo', 'vivo-suave', 'foco',
];

const cores = Object.fromEntries(papeis.map((papel) => [papel, `var(--cor-${papel})`]));

module.exports = {
  theme: {
    extend: {
      colors: cores,
      fontFamily: {
        regular: ['PlusJakartaSans_400Regular'],
        media: ['PlusJakartaSans_500Medium'],
        seminegrito: ['PlusJakartaSans_600SemiBold'],
        negrito: ['PlusJakartaSans_700Bold'],
        extranegrito: ['PlusJakartaSans_800ExtraBold'],
      },
      borderRadius: {
        bloco: '24px',
        cartao: '28px',
        pilula: '9999px',
      },
      boxShadow: {
        suave: '0 6px 18px rgba(16, 24, 22, 0.06)',
        cartao: '0 14px 32px rgba(16, 24, 22, 0.08)',
        flutuante: '0 16px 36px rgba(16, 24, 22, 0.14)',
      },
    },
  },
  papeis,
};
