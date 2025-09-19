import React from 'react';
import { Page, Text, View, Document, StyleSheet } from '@react-pdf/renderer';

// Estilos atualizados do PDF
const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontFamily: 'Helvetica',
  },
  section: {
    marginBottom: 15,
  },
  header: {
    marginBottom: 20,
    borderBottomWidth: 2,
    borderBottomColor: '#2c5aa0',
    borderBottomStyle: 'solid',
    paddingBottom: 15,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 5,
    color: '#2c5aa0',
  },
  jobTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#444',
  },
  contactInfo: {
    fontSize: 11,
    marginBottom: 4,
    color: '#666',
  },
  contactItem: {
    flexDirection: 'row',
    marginBottom: 3,
  },
  contactBullet: {
    marginRight: 8,
    color: '#2c5aa0',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#2c5aa0',
    textTransform: 'uppercase',
  },
  experienceItem: {
    marginBottom: 12,
  },
  company: {
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 3,
    color: '#333',
  },
  position: {
    fontSize: 11,
    fontWeight: 'semibold',
    marginBottom: 2,
    color: '#555',
  },
  period: {
    fontSize: 10,
    fontStyle: 'italic',
    marginBottom: 4,
    color: '#777',
  },
  description: {
    fontSize: 10,
    marginBottom: 3,
    color: '#444',
    lineHeight: 1.3,
  },
  divider: {
    height: 1,
    backgroundColor: '#ddd',
    marginVertical: 8,
  },
});

export function ResumePDFDocument({ data }) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Cabeçalho com nome e informações de contato */}
        <View style={styles.header}>
          <Text style={styles.name}>{data.nome || 'Nome não informado'}</Text>
          <Text style={styles.jobTitle}>
            {data.cargo || 'Cargo não informado'}
          </Text>

          <View style={styles.contactInfo}>
            <View style={styles.contactItem}>
              <Text style={styles.contactBullet}>•</Text>
              <Text>Email: {data.email || 'Não informado'}</Text>
            </View>
            <View style={styles.contactItem}>
              <Text style={styles.contactBullet}>•</Text>
              <Text>Telefone: {data.telefone || 'Não informado'}</Text>
            </View>
            <View style={styles.contactItem}>
              <Text style={styles.contactBullet}>•</Text>
              <Text>Endereço: {data.endereco || 'Não informado'}</Text>
            </View>
            {data.linkedin && (
              <View style={styles.contactItem}>
                <Text style={styles.contactBullet}>•</Text>
                <Text>LinkedIn: {data.linkedin}</Text>
              </View>
            )}
          </View>
        </View>

        {/* Objetivo */}
        {data.objetivo && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Objetivo</Text>
            <Text style={styles.description}>{data.objetivo}</Text>
          </View>
        )}

        <View style={styles.divider} />

        {/* Experiência Profissional */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Experiência Profissional</Text>
          {data.experiencias?.map((exp, idx) => (
            <View key={idx} style={styles.experienceItem}>
              <Text style={styles.position}>{exp.cargo}</Text>
              <Text style={styles.company}>{exp.empresa}</Text>
              <Text style={styles.period}>{exp.periodo}</Text>
              <Text style={styles.description}>{exp.descricao}</Text>
              {idx < data.experiencias.length - 1 && (
                <View style={styles.divider} />
              )}
            </View>
          ))}
        </View>

        <View style={styles.divider} />

        {/* Educação */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Educação</Text>
          {data.educacao?.map((edu, idx) => (
            <View key={idx} style={styles.experienceItem}>
              <Text style={styles.company}>{edu.instituicao}</Text>
              <Text style={styles.position}>{edu.curso}</Text>
              <Text style={styles.period}>{edu.periodo}</Text>
              {edu.descricao && (
                <Text style={styles.description}>{edu.descricao}</Text>
              )}
              {idx < data.educacao.length - 1 && (
                <View style={styles.divider} />
              )}
            </View>
          ))}
        </View>

        <View style={styles.divider} />

        {/* Habilidades */}
        {data.habilidades && data.habilidades.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Habilidades</Text>
            <Text style={styles.description}>
              {data.habilidades.join(', ')}
            </Text>
          </View>
        )}

        <View style={styles.divider} />

        {/* Idiomas */}
        {data.idiomas && data.idiomas.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Idiomas</Text>
            {data.idiomas.map((idioma, idx) => (
              <View key={idx} style={styles.contactItem}>
                <Text style={styles.contactBullet}>•</Text>
                <Text style={styles.description}>
                  {idioma.idioma} - {idioma.nivel}
                </Text>
              </View>
            ))}
          </View>
        )}
      </Page>
    </Document>
  );
}

// Biblioteca de templates de currículos prontos para edição
export const resumeTemplates = [
  {
    id: 'dev-frontend',
    name: 'Desenvolvedor Frontend',
    category: 'tech',
    description:
      'Template para desenvolvedores frontend com foco em React e JavaScript',
    color: 'from-blue-500 to-blue-600',
    data: {
      nome: 'João Silva',
      cargo: 'Desenvolvedor Frontend Sênior',
      email: 'joao.silva@email.com',
      telefone: '(11) 99999-9999',
      endereco: 'São Paulo, SP',
      linkedin: 'linkedin.com/in/joaosilva',
      github: 'github.com/joaosilva',
      objetivo:
        'Desenvolvedor Frontend apaixonado por criar interfaces modernas e responsivas. Busco oportunidades para aplicar conhecimentos em React, TypeScript e design systems em projetos desafiadores.',
      experiencias: [
        {
          empresa: 'TechCorp Solutions',
          cargo: 'Desenvolvedor Frontend Sênior',
          periodo: 'Jan 2022 - Presente',
          descricao:
            '• Desenvolvimento de aplicações React com TypeScript\n• Implementação de design systems e componentes reutilizáveis\n• Otimização de performance resultando em 40% de melhoria no carregamento\n• Mentoria de desenvolvedores júnior',
        },
        {
          empresa: 'StartupXYZ',
          cargo: 'Desenvolvedor Frontend Pleno',
          periodo: 'Mar 2020 - Dez 2021',
          descricao:
            '• Criação de interfaces responsivas com React e Tailwind CSS\n• Integração com APIs REST e GraphQL\n• Implementação de testes automatizados com Jest e Testing Library\n• Colaboração em metodologias ágeis (Scrum)',
        },
        {
          empresa: 'WebAgency',
          cargo: 'Desenvolvedor Frontend Júnior',
          periodo: 'Jun 2019 - Fev 2020',
          descricao:
            '• Desenvolvimento de websites responsivos com HTML, CSS e JavaScript\n• Manutenção e atualização de sites WordPress\n• Otimização SEO e performance web',
        },
      ],
      educacao: [
        {
          instituicao: 'Universidade de São Paulo',
          curso: 'Bacharelado em Ciência da Computação',
          periodo: '2016 - 2020',
          descricao: 'Foco em desenvolvimento web e engenharia de software',
        },
        {
          instituicao: 'Rocketseat',
          curso: 'Bootcamp GoStack',
          periodo: '2019',
          descricao:
            'Desenvolvimento full-stack com React, Node.js e React Native',
        },
      ],
      habilidades: [
        'React.js',
        'TypeScript',
        'JavaScript (ES6+)',
        'HTML5 & CSS3',
        'Tailwind CSS',
        'Styled Components',
        'Next.js',
        'Redux/Zustand',
        'Git & GitHub',
        'Jest & Testing Library',
        'Webpack & Vite',
        'Figma',
      ],
      idiomas: [
        { idioma: 'Português', nivel: 'Nativo' },
        { idioma: 'Inglês', nivel: 'Avançado' },
        { idioma: 'Espanhol', nivel: 'Intermediário' },
      ],
    },
  },
  {
    id: 'marketing-digital',
    name: 'Especialista em Marketing Digital',
    category: 'marketing',
    description: 'Template para profissionais de marketing digital e growth',
    color: 'from-purple-500 to-pink-500',
    data: {
      nome: 'Maria Santos',
      cargo: 'Gerente de Marketing Digital',
      email: 'maria.santos@email.com',
      telefone: '(11) 88888-8888',
      endereco: 'Rio de Janeiro, RJ',
      linkedin: 'linkedin.com/in/mariasantos',
      objetivo:
        'Especialista em Marketing Digital com 5+ anos de experiência em growth hacking, campanhas pagas e análise de dados. Focada em resultados mensuráveis e ROI positivo.',
      experiencias: [
        {
          empresa: 'Growth Marketing Agency',
          cargo: 'Gerente de Marketing Digital',
          periodo: 'Fev 2021 - Presente',
          descricao:
            '• Gestão de campanhas Google Ads e Facebook Ads com budget de R$ 500k/mês\n• Aumento de 300% no ROI através de otimização de funis de conversão\n• Implementação de estratégias de growth hacking\n• Liderança de equipe de 5 profissionais',
        },
        {
          empresa: 'E-commerce Brasil',
          cargo: 'Analista de Marketing Digital Sênior',
          periodo: 'Jan 2019 - Jan 2021',
          descricao:
            '• Criação e otimização de campanhas de performance\n• Análise de métricas e KPIs usando Google Analytics e Data Studio\n• Desenvolvimento de estratégias de email marketing\n• Aumento de 150% na taxa de conversão',
        },
        {
          empresa: 'Digital Solutions',
          cargo: 'Analista de Marketing Digital',
          periodo: 'Mar 2018 - Dez 2018',
          descricao:
            '• Gestão de redes sociais e criação de conteúdo\n• Campanhas de SEO e SEM\n• Análise de concorrência e benchmarking',
        },
      ],
      educacao: [
        {
          instituicao: 'FGV - Fundação Getúlio Vargas',
          curso: 'MBA em Marketing Digital',
          periodo: '2020 - 2021',
          descricao: 'Especialização em growth marketing e análise de dados',
        },
        {
          instituicao: 'ESPM',
          curso: 'Bacharelado em Publicidade e Propaganda',
          periodo: '2014 - 2017',
          descricao: 'Foco em comunicação digital e branding',
        },
      ],
      habilidades: [
        'Google Ads',
        'Facebook Ads',
        'Google Analytics',
        'Data Studio',
        'SEO/SEM',
        'Email Marketing',
        'Growth Hacking',
        'A/B Testing',
        'Copywriting',
        'Photoshop',
        'Canva',
        'HubSpot',
      ],
      idiomas: [
        { idioma: 'Português', nivel: 'Nativo' },
        { idioma: 'Inglês', nivel: 'Fluente' },
        { idioma: 'Francês', nivel: 'Básico' },
      ],
    },
  },
  {
    id: 'designer-ux',
    name: 'UX/UI Designer',
    category: 'creative',
    description: 'Template para designers focados em experiência do usuário',
    color: 'from-green-500 to-emerald-500',
    data: {
      nome: 'Ana Costa',
      cargo: 'Senior UX/UI Designer',
      email: 'ana.costa@email.com',
      telefone: '(11) 77777-7777',
      endereco: 'Belo Horizonte, MG',
      linkedin: 'linkedin.com/in/anacosta',
      portfolio: 'anacosta.design',
      objetivo:
        'UX/UI Designer com paixão por criar experiências digitais intuitivas e centradas no usuário. Especialista em design thinking, prototipagem e pesquisa de usuário.',
      experiencias: [
        {
          empresa: 'Design Studio Premium',
          cargo: 'Senior UX/UI Designer',
          periodo: 'Set 2021 - Presente',
          descricao:
            '• Liderança de projetos de redesign que aumentaram conversão em 45%\n• Condução de pesquisas de usuário e testes de usabilidade\n• Criação de design systems para múltiplos produtos\n• Colaboração próxima com equipes de desenvolvimento',
        },
        {
          empresa: 'FinTech Inovadora',
          cargo: 'UX/UI Designer',
          periodo: 'Jan 2020 - Ago 2021',
          descricao:
            '• Design de interfaces para aplicativo mobile com 100k+ usuários\n• Prototipagem interativa e wireframing\n• Implementação de metodologias de design thinking\n• Redução de 60% nas reclamações de usabilidade',
        },
        {
          empresa: 'Agência Criativa',
          cargo: 'Designer Gráfico',
          periodo: 'Mar 2018 - Dez 2019',
          descricao:
            '• Criação de identidades visuais e materiais gráficos\n• Design de websites e landing pages\n• Ilustração digital e edição de imagens',
        },
      ],
      educacao: [
        {
          instituicao: 'UFMG',
          curso: 'Bacharelado em Design Gráfico',
          periodo: '2014 - 2018',
          descricao: 'Foco em design digital e experiência do usuário',
        },
        {
          instituicao: 'Google UX Design Certificate',
          curso: 'Certificação em UX Design',
          periodo: '2019',
          descricao: 'Metodologias de pesquisa e design centrado no usuário',
        },
      ],
      habilidades: [
        'Figma',
        'Adobe XD',
        'Sketch',
        'Photoshop',
        'Illustrator',
        'Prototyping',
        'User Research',
        'Usability Testing',
        'Design Systems',
        'HTML/CSS',
        'Design Thinking',
        'Wireframing',
      ],
      idiomas: [
        { idioma: 'Português', nivel: 'Nativo' },
        { idioma: 'Inglês', nivel: 'Avançado' },
        { idioma: 'Italiano', nivel: 'Básico' },
      ],
    },
  },
  {
    id: 'gerente-projetos',
    name: 'Gerente de Projetos',
    category: 'management',
    description: 'Template para gerentes de projeto e líderes de equipe',
    color: 'from-indigo-500 to-purple-500',
    data: {
      nome: 'Carlos Oliveira',
      cargo: 'Gerente de Projetos Sênior',
      email: 'carlos.oliveira@email.com',
      telefone: '(11) 66666-6666',
      endereco: 'Curitiba, PR',
      linkedin: 'linkedin.com/in/carlosoliveira',
      objetivo:
        'Gerente de Projetos certificado PMP com 8+ anos de experiência liderando equipes multidisciplinares. Especialista em metodologias ágeis e entrega de projetos complexos no prazo e orçamento.',
      experiencias: [
        {
          empresa: 'Consultoria Estratégica',
          cargo: 'Gerente de Projetos Sênior',
          periodo: 'Jun 2020 - Presente',
          descricao:
            '• Gestão de portfolio de 15+ projetos simultâneos\n• Liderança de equipes de até 25 profissionais\n• Implementação de metodologias ágeis (Scrum, Kanban)\n• Redução de 30% no tempo de entrega dos projetos',
        },
        {
          empresa: 'TechCorp Enterprise',
          cargo: 'Coordenador de Projetos',
          periodo: 'Fev 2018 - Mai 2020',
          descricao:
            '• Coordenação de projetos de transformação digital\n• Gestão de stakeholders e comunicação executiva\n• Controle de orçamento e cronograma\n• Implementação de PMO na organização',
        },
        {
          empresa: 'Inovação & Tecnologia',
          cargo: 'Analista de Projetos',
          periodo: 'Jan 2016 - Jan 2018',
          descricao:
            '• Apoio na gestão de projetos de TI\n• Elaboração de documentação técnica\n• Controle de qualidade e testes',
        },
      ],
      educacao: [
        {
          instituicao: 'FGV',
          curso: 'MBA em Gestão de Projetos',
          periodo: '2019 - 2020',
          descricao: 'Especialização em PMI e metodologias ágeis',
        },
        {
          instituicao: 'UFPR',
          curso: 'Bacharelado em Administração',
          periodo: '2012 - 2015',
          descricao: 'Foco em gestão empresarial e liderança',
        },
      ],
      habilidades: [
        'Gestão de Projetos',
        'Scrum Master',
        'Kanban',
        'MS Project',
        'Jira',
        'Confluence',
        'Liderança de Equipes',
        'Gestão de Stakeholders',
        'Análise de Riscos',
        'Orçamento e Cronograma',
        'PMI/PMP',
        'Agile',
      ],
      idiomas: [
        { idioma: 'Português', nivel: 'Nativo' },
        { idioma: 'Inglês', nivel: 'Fluente' },
        { idioma: 'Espanhol', nivel: 'Intermediário' },
      ],
    },
  },
  {
    id: 'analista-dados',
    name: 'Analista de Dados',
    category: 'data',
    description: 'Template para analistas de dados e cientistas de dados',
    color: 'from-orange-500 to-red-500',
    data: {
      nome: 'Pedro Ferreira',
      cargo: 'Analista de Dados Sênior',
      email: 'pedro.ferreira@email.com',
      telefone: '(11) 55555-5555',
      endereco: 'Brasília, DF',
      linkedin: 'linkedin.com/in/pedroferreira',
      github: 'github.com/pedroferreira',
      objetivo:
        'Analista de Dados com expertise em Python, SQL e Machine Learning. Focado em transformar dados em insights acionáveis para tomada de decisões estratégicas.',
      experiencias: [
        {
          empresa: 'DataTech Analytics',
          cargo: 'Analista de Dados Sênior',
          periodo: 'Ago 2021 - Presente',
          descricao:
            '• Desenvolvimento de modelos preditivos em Python e scikit-learn\n• Criação de dashboards interativos com Power BI e Tableau\n• Análise de grandes volumes de dados (Big Data)\n• Automação de processos de ETL',
        },
        {
          empresa: 'Banco Digital',
          cargo: 'Analista de Business Intelligence',
          periodo: 'Jan 2020 - Jul 2021',
          descricao:
            '• Análise de comportamento de clientes e segmentação\n• Desenvolvimento de KPIs e métricas de negócio\n• Criação de relatórios executivos\n• Suporte à tomada de decisões estratégicas',
        },
        {
          empresa: 'Consultoria Empresarial',
          cargo: 'Analista de Dados Júnior',
          periodo: 'Jun 2019 - Dez 2019',
          descricao:
            '• Coleta e tratamento de dados\n• Análises estatísticas básicas\n• Criação de visualizações de dados',
        },
      ],
      educacao: [
        {
          instituicao: 'UnB - Universidade de Brasília',
          curso: 'Bacharelado em Estatística',
          periodo: '2015 - 2019',
          descricao: 'Foco em análise estatística e modelagem de dados',
        },
        {
          instituicao: 'Coursera',
          curso: 'Data Science Specialization',
          periodo: '2020',
          descricao:
            'Certificação em ciência de dados pela Johns Hopkins University',
        },
      ],
      habilidades: [
        'Python',
        'SQL',
        'R',
        'Power BI',
        'Tableau',
        'Excel Avançado',
        'Machine Learning',
        'Pandas',
        'NumPy',
        'Matplotlib',
        'Seaborn',
        'Apache Spark',
        'AWS',
        'Google Analytics',
      ],
      idiomas: [
        { idioma: 'Português', nivel: 'Nativo' },
        { idioma: 'Inglês', nivel: 'Avançado' },
      ],
    },
  },
  {
    id: 'vendas-comercial',
    name: 'Consultor de Vendas',
    category: 'sales',
    description:
      'Template para profissionais de vendas e desenvolvimento comercial',
    color: 'from-green-500 to-teal-500',
    data: {
      nome: 'Roberto Lima',
      cargo: 'Consultor de Vendas Sênior',
      email: 'roberto.lima@email.com',
      telefone: '(11) 44444-4444',
      endereco: 'Porto Alegre, RS',
      linkedin: 'linkedin.com/in/robertolima',
      objetivo:
        'Consultor de Vendas com histórico comprovado de superação de metas. Especialista em vendas B2B, relacionamento com clientes e desenvolvimento de novos negócios.',
      experiencias: [
        {
          empresa: 'SalesForce Solutions',
          cargo: 'Consultor de Vendas Sênior',
          periodo: 'Mar 2020 - Presente',
          descricao:
            '• Superação de metas em 120% nos últimos 3 anos consecutivos\n• Desenvolvimento de carteira de clientes enterprise\n• Faturamento médio de R$ 2M por ano\n• Mentoria de novos consultores de vendas',
        },
        {
          empresa: 'TechSales Corp',
          cargo: 'Executivo de Vendas',
          periodo: 'Jun 2018 - Fev 2020',
          descricao:
            '• Prospecção e desenvolvimento de novos clientes\n• Negociação de contratos de alto valor\n• Relacionamento com C-level de grandes empresas\n• Implementação de CRM e automação de vendas',
        },
        {
          empresa: 'StartVendas',
          cargo: 'Representante de Vendas',
          periodo: 'Jan 2017 - Mai 2018',
          descricao:
            '• Vendas consultivas para PMEs\n• Atendimento ao cliente e pós-venda\n• Participação em feiras e eventos comerciais',
        },
      ],
      educacao: [
        {
          instituicao: 'PUCRS',
          curso: 'Bacharelado em Administração',
          periodo: '2013 - 2016',
          descricao: 'Foco em gestão comercial e marketing',
        },
        {
          instituicao: 'Fundação Estudar',
          curso: 'Programa de Liderança em Vendas',
          periodo: '2019',
          descricao: 'Técnicas avançadas de vendas e negociação',
        },
      ],
      habilidades: [
        'Vendas B2B',
        'Negociação',
        'CRM (Salesforce)',
        'Prospecção',
        'Relacionamento com Clientes',
        'Apresentações Comerciais',
        'Excel Avançado',
        'Pipeline Management',
        'Cold Calling',
        'Networking',
      ],
      idiomas: [
        { idioma: 'Português', nivel: 'Nativo' },
        { idioma: 'Inglês', nivel: 'Avançado' },
        { idioma: 'Espanhol', nivel: 'Intermediário' },
      ],
    },
  },
  {
    id: 'recursos-humanos',
    name: 'Especialista em RH',
    category: 'hr',
    description: 'Template para profissionais de recursos humanos e people ops',
    color: 'from-pink-500 to-rose-500',
    data: {
      nome: 'Fernanda Alves',
      cargo: 'Gerente de Recursos Humanos',
      email: 'fernanda.alves@email.com',
      telefone: '(11) 33333-3333',
      endereco: 'Salvador, BA',
      linkedin: 'linkedin.com/in/fernandaalves',
      objetivo:
        'Especialista em Recursos Humanos com foco em people analytics, cultura organizacional e desenvolvimento de talentos. Experiência em transformação digital de RH.',
      experiencias: [
        {
          empresa: 'People First Consulting',
          cargo: 'Gerente de Recursos Humanos',
          periodo: 'Abr 2021 - Presente',
          descricao:
            '• Gestão completa de RH para empresa de 500+ funcionários\n• Implementação de programa de diversidade e inclusão\n• Redução de 40% no turnover através de iniciativas de engajamento\n• Liderança de projetos de transformação cultural',
        },
        {
          empresa: 'TechStart Unicórnio',
          cargo: 'Business Partner de RH',
          periodo: 'Fev 2019 - Mar 2021',
          descricao:
            '• Parceria estratégica com lideranças de negócio\n• Desenvolvimento de programas de capacitação\n• Gestão de performance e sucessão\n• Implementação de people analytics',
        },
        {
          empresa: 'Corporação Nacional',
          cargo: 'Analista de RH',
          periodo: 'Jan 2017 - Jan 2019',
          descricao:
            '• Recrutamento e seleção para diversas áreas\n• Administração de benefícios e folha de pagamento\n• Treinamento e desenvolvimento de equipes',
        },
      ],
      educacao: [
        {
          instituicao: 'UFBA',
          curso: 'Bacharelado em Psicologia',
          periodo: '2013 - 2016',
          descricao: 'Foco em psicologia organizacional',
        },
        {
          instituicao: 'FGV',
          curso: 'Pós-graduação em Gestão de Pessoas',
          periodo: '2018 - 2019',
          descricao:
            'Especialização em people analytics e cultura organizacional',
        },
      ],
      habilidades: [
        'Recrutamento & Seleção',
        'People Analytics',
        'Gestão de Performance',
        'Cultura Organizacional',
        'Diversidade & Inclusão',
        'Treinamento & Desenvolvimento',
        'Excel Avançado',
        'Power BI',
        'HRIS',
        'Legislação Trabalhista',
      ],
      idiomas: [
        { idioma: 'Português', nivel: 'Nativo' },
        { idioma: 'Inglês', nivel: 'Fluente' },
        { idioma: 'Francês', nivel: 'Intermediário' },
      ],
    },
  },
  {
    id: 'contador-financeiro',
    name: 'Contador/Analista Financeiro',
    category: 'finance',
    description: 'Template para profissionais de contabilidade e finanças',
    color: 'from-blue-600 to-indigo-600',
    data: {
      nome: 'Luciana Rodrigues',
      cargo: 'Coordenadora Contábil',
      email: 'luciana.rodrigues@email.com',
      telefone: '(11) 22222-2222',
      endereco: 'Fortaleza, CE',
      linkedin: 'linkedin.com/in/lucianarodrigues',
      crc: 'CRC-CE 123456',
      objetivo:
        'Contadora com CRC ativo e especialização em controladoria. Experiência em análise financeira, planejamento tributário e implementação de controles internos.',
      experiencias: [
        {
          empresa: 'Grupo Financeiro Nacional',
          cargo: 'Coordenadora Contábil',
          periodo: 'Jan 2021 - Presente',
          descricao:
            '• Coordenação da equipe contábil (8 profissionais)\n• Elaboração de demonstrações financeiras (IFRS)\n• Planejamento tributário e compliance fiscal\n• Implementação de controles internos SOX',
        },
        {
          empresa: 'Indústria Metalúrgica',
          cargo: 'Analista Contábil Sênior',
          periodo: 'Mar 2019 - Dez 2020',
          descricao:
            '• Contabilização de operações industriais complexas\n• Análise de custos e margem de contribuição\n• Conciliações contábeis e fechamento mensal\n• Auditoria interna e externa',
        },
        {
          empresa: 'Escritório Contábil',
          cargo: 'Assistente Contábil',
          periodo: 'Fev 2017 - Fev 2019',
          descricao:
            '• Escrituração fiscal e contábil\n• Cálculo de impostos e obrigações acessórias\n• Atendimento a clientes pessoa jurídica',
        },
      ],
      educacao: [
        {
          instituicao: 'UFC - Universidade Federal do Ceará',
          curso: 'Bacharelado em Ciências Contábeis',
          periodo: '2013 - 2016',
          descricao: 'CRC ativo - Registro profissional',
        },
        {
          instituicao: 'FGV',
          curso: 'Pós-graduação em Controladoria',
          periodo: '2018 - 2019',
          descricao:
            'Especialização em controles internos e análise financeira',
        },
      ],
      habilidades: [
        'Contabilidade Geral',
        'IFRS',
        'Controladoria',
        'Planejamento Tributário',
        'Excel Avançado',
        'SAP',
        'Power BI',
        'Análise Financeira',
        'Auditoria',
        'Compliance',
        'Legislação Fiscal',
        'Controles Internos',
      ],
      idiomas: [
        { idioma: 'Português', nivel: 'Nativo' },
        { idioma: 'Inglês', nivel: 'Intermediário' },
      ],
    },
  },
  {
    id: 'enfermeira',
    name: 'Enfermeira',
    category: 'healthcare',
    description: 'Template para profissionais de enfermagem e saúde',
    color: 'from-teal-500 to-cyan-500',
    data: {
      nome: 'Juliana Medeiros',
      cargo: 'Enfermeira de UTI',
      email: 'juliana.medeiros@email.com',
      telefone: '(11) 11111-1111',
      endereco: 'Recife, PE',
      linkedin: 'linkedin.com/in/julianamedeiros',
      coren: 'COREN-PE 123456',
      objetivo:
        'Enfermeira com COREN ativo e especialização em UTI. Comprometida com cuidado humanizado e excelência no atendimento ao paciente.',
      experiencias: [
        {
          empresa: 'Hospital São Rafael',
          cargo: 'Enfermeira de UTI',
          periodo: 'Mai 2020 - Presente',
          descricao:
            '• Assistência de enfermagem em UTI adulto (20 leitos)\n• Administração de medicamentos e procedimentos invasivos\n• Liderança de equipe de técnicos de enfermagem\n• Implementação de protocolos de segurança do paciente',
        },
        {
          empresa: 'Clínica Médica Especializada',
          cargo: 'Enfermeira Assistencial',
          periodo: 'Jan 2019 - Abr 2020',
          descricao:
            '• Atendimento ambulatorial e procedimentos\n• Educação em saúde para pacientes e familiares\n• Controle de infecção hospitalar\n• Gestão de materiais e equipamentos',
        },
        {
          empresa: 'UBS Centro',
          cargo: 'Enfermeira da Estratégia Saúde da Família',
          periodo: 'Mar 2018 - Dez 2018',
          descricao:
            '• Atendimento em atenção básica\n• Consultas de enfermagem e procedimentos\n• Programas de prevenção e promoção da saúde',
        },
      ],
      educacao: [
        {
          instituicao: 'UFPE',
          curso: 'Bacharelado em Enfermagem',
          periodo: '2014 - 2017',
          descricao: 'COREN ativo - Registro profissional',
        },
        {
          instituicao: 'Hospital Sírio-Libanês',
          curso: 'Especialização em UTI Adulto',
          periodo: '2019 - 2020',
          descricao: 'Especialização em cuidados intensivos',
        },
      ],
      habilidades: [
        'Cuidados Intensivos',
        'Administração de Medicamentos',
        'Procedimentos Invasivos',
        'Liderança de Equipe',
        'Protocolos de Segurança',
        'Controle de Infecção',
        'Educação em Saúde',
        'Suporte Básico de Vida',
        'Gestão de Materiais',
      ],
      idiomas: [
        { idioma: 'Português', nivel: 'Nativo' },
        { idioma: 'Inglês', nivel: 'Intermediário' },
      ],
    },
  },
];

// Categorias disponíveis
export const templateCategories = [
  { id: 'all', name: 'Todos os Templates', icon: '📋' },
  { id: 'tech', name: 'Tecnologia', icon: '💻' },
  { id: 'marketing', name: 'Marketing', icon: '📈' },
  { id: 'creative', name: 'Design/Criativo', icon: '🎨' },
  { id: 'management', name: 'Gestão', icon: '👔' },
  { id: 'data', name: 'Dados/Analytics', icon: '📊' },
  { id: 'sales', name: 'Vendas', icon: '💼' },
  { id: 'hr', name: 'Recursos Humanos', icon: '👥' },
  { id: 'finance', name: 'Finanças', icon: '💰' },
  { id: 'healthcare', name: 'Saúde', icon: '🏥' },
];
