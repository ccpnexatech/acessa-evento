-- Banco de TESTE do Picote: 30 eventos fictícios de 2025 a 2027, com gente, entradas,
-- opiniões, avisos e lista de espera. Nunca rodar em produção: quem chama confere
-- (src/main/demonstracao.ts). Nomes, organizações e números são inventados.
-- Contas para entrar: 1 = organiza, 2 = participa, 3 = portaria, 4 = equipe de programação e avisos (e-mails em demonstracao.ts).
do $$
declare
  nomes text[] := string_to_array('Ana,Antônio,Aline,André,Beatriz,Bruno,Camila,Carlos,Cícera,Cláudio,Daniela,Diego,Edilene,Eduardo,Elisa,Emanuel,Fabiana,Felipe,Francisca,Francisco,Gabriela,Geovane,Helena,Hugo,Ingrid,Ivan,Janaína,João,Jéssica,José,Karine,Kauã,Larissa,Leandro,Letícia,Lucas,Luciana,Luiz,Maria,Marcos,Mariana,Mateus,Natália,Nilton,Patrícia,Paulo,Raíssa,Rafael,Renata,Rodrigo,Sabrina,Samuel,Sílvia,Tiago,Vanessa,Vicente,Vitória,Wesley,Yasmin,Zilda', ',');
  sobrenomes text[] := string_to_array('Alencar,Almeida,Araújo,Barbosa,Barros,Batista,Bezerra,Brito,Cardoso,Carvalho,Cavalcante,Coelho,Costa,Cruz,Dantas,Dias,Farias,Feitosa,Fernandes,Ferreira,Freitas,Gomes,Gonçalves,Holanda,Leite,Lima,Lopes,Macedo,Maia,Marques,Martins,Medeiros,Melo,Mendes,Moura,Nascimento,Nogueira,Oliveira,Pereira,Pinheiro,Queiroz,Ramos,Ribeiro,Rocha,Rodrigues,Sampaio,Santos,Silva,Soares,Sousa,Teixeira,Torres,Vasconcelos,Viana', ',');
  boas text[] := array['Tudo no horário e muito bem sinalizado.', 'A equipe ajudou desde a entrada.', 'Volto no ano que vem com a família.', 'O intérprete estava bem posicionado, deu para acompanhar tudo.', 'Entrei em menos de um minuto com o QR.', 'Gostei muito, só faltou mais sombra.', 'Conteúdo bom e gente acolhedora.', 'A rampa da entrada fez diferença para mim.', 'Melhor edição até agora.', 'Ambiente tranquilo, levei meu filho e ele amou.'];
  medias text[] := array['Foi bom, mas o som estava baixo no fundo.', 'A fila do lanche demorou.', 'Gostei, mas começou meia hora atrasado.', 'Faltou indicar melhor onde ficavam os banheiros.'];
  ruins text[] := array['Não consegui estacionar perto.', 'A legenda travou na segunda parte.', 'Muito cheio, ficou difícil andar de cadeira de rodas.'];
  ev record; alvo uuid; org uuid; tipo1 uuid; tipo2 uuid; ate timestamptz; d date; tema_padrao jsonb :=
    '{"cor_primaria":"#0a5c69","cor_destaque":"#f2b23a","fonte":"Lexend","arredondamento":"medio","logo_url":null}';
begin
  if exists (select 1 from evento where slug = 'corrida-da-serra-2025') then return; end if;
  perform setseed(0.2027);

  insert into pessoa (id, email_cifrado, email_hash, nome_cracha, criada_em)
  select md5('demo-pessoa-' || n)::uuid, '\x00', sha256(convert_to('demonstracao:' || n, 'UTF8')),
         case n when 1 then 'Rita Alencar' when 2 then 'Marina Alves' when 3 then 'Davi Moura' when 4 then 'Lia Torres'
           else nomes[1 + floor(random() * array_length(nomes, 1))] || ' ' || sobrenomes[1 + floor(random() * array_length(sobrenomes, 1))] end,
         timestamptz '2025-01-10' + random() * interval '700 days'
  from generate_series(1, 2400) n;
  insert into consentimento (pessoa_id, versao_termos, aceito_em)
  select p.id, '2026-12-31', p.criada_em from pessoa p where p.email_cifrado = '\x00';

  for ev in select * from (values
    ('semana-do-livro-do-interior-2025', 'Semana do Livro do Interior', date '2025-03-19', date '2025-03-23', 'Praça Padre Cícero, Juazeiro do Norte', 'feira', 'livros', 'Instituto Sertão Leitor', 1200, 974, 0, '{libras,acesso_sem_degraus}', '{livros,leitura,infantil}', 'Cinco dias de lançamentos, troca de livros e contação de histórias. Tem espaço para bebês e sessão com intérprete todas as tardes.', 'confirmado', true),
    ('corrida-da-serra-2025', 'Corrida da Serra 2025', '2025-05-18', '2025-05-18', 'Praça do Teatrinho, Guaramiranga', 'esporte', 'corrida', 'Associação Passos da Serra', 900, 861, 7000, '{acesso_sem_degraus}', '{corrida,serra,5 km,10 km}', 'Percursos de 5 e 10 km no friozinho da serra, com hidratação a cada 2 km e café da manhã na chegada.', 'confirmado', true),
    ('arraia-do-quintal-2025', 'Arraiá do Quintal 2025', '2025-06-21', '2025-06-21', 'Vila do Artesão, Campina Grande', 'show', 'forro', 'Coletivo Maré Alta', 1500, 1500, 0, '{libras,acesso_sem_degraus}', '{forró,são joão,quadrilha}', 'Três trios pé de serra, quadrilha improvisada e comida de milho. A pista tem área reservada para cadeira de rodas.', 'confirmado', true),
    ('encontro-de-libras-do-cariri-2025', 'Encontro de Libras do Cariri 2025', '2025-08-23', '2025-08-23', 'Centro de Convenções do Cariri, Crato', 'encontro', 'libras', 'Escola Mãos que Falam', 220, 183, 0, '{libras,legenda,acesso_sem_degraus}', '{libras,surdos,educação}', 'Um dia inteiro em Libras: rodas de conversa, jogos e poesia sinalizada. Quem está aprendendo também é bem-vindo.', 'confirmado', true),
    ('mostra-curta-o-sertao-2025', 'Mostra Curta o Sertão 2025', '2025-09-17', '2025-09-20', 'Cine Teatro Municipal, Quixadá', 'festival', 'cinema', 'Cineclube Jangada', 480, 402, 0, '{legenda,audiodescricao}', '{cinema,curtas,sertão}', 'Quarenta curtas feitos no Nordeste, com conversa com quem dirigiu depois de cada sessão.', 'confirmado', true),
    ('feira-feito-a-mao-2025', 'Feira Feito à Mão 2025', '2025-10-10', '2025-10-12', 'Parque Adahil Barreto, Fortaleza', 'feira', 'feira', 'Rede Feito à Mão', 2000, 1312, 0, '{acesso_sem_degraus}', '{artesanato,renda,barro}', 'Oitenta artesãos do Ceará, oficinas de renda e barro e praça de alimentação na sombra das árvores.', 'confirmado', true),
    ('jornada-de-enfermagem-do-agreste-2025', 'Jornada de Enfermagem do Agreste', '2025-11-06', '2025-11-08', 'Polo Universitário, Caruaru', 'congresso', 'conversa', 'Rede Cuidar Agreste', 400, 356, 12000, '{legenda,acesso_sem_degraus}', '{saúde,enfermagem,cuidado}', 'Palestras e oficinas práticas sobre urgência, saúde da família e cuidado de quem cuida.', 'confirmado', true),
    ('maratona-mare-de-codigo-2025', 'Maratona Maré de Código', '2025-11-29', '2025-11-30', 'Armazém do Porto, Recife', 'encontro', 'pixel', 'Maré Tecnologia Aberta', 180, 164, 0, '{acesso_sem_degraus}', '{programação,hackathon,tecnologia}', 'Trinta e seis horas para criar soluções para o transporte público, em equipes de até cinco pessoas.', 'confirmado', true),
    ('natal-na-praca-2025', 'Natal na Praça', '2025-12-20', '2025-12-20', 'Praça São João, Sobral', 'cultura', 'arcos', 'Coletivo Maré Alta', 800, 517, 0, '{libras,audiodescricao,acesso_sem_degraus}', '{natal,coral,família}', 'Coral de vozes da cidade, presépio ao vivo e ceia compartilhada. Leve um prato e uma cadeira.', 'confirmado', true),
    ('fotografia-popular-2026', 'Oficina de Fotografia Popular', '2026-01-24', '2026-01-24', 'Casa do Maranhão, São Luís', 'curso', 'quadros', 'Olho de Rua', 30, 30, 0, '{acesso_sem_degraus}', '{fotografia,celular,centro histórico}', 'Uma manhã de prática com o celular pelas ruas do centro e uma tarde para escolher e imprimir as fotos.', 'confirmado', true),
    ('bloco-sem-barreiras-2026', 'Bloco Sem Barreiras', '2026-02-14', '2026-02-14', 'Largo do Amparo, Olinda', 'show', 'barras', 'Coletivo Maré Alta', 2500, 2087, 0, '{libras,audiodescricao,acesso_sem_degraus}', '{carnaval,frevo,inclusão}', 'Bloco de rua com trajeto plano, corda larga para cadeira de rodas e ponto de descanso com protetor de ouvido.', 'confirmado', true),
    ('educacao-inclusiva-2026', 'Congresso Nordestino de Educação Inclusiva', '2026-03-25', '2026-03-28', 'Espaço Cultural, João Pessoa', 'congresso', 'conversa', 'Escola Mãos que Falam', 850, 792, 18000, '{libras,legenda,audiodescricao,acesso_sem_degraus}', '{educação,inclusão,professores}', 'Quatro dias para trocar práticas de sala de aula. Todas as palestras têm Libras, legenda e audiodescrição.', 'confirmado', true),
    ('pedal-das-dunas-2026', 'Pedal das Dunas', '2026-04-19', '2026-04-19', 'Via Costeira, Natal', 'esporte', 'corrida', 'Pedala Potiguar', 600, 438, 0, '{}', '{bicicleta,passeio,praia}', 'Passeio de 18 km em ritmo leve, com carro de apoio e bicicletas adaptadas para quem precisar.', 'confirmado', true),
    ('semana-do-livro-do-interior-2026', 'Semana do Livro do Interior 2026', '2026-05-13', '2026-05-17', 'Praça Padre Cícero, Juazeiro do Norte', 'feira', 'livros', 'Instituto Sertão Leitor', 1500, 1238, 0, '{libras,audiodescricao,acesso_sem_degraus}', '{livros,leitura,cordel}', 'A segunda edição tem mais autores da região, um dia só de cordel e livros em braile para levar emprestado.', 'confirmado', true),
    ('corrida-da-serra-2026', 'Corrida da Serra 2026', '2026-05-24', '2026-05-24', 'Praça do Teatrinho, Guaramiranga', 'esporte', 'corrida', 'Associação Passos da Serra', 1200, 1200, 8000, '{acesso_sem_degraus}', '{corrida,serra,5 km,10 km}', 'Novo percurso de 5 km sem escada, categoria para cadeira de rodas e guia voluntário para quem não enxerga.', 'confirmado', true),
    ('arraia-do-quintal-2026', 'Arraiá do Quintal 2026', '2026-06-20', '2026-06-20', 'Vila do Artesão, Campina Grande', 'show', 'forro', 'Coletivo Maré Alta', 1800, 1743, 0, '{libras,acesso_sem_degraus}', '{forró,são joão,quadrilha}', 'O quintal cresceu: dois palcos, quadrilha inclusiva e fogueira cenográfica sem fumaça.', 'confirmado', true),
    ('festival-gosto-de-mare-2026', 'Festival Gosto de Maré', '2026-07-24', '2026-07-26', 'Orla de Atalaia, Aracaju', 'festival', 'barras', 'Cozinha da Maré', 3000, 2316, 0, '{acesso_sem_degraus}', '{comida,frutos do mar,música}', 'Vinte cozinhas de praia, aulas abertas e música no fim da tarde. Tem opções sem glúten e sem lactose.', 'confirmado', true),
    ('copa-de-futsal-dos-bairros-2026', 'Copa de Futsal dos Bairros', '2026-08-08', '2026-08-16', 'Ginásio do Parque, Teresina', 'esporte', 'bola', 'Liga dos Bairros', 700, 583, 0, '{acesso_sem_degraus}', '{futsal,bairro,torneio}', 'Dezesseis times de bairro, com jogo de abertura de futebol de cinco para pessoas cegas.', 'confirmado', true),
    ('mostra-curta-o-sertao-2026', 'Mostra Curta o Sertão 2026', '2026-09-16', '2026-09-19', 'Cine Teatro Municipal, Quixadá', 'festival', 'cinema', 'Cineclube Jangada', 480, 467, 0, '{libras,legenda,audiodescricao}', '{cinema,curtas,sertão}', 'Cinquenta e dois curtas, sessão relaxada com luz acesa e som baixo, e um júri de estudantes.', 'confirmado', true),
    ('encontro-de-libras-do-cariri-2026', 'Encontro de Libras do Cariri 2026', '2026-09-26', '2026-09-26', 'Centro de Convenções do Cariri, Crato', 'encontro', 'libras', 'Escola Mãos que Falam', 300, 271, 0, '{libras,legenda,acesso_sem_degraus}', '{libras,surdos,educação}', 'Oficinas para famílias ouvintes de crianças surdas e campeonato de poesia sinalizada.', 'confirmado', true),
    ('feira-feito-a-mao-2026', 'Feira Feito à Mão 2026', '2026-10-09', '2026-10-12', 'Parque Adahil Barreto, Fortaleza', 'feira', 'feira', 'Rede Feito à Mão', 2400, 1894, 0, '{libras,acesso_sem_degraus}', '{artesanato,renda,barro}', 'Cem artesãos, um corredor só de quem está começando e horário calmo na manhã de segunda.', 'confirmado', true),
    ('mare-dev-2026', 'Maré Dev 2026', '2026-11-12', '2026-11-14', 'Armazém do Porto, Recife', 'congresso', 'pixel', 'Maré Tecnologia Aberta', 650, 612, 9000, '{libras,legenda,acesso_sem_degraus}', '{programação,tecnologia,carreira}', 'Três trilhas sobre desenvolvimento, dados e acessibilidade digital, e uma sala de mentoria aberta o dia todo.', 'confirmado', true),
    ('luau-acessivel-2026', 'Luau Acessível', '2026-12-12', '2026-12-12', 'Praia do Futuro, Fortaleza', 'show', 'aneis', 'Coletivo Maré Alta', 400, 236, 0, '{libras,acesso_sem_degraus}', '{luau,praia,música}', 'Violão, esteira até a beira do mar e cadeiras anfíbias para quem quiser entrar na água.', 'cancelado', true),
    ('ceramica-para-todas-as-maos', 'Cerâmica para Todas as Mãos', '2026-12-28', '2027-01-08', 'Ateliê da Beira, Fortaleza', 'curso', 'quadros', 'Rede Feito à Mão', 24, 22, 0, '{libras,audiodescricao,acesso_sem_degraus}', '{cerâmica,oficina,férias}', 'Turma de férias para fazer a primeira peça, do barro ao forno. As bancadas têm altura regulável.', 'confirmado', true),
    ('ferias-no-museu-2027', 'Férias no Museu', '2027-01-16', '2027-01-17', 'Museu da Cidade, Fortaleza', 'cultura', 'quadros', 'Olho de Rua', 120, 120, 0, '{libras,audiodescricao,acesso_sem_degraus}', '{museu,crianças,férias}', 'Dois dias de jogos, desenho e visita com lanterna para crianças de 6 a 12 anos e quem vier com elas.', 'confirmado', true),
    ('encontro-de-maes-atipicas-2027', 'Encontro de Mães Atípicas', '2027-01-23', '2027-01-23', 'Parque do Cocó, Fortaleza', 'encontro', 'conversa', 'Rede Cuidar Agreste', 150, 94, 0, '{libras,acesso_sem_degraus}', '{maternidade,autismo,apoio}', 'Uma manhã de conversa e descanso. Tem cuidadoras para ficar com as crianças enquanto as mães participam.', 'adiado', true),
    ('roda-de-leitura-no-parque', 'Roda de Leitura no Parque', '2027-02-20', '2027-02-20', 'Parque da Jaqueira, Recife', 'encontro', null, 'Leitores da Jaqueira', 60, 0, 0, '{acesso_sem_degraus}', '{leitura,parque}', 'Cada pessoa leva um livro, lê um trecho em voz alta e troca no final.', 'confirmado', false),
    ('cidades-para-todos-2027', 'Fórum Cidades para Todos', '2027-03-10', '2027-03-12', 'Centro de Eventos do Ceará, Fortaleza', 'congresso', 'arcos', 'Instituto Calçada Viva', 900, 318, 15000, '{libras,legenda,audiodescricao,acesso_sem_degraus}', '{cidade,urbanismo,acessibilidade}', 'Prefeituras, arquitetos e moradores discutem calçada, ônibus e praça. As visitas de campo usam ônibus adaptado.', 'confirmado', true),
    ('corrida-da-serra-2027', 'Corrida da Serra 2027', '2027-05-23', '2027-05-23', 'Praça do Teatrinho, Guaramiranga', 'esporte', 'corrida', 'Associação Passos da Serra', 1400, 205, 0, '{acesso_sem_degraus}', '{corrida,serra,5 km,10 km}', 'Inscrições de graça para o primeiro lote. Percursos de 5 e 10 km e caminhada de 3 km para a família.', 'confirmado', true),
    ('arraia-do-quintal-2027', 'Arraiá do Quintal 2027', '2027-06-19', '2027-06-19', 'Vila do Artesão, Campina Grande', 'show', 'forro', 'Coletivo Maré Alta', 2000, 0, 0, '{libras,acesso_sem_degraus}', '{forró,são joão,quadrilha}', 'Ainda em preparação.', 'confirmado', false)
  ) as v (slug, nome, inicio, fim, local, tipo, arte, organizador, vagas, confirmados, preco, recursos, termos, descricao, situacao, publicado)
  loop
    select o.id into org from organizacao o where o.nome = ev.organizador;
    if org is null then
      insert into organizacao (nome) values (ev.organizador) returning id into org;
      insert into organizacao_membro (organizacao_id, pessoa_id, papel) values (org, md5('demo-pessoa-1')::uuid, 'dono');
    end if;
    insert into evento (slug, nome, inicio, fim, local, publicado, tema, descricao, inscricoes_abertas, recursos_oferecidos, tipo, termos, organizacao_id,
                        arte, conferido_em, conferencia_pedida_em, situacao, situacao_motivo, situacao_em, inicio_anterior, horas_certificado, idade_minima, menor_com_responsavel, criado_em)
    values (ev.slug, ev.nome, ev.inicio, ev.fim, ev.local, ev.publicado, tema_padrao, ev.descricao, ev.situacao <> 'cancelado', ev.recursos::text[], ev.tipo, ev.termos::text[], org, ev.arte,
            case when ev.publicado then least(now(), ev.inicio) - interval '64 days' end,
            case when ev.slug = 'roda-de-leitura-no-parque' then now() - interval '5 hours' end,
            ev.situacao, case ev.situacao when 'adiado' then 'O espaço das crianças ainda está em reforma' when 'cancelado' then 'Previsão de ressaca forte no mar' end,
            case when ev.situacao <> 'confirmado' then least(now() - interval '6 days', ev.inicio - interval '2 days') end,
            case when ev.situacao = 'adiado' then date '2027-01-09' end,
            case when ev.tipo in ('congresso', 'curso', 'encontro') then 4 + 6 * (ev.fim - ev.inicio + 1) end,
            case when ev.slug like 'maratona%' then 16 end, ev.slug like 'maratona%', least(now(), ev.inicio) - interval '70 days')
    returning id into alvo;
    insert into membro_organizacao (evento_id, pessoa_id, papel) values
      (alvo, md5('demo-pessoa-1')::uuid, 'admin'), (alvo, md5('demo-pessoa-3')::uuid, 'credenciamento'),
      (alvo, md5('demo-pessoa-4')::uuid, 'conteudo'), (alvo, md5('demo-pessoa-4')::uuid, 'comunicacao') on conflict do nothing;

    insert into ponto_leitura (evento_id, nome) values (alvo, 'Entrada principal'), (alvo, 'Entrada lateral');

    -- Ingressos: a meia existe onde há preço; no resto, um tipo só.
    insert into tipo_ingresso (evento_id, nome, descricao, preco_centavos, vagas, ordem) values
      (alvo, case when ev.preco > 0 then 'Inteira' else 'Entrada' end, 'Vale para todos os dias.', ev.preco, case when ev.preco > 0 then ceil(ev.vagas * 0.6) else ev.vagas end, 1) returning id into tipo1;
    tipo2 := null;
    if ev.preco > 0 then
      insert into tipo_ingresso (evento_id, nome, descricao, preco_centavos, vagas, ordem, modalidade) values
        (alvo, 'Meia-entrada', 'Leve o documento que dá direito à meia.', ev.preco / 2, ev.vagas - ceil(ev.vagas * 0.6), 2, 'meia') returning id into tipo2;
    end if;

    -- Quem vai: a procura cresce perto do evento. Uns 4% devolveram o ingresso.
    ate := least(now() - interval '20 minutes', ev.inicio + interval '9 hours');
    drop table if exists quem_vai;
    create temp table quem_vai as
      select gen_random_uuid() as pedido, gen_random_uuid() as ingresso, p.id as pessoa, row_number() over () as posicao,
             ate - (random() ^ 1.7) * interval '60 days' as quando
      from (select id from pessoa where email_cifrado = '\x00' and id <> md5('demo-pessoa-1')::uuid
            order by (id = md5('demo-pessoa-2')::uuid and ev.slug in ('corrida-da-serra-2026', 'mostra-curta-o-sertao-2026', 'ceramica-para-todas-as-maos', 'encontro-de-maes-atipicas-2027', 'cidades-para-todos-2027', 'luau-acessivel-2026')) desc, random()
            limit case when ev.confirmados = 0 then 0 else ceil(ev.confirmados * 1.04) end) p;
    alter table quem_vai add column tipo uuid, add column valor integer, add column devolvido boolean;
    update quem_vai q set devolvido = q.posicao > ev.confirmados,
      tipo = case when tipo2 is not null and (q.posicao * 2) % 5 >= 3 then tipo2 else tipo1 end,
      valor = case when tipo2 is not null and (q.posicao * 2) % 5 >= 3 then ev.preco / 2 else ev.preco end;
    insert into pedido (id, pessoa_id, evento_id, tipo_ingresso_id, valor_centavos, metodo, status, chave_idempotencia, criado_em, atualizado_em)
      select pedido, pessoa, alvo, tipo, valor, case when random() < 0.75 then 'pix' else 'cartao' end,
             case when devolvido or (ev.situacao = 'cancelado' and valor > 0) then 'devolvido' else 'aprovado' end, 'demo-' || pedido, quando, quando from quem_vai;
    insert into ingresso (id, pedido_id, pessoa_id, evento_id, tipo_ingresso_id, emitido_em, cancelado_em)
      select ingresso, pedido, pessoa, alvo, tipo, quando, case when devolvido then least(ate, quando + interval '3 days') end from quem_vai;
    update tipo_ingresso t set ocupadas = (select count(*) from ingresso i where i.tipo_ingresso_id = t.id and i.cancelado_em is null) where t.evento_id = alvo;

    -- Programação: quatro horários por dia, até cinco dias.
    insert into sala (evento_id, nome, local, acessibilidade) values
      (alvo, case when ev.tipo in ('esporte') then 'Arena' when ev.tipo in ('show', 'festival') then 'Palco principal' else 'Auditório' end, 'Entrada principal', 'Caminho plano desde a entrada, com piso tátil.'),
      (alvo, case when ev.tipo in ('esporte') then 'Tenda de apoio' else 'Espaço de oficinas' end, 'À direita da entrada', 'Rampa ao lado do balcão de informações.');
    insert into palestrante (evento_id, nome, cargo)
      select alvo, nomes[1 + (n * 7 + length(ev.slug)) % 60] || ' ' || sobrenomes[1 + (n * 11 + length(ev.nome)) % 54],
             (array['Coordenação do evento', 'Pesquisa e extensão', 'Mediação e acessibilidade', 'Convidada da comunidade'])[n] from generate_series(1, 4) n where ev.tipo not in ('esporte', 'show');
    for d in select generate_series(ev.inicio, least(ev.fim, ev.inicio + 4), interval '1 day')::date loop
      insert into atividade (evento_id, sala_id, titulo, resumo, inicio, fim, recursos)
      select alvo, (select s.id from sala s where s.evento_id = alvo order by (s.nome in ('Arena', 'Palco principal', 'Auditório')) = (h.n % 2 = 1) desc limit 1), h.titulo, h.resumo,
             (d + h.hora) at time zone 'America/Fortaleza', (d + h.hora + h.dura) at time zone 'America/Fortaleza', (select coalesce(array_agg(r), '{}') from unnest(ev.recursos::text[]) r where r <> 'acesso_sem_degraus')
      from (select n, x.titulo, x.resumo, x.hora, x.dura from unnest(case
          when ev.tipo = 'esporte' then array['Entrega dos números', 'Aquecimento coletivo', 'Largada', 'Premiação e café']
          when ev.tipo in ('show', 'festival') then array['Abertura dos portões', 'Aula aberta', 'Roda de conversa com os artistas', 'Atração principal']
          when ev.tipo = 'curso' then array['Chegada e materiais', 'Primeira prática', 'Prática em dupla', 'Mostra do que foi feito']
          when ev.tipo in ('feira', 'cultura') then array['Abertura dos estandes', 'Contação de histórias', 'Oficina para iniciantes', 'Apresentação de encerramento']
          else array['Credenciamento e café', 'Palestra de abertura', 'Oficina prática', 'Conversa aberta com o público'] end) with ordinality as t (titulo, n)
        cross join lateral (select t.titulo, (array['Chegue com calma: a equipe ajuda a achar o seu lugar.', 'Para todas as idades, sem precisar de experiência.', 'Vagas por ordem de chegada.', 'Fecha o dia com todo mundo junto.'])[t.n] as resumo,
            (case when ev.tipo = 'esporte' then array[time '05:00', '05:40', '06:00', '08:30'] when ev.tipo in ('show', 'festival') then array[time '16:00', '17:00', '18:30', '20:00'] else array[time '08:00', '09:00', '10:45', '15:00'] end)[t.n] as hora,
            (array[interval '40 minutes', '90 minutes', '75 minutes', '90 minutes'])[t.n] as dura) x) h;
    end loop;
    insert into favorito (pessoa_id, atividade_id) select q.pessoa, a.id from quem_vai q join atividade a on a.evento_id = alvo where not q.devolvido and random() < 0.12;

    -- Peças opcionais.
    insert into patrocinador (evento_id, nome, nivel) select alvo, x.nome, x.nivel from (values ('Padaria Sol Nascente', 'principal'), ('Rádio Comunitária da Vila', 'apoio')) x (nome, nivel) where ev.vagas >= 400;
    if ev.arte = 'corrida' then
      insert into percurso (evento_id, nome, largada, chegada, caminho) values (alvo, '5 km', ev.local, ev.local, 'plano'), (alvo, '10 km', ev.local, ev.local, 'com_subidas');
      insert into retirada_kit (evento_id, lugar, quando) values (alvo, ev.local, 'Na véspera, das 14h às 20h');
    end if;

    -- O que cada pessoa pediu: só enquanto o prazo de guarda não acabou, como em produção.
    if ev.fim + 30 > current_date then
      insert into pedido_acessibilidade (pessoa_id, evento_id, recursos, criado_em, apagar_apos)
        select x.pessoa, alvo, x.pedidos, x.quando, ev.fim + 30 from (
          select q.pessoa, q.quando, (case when q.posicao % 11 in (1, 2, 3, 4) then '{acesso_sem_degraus}' when q.posicao % 11 in (5, 6) then '{libras}' when q.posicao % 11 in (7, 8) then '{legenda}' when q.posicao % 11 = 9 then '{acesso_sem_degraus,acompanhante}' else '{audiodescricao}' end)::text[] as pedidos
          from quem_vai q where not q.devolvido and random() < 0.15) x
        where x.pedidos <@ (ev.recursos::text[] || array['acompanhante']);
    end if;

    -- No dia: de 74% a 93% de quem tinha ingresso entrou, quase todo mundo pelo QR.
    if ev.inicio <= current_date and ev.situacao <> 'cancelado' then
      insert into checkin (id, evento_id, ingresso_id, equipe_id, portao, feito_em, recebido_em, metodo)
        select gen_random_uuid(), alvo, q.ingresso, md5('demo-pessoa-3')::uuid, (array['Entrada principal', 'Entrada principal', 'Entrada lateral'])[1 + q.posicao % 3], greatest(x.em, q.quando + interval '15 minutes'), greatest(x.em, q.quando + interval '15 minutes') + interval '4 seconds', case when random() < 0.94 then 'qr' else 'manual' end
        from quem_vai q cross join lateral (select least(now() - interval '5 minutes', (ev.inicio + (floor(random() * least(ev.fim - ev.inicio + 1, 3))::int) + case when ev.tipo = 'esporte' then time '04:50' when ev.tipo in ('show', 'festival') then time '16:00' else time '07:50' end) at time zone 'America/Fortaleza' + (random() + random()) * interval '70 minutes') as em) x
        where not q.devolvido and (q.pessoa = md5('demo-pessoa-2')::uuid or random() < 0.74 + (length(ev.slug) % 20) * 0.01);
    end if;
    -- Acontecendo agora: duas pessoas esperam a equipe, uma num lugar e outra por mensagem.
    if current_date between ev.inicio and ev.fim and ev.situacao <> 'cancelado' then
      insert into chamado (evento_id, pessoa_id, lugar, ajudas, criado_em)
        select alvo, q.pessoa, case q.ordem when 1 then 'Auditório' end, case q.ordem when 1 then array['libras'] else '{}' end, now() - interval '2 minutes'
        from (select pessoa, row_number() over (order by posicao desc) as ordem from quem_vai where not devolvido and pessoa not in (md5('demo-pessoa-2')::uuid, md5('demo-pessoa-3')::uuid)) q where q.ordem <= 2;
      insert into chamado_mensagem (chamado_id, da_equipe, texto, criada_em) select c.id, false, 'Onde tem água?', now() - interval '6 minutes' from chamado c where c.evento_id = alvo and c.lugar is null;
    end if;
    if ev.fim < current_date and ev.situacao <> 'cancelado' then
      insert into opiniao (pessoa_id, evento_id, nota, texto, criada_em)
        select o.pessoa_id, alvo, o.nota, case when random() < 0.45 then null when o.nota >= 4 then boas[1 + floor(random() * 10)] when o.nota = 3 then medias[1 + floor(random() * 4)] else ruins[1 + floor(random() * 3)] end, least(now(), ev.fim + interval '1 day' + random() * interval '6 days')
        from (select i.pessoa_id, case when s < 0.55 then 5 when s < 0.85 then 4 when s < 0.95 then 3 when s < 0.985 then 2 else 1 end as nota
              from (select c.ingresso_id, random() as s from checkin c where c.evento_id = alvo and random() < 0.31) c join ingresso i on i.id = c.ingresso_id) o;
    end if;

    -- Avisos que a organização mandou.
    if ev.publicado then
      insert into aviso (evento_id, titulo, corpo, urgente, publicar_em, criado_por, criado_em)
        select alvo, x.titulo, x.corpo, x.urgente, x.em, md5('demo-pessoa-1')::uuid, x.em from (values
          ('Falta pouco', 'Confira o endereço e chegue 20 minutos antes. O ingresso funciona sem internet.', false, ev.inicio - interval '4 days'),
          ('Mudou a entrada', 'Hoje a entrada é pela lateral, ao lado da rampa. A equipe está de colete laranja.', true, ev.inicio + interval '7 hours'),
          ('Mudou de dia', 'Agora é em 23/01. O seu ingresso já vale para o novo dia.', true, now() - interval '6 days'),
          ('Foi cancelado', 'O evento não vai mais acontecer. Motivo: previsão de ressaca forte no mar.', true, ev.inicio - interval '2 days')
        ) x (titulo, corpo, urgente, em)
        where x.em <= now() and case x.titulo when 'Mudou de dia' then ev.situacao = 'adiado' when 'Foi cancelado' then ev.situacao = 'cancelado' when 'Mudou a entrada' then ev.situacao = 'confirmado' and length(ev.nome) % 3 = 0 else ev.situacao = 'confirmado' end;
      insert into aviso_lido (pessoa_id, aviso_id, lido_em) select q.pessoa, a.id, least(now(), a.publicar_em + random() * interval '20 hours') from quem_vai q join aviso a on a.evento_id = alvo
        where not q.devolvido and q.pessoa <> md5('demo-pessoa-2')::uuid and random() < 0.68;
      insert into evento_salvo (pessoa_id, evento_id, criado_em) select p.id, alvo, ate - random() * interval '40 days' from pessoa p where p.email_cifrado = '\x00' and random() < 0.03 + ev.confirmados / 30000.0 on conflict do nothing;
    end if;
    if ev.slug = 'ferias-no-museu-2027' then
      insert into lista_espera (pessoa_id, evento_id, criada_em) select p.id, alvo, now() - random() * interval '9 days' from pessoa p
        where p.email_cifrado = '\x00' and p.id not in (select pessoa from quem_vai) and p.id not in (md5('demo-pessoa-1')::uuid, md5('demo-pessoa-3')::uuid)
        order by (p.id = md5('demo-pessoa-2')::uuid) desc, random() limit 37;
    end if;
    if ev.slug in ('cidades-para-todos-2027', 'corrida-da-serra-2027') then
      insert into denuncia (evento_id, pessoa_id, motivo, detalhe, criada_em) select alvo, q.pessoa, 'outro', 'O endereço na página não bate com o do mapa.', now() - interval '2 days' from quem_vai q limit 1;
    end if;
  end loop;
  drop table if exists quem_vai;
  -- A conta nasce antes do primeiro ingresso e do primeiro evento salvo.
  update pessoa p set criada_em = least(p.criada_em, x.primeira - interval '5 minutes')
    from (select pessoa_id, min(em) as primeira from (select pessoa_id, criado_em as em from pedido union all select pessoa_id, criado_em from evento_salvo union all select pessoa_id, criada_em from lista_espera) y group by pessoa_id) x where x.pessoa_id = p.id;
  update consentimento c set aceito_em = p.criada_em from pessoa p where p.id = c.pessoa_id;
end $$;

-- A hora de cada exemplo que não diz (ADR 0058). Pode rodar de novo.
update evento set
  abre = case tipo when 'esporte' then '06:00' when 'show' then '19:00' when 'festival' then '16:00' when 'cultura' then '17:00' else '08:00' end::time,
  fecha = case tipo when 'esporte' then '10:00' when 'show' then '23:00' when 'festival' then '22:00' when 'cultura' then '21:00' else '18:00' end::time
where abre is null;
