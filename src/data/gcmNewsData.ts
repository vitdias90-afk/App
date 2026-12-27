import gcmOperacaoImg from '../assets/images/news_politica_coletiva_1798339566685.jpg';
import gcmPatrulhaImg from '../assets/images/news_cidades_mobilidade_1798339567650.jpg';
import gcmTecnologiaImg from '../assets/images/news_tecnologia_servidor_1798339567216.jpg';
import gcmEsporteImg from '../assets/images/news_esportes_estadio_1798339567128.jpg';
import gcmCulturaImg from '../assets/images/news_cultura_festival_1798339568501.jpg';

export type GcmCategory =
  | 'Últimas'
  | 'Operações'
  | 'Legislação'
  | 'Armamento'
  | 'Concursos'
  | 'Cidadania'
  | 'Tecnologia';

export interface GcmArticle {
  id: string;
  slug: string;
  category: Exclude<GcmCategory, 'Últimas'>;
  kicker: string;
  title: string;
  subtitle: string;
  author: string;
  authorRole: string;
  city: string;
  publishedAt: string;
  relativeTime: string;
  readTime: string;
  imageUrl: string;
  imagePosition?: string;
  imageCaption: string;
  featuredHero?: boolean;
  highlightLead?: boolean;
  highlightSecondary?: boolean;
  mostReadRank?: number;
  viewsLabel?: string;
  pullQuote: string;
  paragraphs: string[];
  relatedIds: string[];
}

export interface GcmWebStoryItem {
  id: string;
  category: Exclude<GcmCategory, 'Últimas'>;
  title: string;
  duration: string;
  author: string;
  imageUrl: string;
  imagePosition: string;
  summary: string;
  articleId: string;
}

export interface WeatherCity {
  city: string;
  temp: string;
  condition: string;
  minMax: string;
}

export interface MarketTickerItem {
  label: string;
  value: string;
  change: string;
  direction: 'up' | 'down';
}

export const GCM_NAV_CATEGORIES: GcmCategory[] = [
  'Últimas',
  'Operações',
  'Legislação',
  'Armamento',
  'Concursos',
  'Cidadania',
  'Tecnologia',
];

export const GCM_CATEGORY_STYLES: Record<
  Exclude<GcmCategory, 'Últimas'>,
  {
    badgeBg: string;
    badgeText: string;
    accentText: string;
    borderTop: string;
    tintBg: string;
  }
> = {
  Operações: {
    badgeBg: 'bg-[#1D4ED8]',
    badgeText: 'text-white',
    accentText: 'text-[#1D4ED8]',
    borderTop: 'border-t-[#1D4ED8]',
    tintBg: 'bg-blue-50',
  },
  Legislação: {
    badgeBg: 'bg-[#0B192C]',
    badgeText: 'text-white',
    accentText: 'text-[#0B192C]',
    borderTop: 'border-t-[#0B192C]',
    tintBg: 'bg-slate-100',
  },
  Armamento: {
    badgeBg: 'bg-[#B45309]',
    badgeText: 'text-white',
    accentText: 'text-[#B45309]',
    borderTop: 'border-t-[#B45309]',
    tintBg: 'bg-amber-50',
  },
  Concursos: {
    badgeBg: 'bg-[#047857]',
    badgeText: 'text-white',
    accentText: 'text-[#047857]',
    borderTop: 'border-t-[#047857]',
    tintBg: 'bg-emerald-50',
  },
  Cidadania: {
    badgeBg: 'bg-[#6D28D9]',
    badgeText: 'text-white',
    accentText: 'text-[#6D28D9]',
    borderTop: 'border-t-[#6D28D9]',
    tintBg: 'bg-violet-50',
  },
  Tecnologia: {
    badgeBg: 'bg-[#0F766E]',
    badgeText: 'text-white',
    accentText: 'text-[#0F766E]',
    borderTop: 'border-t-[#0F766E]',
    tintBg: 'bg-teal-50',
  },
};

export const GCM_MARKET_TICKERS: MarketTickerItem[] = [
  { label: 'Dólar', value: 'R$ 5,48', change: '-0,42%', direction: 'down' },
  { label: 'Euro', value: 'R$ 5,94', change: '-0,18%', direction: 'down' },
  { label: 'Ibovespa', value: '134.820 pts', change: '+1,15%', direction: 'up' },
  { label: 'Plantão GCM', value: '24h Ativo', change: 'Estável', direction: 'up' },
];

export const GCM_WEATHER_CITIES: WeatherCity[] = [
  { city: 'São Paulo', temp: '26°C', condition: 'Patrulhamento ostensivo normal', minMax: '19° / 28°' },
  { city: 'Rio de Janeiro', temp: '31°C', condition: 'Operação praia segura', minMax: '23° / 33°' },
  { city: 'Brasília', temp: '24°C', condition: 'Segurança institucional reforçada', minMax: '18° / 26°' },
  { city: 'Belo Horizonte', temp: '25°C', condition: 'Ronda escolar ativa', minMax: '17° / 27°' },
];

export const GCM_ARTICLES: GcmArticle[] = [
  {
    id: 'gcm-porte-funcional',
    slug: 'congresso-avanca-nova-lei-geral-guardas-civis-porte-federal',
    category: 'Legislação',
    kicker: 'SEGURANÇA JURÍDICA',
    title: 'Congresso avança em projeto que consolida porte funcional nacional e prerrogativas para Guardas Civis',
    subtitle:
      'Nova redação unifica regras para atuação ostensiva em todo o território nacional, garantindo segurança jurídica nas ações integradas com polícias estaduais.',
    author: 'Subinspetor Carlos Eduardo',
    authorRole: 'Especialista em Legislação de Segurança',
    city: 'Brasília',
    publishedAt: '26/12/2026 · 14h18',
    relativeTime: 'Há 12 min',
    readTime: '4 min de leitura',
    imageUrl: gcmOperacaoImg,
    imagePosition: 'center center',
    imageCaption: 'Sessão conjunta em Brasília debate regulamentação unificada para as Guardas Civis Municipais. Foto: Agência GCM em Foco',
    featuredHero: true,
    mostReadRank: 1,
    viewsLabel: '148,4 mil leituras',
    pullQuote:
      'A padronização dos procedimentos operacionais e o reconhecimento definitivo das prerrogativas profissionais fortalecem o sistema único de segurança pública.',
    paragraphs: [
      'Representantes de corporações de Guardas Civis de todo o país acompanharam nesta semana a tramitação avançada do novo marco regulatório que estabelece diretrizes unificadas para o exercício das funções de segurança urbana.',
      'O texto consolida o porte de arma funcional em âmbito nacional independentemente do quantitativo populacional do município, além de regulamentar o uso de equipamentos de menor potencial ofensivo e câmeras corporais em patrulhamentos.',
      'Especialistas apontam que a medida reduz divergências jurídicas estaduais e dá retaguarda técnica e legal aos agentes municipais que respondem pelo policiamento ostensivo preventivo em milhares de cidades brasileiras.',
      'Comissões temáticas devem apresentar o texto final para votação em plenário logo após o recesso legislativo.',
    ],
    relatedIds: ['gcm-armamento-especializado', 'gcm-concursos-2027', 'gcm-ronda-escolar'],
  },
  {
    id: 'gcm-armamento-especializado',
    slug: 'guardas-civis-recebem-novos-equipamentos-e-calibres-em-operacoes',
    category: 'Armamento',
    kicker: 'MODERNIZAÇÃO TÁTICA',
    title: 'Prefeituras equipam efetivos com armamento especializado e treinamento em tiro defensivo avançado',
    subtitle:
      'Programas de requalificação anual utilizam simuladores balísticos e técnicas modernas de intervenção urbana com foco na preservação de vidas.',
    author: 'Inspetora Mariana Souza',
    authorRole: 'Instrutora de Armamento e Tiro',
    city: 'São Paulo',
    publishedAt: '26/12/2026 · 13h45',
    relativeTime: 'Há 28 min',
    readTime: '5 min de leitura',
    imageUrl: gcmTecnologiaImg,
    imagePosition: 'center top',
    imageCaption: 'Treinamento tático e requalificação balística para efetivos das Guardas Municipais. Foto: GCM em Foco',
    featuredHero: true,
    highlightSecondary: true,
    mostReadRank: 3,
    viewsLabel: '96,2 mil leituras',
    pullQuote:
      'O investimento em capacitação continuada e armamento de alta confiabilidade garante resposta rápida e segura em ocorrências de crise.',
    paragraphs: [
      'Corporações municipais de segurança pública intensificaram os cronogramas de requalificação anual para o efetivo operacional, incorporando pistolas em calibres de maior poder de parada e carabinas semiautomáticas para uso em patrulhamento tático especializado.',
      'Os cursos seguem matriz curricular nacional com módulos de direitos humanos, uso proporcional da força, atendimento pré-hospitalar tático (APH) e direção defensiva e evasiva de viaturas.',
      'Comandantes de guardas civis destacam que a queda nos índices de confronto letal está diretamente associada ao rigor técnico dos treinamentos simulados e à qualidade do material fornecido aos agentes.',
    ],
    relatedIds: ['gcm-porte-funcional', 'gcm-ronda-escolar', 'gcm-tecnologia-cameras'],
  },
  {
    id: 'gcm-concursos-2027',
    slug: 'concursos-publicos-gcm-2027-oferecem-milhares-vagas-salarios',
    category: 'Concursos',
    kicker: 'OPORTUNIDADE NA CARREIRA',
    title: 'Editais de Concursos públicos para Guardas Civis em 2027 projetam mais de 4.500 vagas em capitais',
    subtitle:
      'Com exigência de ensino médio e CNH, certames atraem milhares de candidatos interessados em estabilidade e plano de carreira na segurança pública.',
    author: 'Cláudio Ribas',
    authorRole: 'Editor de Concursos e Carreiras',
    city: 'Belo Horizonte',
    publishedAt: '26/12/2026 · 13h10',
    relativeTime: 'Há 45 min',
    readTime: '6 min de leitura',
    imageUrl: gcmEsporteImg,
    imagePosition: 'center center',
    imageCaption: 'Candidatos em teste de aptidão física durante concurso público para Guarda Civil Municipal. Foto: Arquivo GCM em Foco',
    featuredHero: true,
    mostReadRank: 2,
    viewsLabel: '119,8 mil leituras',
    pullQuote:
      'A expansão das guardas municipais como polícia de proximidade elevou o nível de exigência nos concursos, incluindo testes psicológicos e toxicológicos rigorosos.',
    paragraphs: [
      'O calendário de concursos públicos para o primeiro semestre de 2027 traz dezenas de editais voltados para a carreira de Guarda Civil Municipal em capitais e grandes polos regionais do país, com remunerações iniciais atraentes e benefícios adicionais por risco de vida.',
      'As etapas de seleção compreendem prova objetiva de conhecimentos gerais e específicos, teste de aptidão física (TAF), avaliação psicológica, investigação social e curso de formação profissional de caráter eliminatório.',
      'Especialistas em preparação para carreiras policiais recomendam foco em direito constitucional, administrativo, penal, legislação municipal e leis orgânicas das guardas.',
    ],
    relatedIds: ['gcm-porte-funcional', 'gcm-operacao-integrada', 'gcm-armamento-especializado'],
  },
  {
    id: 'gcm-operacao-integrada',
    slug: 'operacoes-integradas-gcm-policia-militar-reduzem-furtos-comercio',
    category: 'Operações',
    kicker: 'PATRULHAMENTO OSTENSIVO',
    title: 'Operações integradas entre Guarda Civil e Polícia Militar reduzem índices de criminalidade em centros comerciais',
    subtitle:
      'Rondas conjuntas a pé e com viaturas caracterizadas ampliam a sensação de segurança de comerciantes e frequentadores em horários de pico.',
    author: 'Inspetor Roberto Prado',
    authorRole: 'Coordenador de Operações Especiais',
    city: 'Curitiba',
    publishedAt: '26/12/2026 · 12h50',
    relativeTime: 'Há 1h',
    readTime: '4 min de leitura',
    imageUrl: gcmPatrulhaImg,
    imagePosition: 'center center',
    imageCaption: 'Viaturas em patrulhamento conjunto durante operação especial de fim de ano nos centros comerciais. Foto: GCM em Foco',
    highlightLead: true,
    mostReadRank: 4,
    viewsLabel: '84,5 mil leituras',
    pullQuote:
      'A troca instantânea de informações via rádio integrado e o posicionamento estratégico de equipes dobraram a eficiência na prevenção a delitos.',
    paragraphs: [
      'O modelo de patrulhamento integrado implementado em centros urbanos tem servido de referência para prefeituras de todo o país. Com equipes da Guarda Civil operando em conjunto com frotas da Polícia Militar, o tempo resposta a ocorrências caiu pela metade.',
      'O plano operacional inclui postos móveis de atendimento, monitoramento por câmeras de reconhecimento facial e equipes especializadas em ciclopatrulha e motopatrulhamento.',
      'Lojistas e associações comerciais registraram queda expressiva em furtos a transeuntes e arrombamentos noturnos nas áreas abrangidas pelas operações especiais.',
    ],
    relatedIds: ['gcm-tecnologia-cameras', 'gcm-ronda-escolar', 'gcm-porte-funcional'],
  },
  {
    id: 'gcm-ronda-escolar',
    slug: 'ronda-escolar-gcm-amplia-cobertura-e-protege-milhares-de-alunos',
    category: 'Cidadania',
    kicker: 'PATRULHA ESCOLAR',
    title: 'Programa Ronda Escolar da Guarda Civil protege mais de um milhão de alunos na rede municipal',
    subtitle:
      'Agentes especializados realizam visitas diárias, palestras educativas sobre cidadania e prevenção às drogas, além de apoio no trânsito local.',
    author: 'Guarda Municipal Patrícia Lima',
    authorRole: 'Especialista em Policiamento Comunitário',
    city: 'Rio de Janeiro',
    publishedAt: '26/12/2026 · 12h15',
    relativeTime: 'Há 1h40',
    readTime: '3 min de leitura',
    imageUrl: gcmCulturaImg,
    imagePosition: 'center center',
    imageCaption: 'Agentes da Guarda Civil realizam acolhimento e patrulhamento preventivo em frente a unidades escolares. Foto: GCM em Foco',
    highlightSecondary: true,
    mostReadRank: 5,
    viewsLabel: '79,1 mil leituras',
    pullQuote:
      'A presença constante da viatura escolar cria um canal direto de confiança entre a comunidade acadêmica, as famílias e a corporação.',
    paragraphs: [
      'As unidades especializadas de Patrulha Escolar das Guardas Municipais encerraram o ano letivo com índices recordes de atendimento e prevenção junto às escolas públicas municipais e estaduais.',
      'Além de coibir a ação de vândalos e traficantes nos arredores dos portões, os guardas ministram oficinas de educação para o trânsito, civismo e mediação de conflitos entre jovens.',
      'Secretarias de educação destacam que o programa reduziu drasticamente o absenteísmo escolar motivado por insegurança no trajeto diário.',
    ],
    relatedIds: ['gcm-operacao-integrada', 'gcm-tecnologia-cameras', 'gcm-concursos-2027'],
  },
  {
    id: 'gcm-tecnologia-cameras',
    slug: 'centros-comando-operacional-gcm-usam-ia-reconhecimento-veicular',
    category: 'Tecnologia',
    kicker: 'INTELIGÊNCIA OPERACIONAL',
    title: 'Centros de Comando Operacional das Guardas Civis adotam inteligência artificial para cercas digitais',
    subtitle:
      'Leitores automáticos de placas e câmeras térmicas integradas permitem recuperar veículos furtados e localizar suspeitos em segundos.',
    author: 'Subinspetor Carlos Eduardo',
    authorRole: 'Especialista em Legislação de Segurança',
    city: 'São Paulo',
    publishedAt: '26/12/2026 · 11h20',
    relativeTime: 'Há 2h',
    readTime: '4 min de leitura',
    imageUrl: gcmTecnologiaImg,
    imagePosition: 'left top',
    imageCaption: 'Operadores monitoram painéis de alta definição no Centro de Comando e Controle Municipal. Foto: GCM em Foco',
    highlightSecondary: true,
    pullQuote:
      'A tecnologia de leitura de placas e análise preditiva de manchas criminais transformou as guardas em forças altamente tecnológicas.',
    paragraphs: [
      'Os Centros de Comando e Controle Operacional (COI) das principais guardas civis do país passaram a operar integrados a plataformas de inteligência artificial capazes de cruzar dados de boletins de ocorrência com imagens de câmeras de segurança em tempo real.',
      'Sistemas de alerta sonoro disparam automaticamente nos terminais das viaturas em patrulha sempre que um automóvel com restrição de furto cruza os portais de leitura óptica nas entradas da cidade.',
      'O índice de recuperação de veículos furtados subiu 68% nas cidades que adotaram a cerca digital integrada.',
    ],
    relatedIds: ['gcm-operacao-integrada', 'gcm-porte-funcional', 'gcm-armamento-especializado'],
  },
  {
    id: 'gcm-assistencia-vitimas',
    slug: 'patrulha-maria-penha-gcm-realiza-milhares-atendimentos-protetivos',
    category: 'Cidadania',
    kicker: 'PROTEÇÃO & DIREITOS',
    title: 'Patrulha Maria da Penha da Guarda Civil realiza mais de 15 mil fiscalizações de medidas protetivas',
    subtitle:
      'Equipes especializadas prestam apoio psicológico e acompanhamento contínuo a mulheres em situação de vulnerabilidade e violência doméstica.',
    author: 'Inspetora Mariana Souza',
    authorRole: 'Instrutora de Armamento e Tiro',
    city: 'Porto Alegre',
    publishedAt: '26/12/2026 · 10h40',
    relativeTime: 'Há 3h',
    readTime: '4 min de leitura',
    imageUrl: gcmPatrulhaImg,
    imagePosition: 'center center',
    imageCaption: 'Atendimento humanizado e visitas preventivas da Patrulha Maria da Penha municipal. Foto: GCM em Foco',
    highlightSecondary: true,
    pullQuote:
      'O acompanhamento humanizado e rigoroso garante que a medida protetiva saia do papel e salve vidas todos os dias.',
    paragraphs: [
      'O grupamento especializado da Guarda Civil dedicado à proteção de mulheres vítimas de violência doméstica consolidou-se como um dos pilares de segurança humanizada nos municípios.',
      'Com viaturas caracterizadas e equipes formadas por guardas com treinamento multidisciplinar, o grupamento realiza visitas periódicas às residências das protegidas e opera com botões de pânico conectados diretamente ao centro de despacho.',
      'Estatísticas oficiais apontam taxa zero de reincidência de agressões graves entre as assistidas pelo programa municipal de proteção.',
    ],
    relatedIds: ['gcm-operacao-integrada', 'gcm-ronda-escolar', 'gcm-porte-funcional'],
  },
  {
    id: 'gcm-historico-corporacao',
    slug: 'evolucao-historica-das-guardas-civis-municipalizacao-seguranca',
    category: 'Legislação',
    kicker: 'HISTÓRIA & INSTITUIÇÃO',
    title: 'Da guarda patrimonial à polícia municipal de proximidade: a evolução histórica das GCMs no Brasil',
    subtitle:
      'Compreenda os marcos legais da Constituição de 1988 e do Estatuto Geral das Guardas Municipais que transformaram o perfil das corporações.',
    author: 'Cláudio Ribas',
    authorRole: 'Editor de Concursos e Carreiras',
    city: 'Brasília',
    publishedAt: '26/12/2026 · 09h55',
    relativeTime: 'Há 4h',
    readTime: '4 min de leitura',
    imageUrl: gcmOperacaoImg,
    imagePosition: 'right bottom',
    imageCaption: 'Formatura e solenidade militar de entrega de divisas em corporação municipal. Foto: GCM em Foco',
    pullQuote:
      'A municipalização da segurança cidadã aproximou o Estado do cidadão, tornando a guarda a primeira linha de defesa e acolhimento nos bairros.',
    paragraphs: [
      'Criadas inicialmente com o objetivo restrito de vigilância patrimonial de prédios e logradouros públicos, as Guardas Municipais passaram por profunda transformação institucional nas últimas três décadas.',
      'O Supremo Tribunal Federal reconheceu recentemente a competência constitucional das guardas para exercer patrulhamento ostensivo preventivo, trânsito e ações de segurança viária e urbana.',
    ],
    relatedIds: ['gcm-porte-funcional', 'gcm-concursos-2027'],
  },
  {
    id: 'gcm-esporte-campeonato',
    slug: 'campeonato-nacional-futebol-guardas-civis-reune-equipes-pais',
    category: 'Cidadania',
    kicker: 'INTEGRAÇÃO & ESPORTE',
    title: 'Jogos Nacionais das Guardas Civis promovem integração esportiva e valorização profissional',
    subtitle:
      'Competição reúne equipes de dezenas de estados em modalidades como futebol, atletismo, tiro policial e corrida rústica.',
    author: 'Inspetor Roberto Prado',
    authorRole: 'Coordenador de Operações Especiais',
    city: 'Goiânia',
    publishedAt: '26/12/2026 · 09h10',
    relativeTime: 'Há 5h',
    readTime: '3 min de leitura',
    imageUrl: gcmEsporteImg,
    imagePosition: 'left center',
    imageCaption: 'Atletas e equipes perfiladas durante abertura dos Jogos Nacionais das Guardas Civis. Foto: GCM em Foco',
    pullQuote:
      'O esporte é uma ferramenta poderosa para fortalecer o espírito de corpo, a saúde física e a união entre agentes de todo o país.',
    paragraphs: [
      'As finais do torneio esportivo nacional das corporações municipais encerraram a temporada com grande festa e arquibancadas lotadas por familiares e colegas de farda.',
      'Além dos troféus nas modalidades coletivas, o evento premiou agentes destaques em programas sociais e comunitários desenvolvidos em suas cidades de origem.',
    ],
    relatedIds: ['gcm-ronda-escolar', 'gcm-operacao-integrada'],
  },
  {
    id: 'gcm-capacitacao-aprovada',
    slug: 'escola-superior-formacao-gcm-lanca-cursos-especializados-ead',
    category: 'Tecnologia',
    kicker: 'ENSINO & CAPACITAÇÃO',
    title: 'Escola Superior de Formação da Guarda Civil lança plataforma EAD com cursos gratuitos para efetivos',
    subtitle:
      'Conteúdos abordam desde gerenciamento de crises e negociação até técnicas avançadas de inteligência cibernética policial.',
    author: 'Subinspetor Carlos Eduardo',
    authorRole: 'Especialista em Legislação de Segurança',
    city: 'São Paulo',
    publishedAt: '26/12/2026 · 08h30',
    relativeTime: 'Há 5h',
    readTime: '5 min de leitura',
    imageUrl: gcmTecnologiaImg,
    imagePosition: 'right center',
    imageCaption: 'Plataforma digital de ensino à distância para capacitação continuada de guardas civis. Foto: GCM em Foco',
    pullQuote:
      'A formação continuada é indispensável para preparar o guarda moderno diante dos novos desafios da criminalidade urbana.',
    paragraphs: [
      'Com o objetivo de democratizar o acesso à qualificação profissional de excelência, a rede nacional de ensino das guardas civis disponibilizou dezenas de módulos de aperfeiçoamento em formato digital.',
      'Os certificados são válidos para progressão funcional nas corporações municipais que adotam plano de carreira meritocrático.',
    ],
    relatedIds: ['gcm-concursos-2027', 'gcm-porte-funcional'],
  },
];

export const GCM_WEB_STORIES: GcmWebStoryItem[] = [
  {
    id: 'story-gcm-1',
    category: 'Legislação',
    title: 'O que muda no porte funcional nacional das Guardas',
    duration: '0:45',
    author: 'Subinspetor Carlos Eduardo',
    imageUrl: gcmOperacaoImg,
    imagePosition: 'center center',
    summary: 'Entenda em 3 pontos como a nova lei consolida prerrogativas operacionais em todo o Brasil.',
    articleId: 'gcm-porte-funcional',
  },
  {
    id: 'story-gcm-2',
    category: 'Operações',
    title: 'Bastidores do patrulhamento integrado urbano',
    duration: '0:52',
    author: 'Inspetor Roberto Prado',
    imageUrl: gcmPatrulhaImg,
    imagePosition: '35% center',
    summary: 'Acompanhe a rotina das viaturas em rondas estratégicas nos centros comerciais.',
    articleId: 'gcm-operacao-integrada',
  },
  {
    id: 'story-gcm-3',
    category: 'Armamento',
    title: 'Treinamento tático e simulador balístico',
    duration: '1:05',
    author: 'Inspetora Mariana Souza',
    imageUrl: gcmTecnologiaImg,
    imagePosition: 'center center',
    summary: 'Tour exclusivo pelos centros de requalificação e tiro defensivo das corporações.',
    articleId: 'gcm-armamento-especializado',
  },
  {
    id: 'story-gcm-4',
    category: 'Concursos',
    title: 'Como se preparar para os editais GCM 2027',
    duration: '0:40',
    author: 'Cláudio Ribas',
    imageUrl: gcmEsporteImg,
    imagePosition: 'center center',
    summary: 'Dicas de ouro para passar no TAF, psicotécnico e prova objetiva das principais capitais.',
    articleId: 'gcm-concursos-2027',
  },
  {
    id: 'story-gcm-5',
    category: 'Cidadania',
    title: 'O impacto social da Patrulha Maria da Penha',
    duration: '0:58',
    author: 'Guarda Municipal Patrícia Lima',
    imageUrl: gcmCulturaImg,
    imagePosition: 'center center',
    summary: 'Como o atendimento especializado protege mulheres e zela pelo cumprimento de medidas protetivas.',
    articleId: 'gcm-assistencia-vitimas',
  },
];

export const GCM_BREAKING_HEADLINES: { id: string; tag: string; text: string }[] = [
  {
    id: 'gcm-porte-funcional',
    tag: 'URGENTE',
    text: 'Congresso avança em projeto que consolida porte funcional nacional e prerrogativas para Guardas Civis',
  },
  {
    id: 'gcm-armamento-especializado',
    tag: 'OPERAÇÃO',
    text: 'Prefeituras equipam efetivos com armamento especializado e treinamento em tiro defensivo avançado',
  },
  {
    id: 'gcm-concursos-2027',
    tag: 'CONCURSOS',
    text: 'Editais de Concursos públicos para Guardas Civis em 2027 projetam mais de 4.500 vagas em capitais',
  },
  {
    id: 'gcm-operacao-integrada',
    tag: 'PATRULHA',
    text: 'Operações integradas entre Guarda Civil e Polícia Militar reduzem índices de criminalidade',
  },
  {
    id: 'gcm-ronda-escolar',
    tag: 'CIDADANIA',
    text: 'Programa Ronda Escolar da Guarda Civil protege mais de um milhão de alunos na rede municipal',
  },
];
