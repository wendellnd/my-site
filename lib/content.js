export const EMAIL = 'wendelldourado.wn@gmail.com';
export const GITHUB = 'https://github.com/wendellnd';
export const LINKEDIN = 'https://www.linkedin.com/in/wendellnd/';
export const NAME = 'Wendell Dourado';

export const LANGS = ['en', 'pt'];

const BIRTH_DATE = { year: 2003, month: 6, day: 9 };

const MONTHS = {
  pt: [
    'jan',
    'fev',
    'mar',
    'abr',
    'mai',
    'jun',
    'jul',
    'ago',
    'set',
    'out',
    'nov',
    'dez',
  ],
  en: [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ],
};

const UNITS = {
  pt: { yr: ['ano', 'anos'], mo: ['mês', 'meses'], present: 'atual' },
  en: { yr: ['yr', 'yrs'], mo: ['mo', 'mos'], present: 'present' },
};

const copy = {
  pt: {
    role: 'Engenheiro de Software · Consumidor Positivo',
    nav: {
      about: 'Sobre',
      skills: 'Skills',
      journey: 'Jornada',
      contact: 'Contato',
    },
    lead: 'Engenheiro de Software pleno na Consumidor Positivo, focado em backend: GoLang, AWS, Serverless e Kubernetes.',
    about1: (age) =>
      `Tenho ${age} anos e programo desde os 15, quando descobri a área no curso técnico do CEAP. Entrei na Red Ventures como estagiário em 2020 e hoje trabalho na plataforma interna de engajamento da Consumidor Positivo.`,
    about2:
      'Formado em Análise e Desenvolvimento de Sistemas pela FIAP, com pós-graduação Go Expert pela Full Cycle. Sempre buscando aprender.',
    resume: 'Baixar currículo',
    skillsNote: 'Tempo de experiência e onde usei cada uma.',
    th: { skill: 'Skill', exp: 'Exp.', where: 'Onde usei' },
    footer: 'São Paulo, Brasil · Aberto a conversas sobre backend e Go.',
    copy: 'Copiar',
    copied: 'Copiado',
  },
  en: {
    role: 'Software Engineer · Consumidor Positivo',
    nav: {
      about: 'About',
      skills: 'Skills',
      journey: 'Journey',
      contact: 'Contact',
    },
    lead: 'Mid-level developer at Consumidor Positivo, focused on backend: GoLang, AWS, Serverless and Kubernetes.',
    about1: (age) =>
      `I'm ${age} and have been coding since 15, when I found the field in CEAP's technical course. I joined Red Ventures as an intern in 2020 and now work on the internal customer engagement platform at Consumidor Positivo.`,
    about2:
      'Graduated in Systems Analysis and Development from FIAP, with a Go Expert postgraduate from Full Cycle. Always learning.',
    resume: 'Download resume',
    skillsNote: 'Years of experience and where I used each one.',
    th: { skill: 'Skill', exp: 'Exp.', where: 'Where I used it' },
    footer: 'São Paulo, Brazil · Open to conversations about backend and Go.',
    copy: 'Copy',
    copied: 'Copied',
  },
};

const skillsData = [
  {
    name: 'GoLang',
    since: '2020-08',
    where: 'Consumidor Positivo, Red Ventures, Full Cycle (Go Expert)',
  },
  {
    name: 'Serverless',
    since: '2020-08',
    where: 'Consumidor Positivo, Red Ventures',
    note: 'Lambda, DynamoDB, SQS',
  },
  { name: 'AWS', since: '2020-08', where: 'Consumidor Positivo, Red Ventures' },
  {
    name: 'MySQL',
    since: '2023-09',
    where: 'Consumidor Positivo, Red Ventures, FIAP, CEAP',
  },
  { name: 'Kubernetes', since: '2024-09', where: 'Consumidor Positivo' },
];

const journeyData = {
  pt: [
    {
      org: 'Consumidor Positivo',
      start: '2023-07',
      place: 'São Paulo, híbrido',
      roles: [
        {
          title: 'Engenheiro de Software',
          start: '2025-01',
        },
        {
          title: 'Engenheiro de Software Júnior',
          start: '2023-07',
          end: '2025-01',
        },
      ],
      text: 'O iq foi vendido pela Red Ventures e renomeado Consumidor Positivo. Trabalho na plataforma interna de engajamento do cliente.',
      tags: [
        'GoLang',
        'AWS',
        'Serverless',
        'MySQL',
        'DynamoDB',
        'SQS',
        'Kubernetes',
      ],
    },
    {
      org: 'Red Ventures',
      start: '2020-08',
      end: '2023-07',
      place: 'São Paulo',
      roles: [
        {
          title: 'Engenheiro de Software Júnior',
          start: '2021-12',
          end: '2023-07',
        },
        {
          title: 'Engenheiro de Software Assistente',
          start: '2021-01',
          end: '2021-12',
        },
        { title: 'Estagiário', start: '2020-08', end: '2020-12' },
      ],
      text: 'Início da carreira no setor de startups (iq), com NodeJS, Go, AWS e Serverless Framework.',
      tags: ['GoLang', 'NodeJS', 'MySQL', 'AWS', 'Serverless Framework'],
    },
  ],
  en: [
    {
      org: 'Consumidor Positivo',
      start: '2023-07',
      place: 'São Paulo, hybrid',
      roles: [
        {
          title: 'Software Engineer',
          start: '2025-01',
        },
        {
          title: 'Junior Software Engineer',
          start: '2023-07',
          end: '2025-01',
        },
      ],
      text: 'iq was sold by Red Ventures and renamed Consumidor Positivo. I work on the internal customer engagement platform.',
      tags: [
        'GoLang',
        'AWS',
        'Serverless',
        'MySQL',
        'DynamoDB',
        'SQS',
        'Kubernetes',
      ],
    },
    {
      org: 'Red Ventures',
      start: '2020-08',
      end: '2023-07',
      place: 'São Paulo',
      roles: [
        {
          title: 'Junior Software Engineer',
          start: '2021-12',
          end: '2023-07',
        },
        {
          title: 'Assistant Software Engineer',
          start: '2021-01',
          end: '2021-12',
        },
        { title: 'Intern', start: '2020-08', end: '2020-12' },
      ],
      text: 'Started my career in the startup sector (iq), working with NodeJS, Go, AWS and the Serverless Framework.',
      tags: ['GoLang', 'NodeJS', 'MySQL', 'AWS', 'Serverless Framework'],
    },
  ],
};

const educationData = {
  pt: [
    {
      org: 'FIAP',
      start: '2024-08',
      end: '2026-08',
      roles: [
        {
          title:
            'Curso Superior de Tecnologia (CST), Análise e Desenvolvimento de Sistemas',
        },
      ],
      tags: ['Java', 'SQL'],
    },
    {
      org: 'Full Cycle',
      start: '2024-07',
      end: '2024-12',
      roles: [{ title: 'Pós-graduação Lato Sensu — Go Expert' }],
      tags: ['Go', 'Clean Architecture'],
    },
    {
      org: 'CEAP',
      start: '2017',
      end: '2019',
      roles: [{ title: 'Colegial Técnico, Informática' }],
      text: 'Centro Educacional Assistencial Profissionalizante. Onde descobri programação, aos 15 anos.',
      tags: ['Java', 'JavaScript', 'HTML5', 'CSS'],
    },
  ],
  en: [
    {
      org: 'FIAP',
      start: '2024-08',
      end: '2026-08',
      roles: [
        { title: 'Associate degree (CST), Systems Analysis and Development' },
      ],
      tags: ['Java', 'SQL'],
    },
    {
      org: 'Full Cycle',
      start: '2024-07',
      end: '2024-12',
      roles: [{ title: 'Postgraduate (Lato Sensu) — Go Expert' }],
      tags: ['Go', 'Clean Architecture'],
    },
    {
      org: 'CEAP',
      start: '2017',
      end: '2019',
      roles: [{ title: 'Technical high school, Informatics' }],
      text: 'Centro Educacional Assistencial Profissionalizante. Where I discovered programming, at 15.',
      tags: ['Java', 'JavaScript', 'HTML5', 'CSS'],
    },
  ],
};

const groupLabels = {
  pt: ['Experiência profissional', 'Formação acadêmica'],
  en: ['Professional experience', 'Education'],
};

const monthIndex = (date) => date.getFullYear() * 12 + date.getMonth();

const parseYm = (value) => {
  const [year, month] = value.split('-').map(Number);
  return { year, month, index: month ? year * 12 + month - 1 : null };
};

const ageAt = (now) => {
  const { year, month, day } = BIRTH_DATE;
  const beforeBirthday =
    now.getMonth() + 1 < month ||
    (now.getMonth() + 1 === month && now.getDate() < day);
  return now.getFullYear() - year - (beforeBirthday ? 1 : 0);
};

const plural = (n, [one, many]) => `${n} ${n === 1 ? one : many}`;

// Counts both the first and the last month, the way LinkedIn does, so the
// numbers match the profile.
const duration = (lang, start, endIndex) => {
  const months = endIndex - start.index + 1;
  const yrs = Math.floor(months / 12);
  const mos = months % 12;
  return [
    yrs && plural(yrs, UNITS[lang].yr),
    mos && plural(mos, UNITS[lang].mo),
  ]
    .filter(Boolean)
    .join(' ');
};

const label = (lang, { year, month }) =>
  month ? `${MONTHS[lang][month - 1]} ${year}` : String(year);

// Education shows only the range; work also shows how long it lasted.
const period = (lang, item, now, withDuration) => {
  const start = parseYm(item.start);
  const end = item.end ? parseYm(item.end) : null;
  const parts = [
    `${label(lang, start)} – ${end ? label(lang, end) : UNITS[lang].present}`,
  ];
  if (withDuration && start.index !== null)
    parts.push(duration(lang, start, end ? end.index : monthIndex(now)));
  if (item.place) parts.push(item.place);
  return parts.join(' · ');
};

const isCurrent = (item, now) => {
  if (!item.end) return true;
  const end = parseYm(item.end);
  return (end.index ?? end.year * 12 + 11) >= monthIndex(now);
};

const withPeriods = (lang, items, now, withDuration) =>
  items.map((item) => ({
    ...item,
    period: period(lang, item, now, withDuration),
    current: isCurrent(item, now),
    roles: item.roles.map((role) =>
      role.start
        ? { ...role, period: period(lang, role, now, withDuration) }
        : role
    ),
  }));

export const getContent = (lang, now = new Date()) => {
  const base = copy[lang] ? lang : 'en';
  const t = { ...copy[base], about1: copy[base].about1(ageAt(now)) };
  const suffix = base === 'pt' ? 'anos' : 'years';

  const skills = skillsData.map((skill) => {
    const years = Math.floor(
      (monthIndex(now) - parseYm(skill.since).index) / 12
    );
    return {
      ...skill,
      years: years > 0 ? `${years} ${suffix}` : '—',
      note: skill.note ?? null,
    };
  });

  const groups = [
    {
      label: groupLabels[base][0],
      items: withPeriods(base, journeyData[base], now, true),
    },
    {
      label: groupLabels[base][1],
      items: withPeriods(base, educationData[base], now, false),
    },
  ];

  return { t, skills, groups };
};
