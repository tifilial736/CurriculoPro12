// services/pdfGenerator.jsx
import React from 'react';
import {
  Page,
  Text,
  View,
  Document,
  StyleSheet,
  Font,
  Link,
} from '@react-pdf/renderer';

// Registrar fontes (opcional)
Font.register({
  family: 'Helvetica',
  fonts: [
    {
      src: 'https://cdnjs.cloudflare.com/ajax/libs/ink/3.1.10/fonts/Roboto/roboto-light-webfont.ttf',
      fontWeight: 300,
    },
    {
      src: 'https://cdnjs.cloudflare.com/ajax/libs/ink/3.1.10/fonts/Roboto/roboto-regular-webfont.ttf',
      fontWeight: 400,
    },
    {
      src: 'https://cdnjs.cloudflare.com/ajax/libs/ink/3.1.10/fonts/Roboto/roboto-medium-webfont.ttf',
      fontWeight: 500,
    },
    {
      src: 'https://cdnjs.cloudflare.com/ajax/libs/ink/3.1.10/fonts/Roboto/roboto-bold-webfont.ttf',
      fontWeight: 700,
    },
  ],
});

// Estilos base compartilhados
const baseStyles = StyleSheet.create({
  page: {
    padding: 30,
    fontFamily: 'Helvetica',
    lineHeight: 1.4,
  },
  section: {
    marginBottom: 15,
  },
  title: {
    fontSize: 20,
    marginBottom: 5,
    fontWeight: 700,
  },
  subtitle: {
    fontSize: 14,
    marginBottom: 10,
    fontWeight: 500,
    color: '#333',
  },
  text: {
    fontSize: 11,
    marginBottom: 4,
  },
  bold: {
    fontWeight: 700,
  },
  divider: {
    height: 1,
    backgroundColor: '#ccc',
    marginVertical: 10,
  },
});

// Template 1: Estilo Clássico (para desenvolvedores)
const ClassicTemplate = ({ data }) => (
  <Document>
    <Page size="A4" style={baseStyles.page}>
      {/* Cabeçalho */}
      <View
        style={[baseStyles.section, { textAlign: 'center', marginBottom: 20 }]}
      >
        <Text style={[baseStyles.title, { textTransform: 'uppercase' }]}>
          {data.nome || 'Nome não informado'}
        </Text>
        <Text style={[baseStyles.subtitle, { color: '#555' }]}>
          {data.objetivo ? data.objetivo.split('.')[0] + '.' : 'Profissional'}
        </Text>
        <View style={[baseStyles.divider, { marginTop: 15 }]} />
      </View>

      {/* Informações de Contato */}
      <View
        style={[
          baseStyles.section,
          { flexDirection: 'row', justifyContent: 'space-between' },
        ]}
      >
        <View style={{ width: '48%' }}>
          <Text style={[baseStyles.text, baseStyles.bold]}>CONTATO</Text>
          <Text style={baseStyles.text}>
            Email: {data.email || 'Não informado'}
          </Text>
          <Text style={baseStyles.text}>
            Telefone: {data.telefone || 'Não informado'}
          </Text>
          <Text style={baseStyles.text}>
            Localização: {data.endereco || 'Não informado'}
          </Text>
        </View>

        <View style={{ width: '48%' }}>
          <Text style={[baseStyles.text, baseStyles.bold]}>OBJETIVO</Text>
          <Text style={baseStyles.text}>
            {data.objetivo || 'Não informado'}
          </Text>
        </View>
      </View>

      <View style={baseStyles.divider} />

      {/* Experiência Profissional */}
      <View style={baseStyles.section}>
        <Text
          style={[
            baseStyles.subtitle,
            { borderBottom: '1 solid #000', paddingBottom: 4 },
          ]}
        >
          EXPERIÊNCIA PROFISSIONAL
        </Text>
        {data.experiencias?.map((exp, idx) => (
          <View key={idx} style={{ marginBottom: 10, marginTop: 8 }}>
            <View
              style={{ flexDirection: 'row', justifyContent: 'space-between' }}
            >
              <Text style={[baseStyles.text, baseStyles.bold]}>
                {exp.cargo || 'Cargo não informado'}
              </Text>
              <Text style={[baseStyles.text, { color: '#555' }]}>
                {exp.periodo || 'Período não informado'}
              </Text>
            </View>
            <Text style={[baseStyles.text, baseStyles.bold, { color: '#333' }]}>
              {exp.empresa || 'Empresa não informada'}
            </Text>
            <Text style={[baseStyles.text, { marginTop: 4 }]}>
              {exp.descricao || ''}
            </Text>
          </View>
        ))}
      </View>

      <View style={baseStyles.divider} />

      {/* Educação */}
      <View style={baseStyles.section}>
        <Text
          style={[
            baseStyles.subtitle,
            { borderBottom: '1 solid #000', paddingBottom: 4 },
          ]}
        >
          FORMAÇÃO ACADÊMICA
        </Text>
        {data.educacao?.map((edu, idx) => (
          <View key={idx} style={{ marginBottom: 10, marginTop: 8 }}>
            <View
              style={{ flexDirection: 'row', justifyContent: 'space-between' }}
            >
              <Text style={[baseStyles.text, baseStyles.bold]}>
                {edu.curso || 'Curso não informado'}
              </Text>
              <Text style={[baseStyles.text, { color: '#555' }]}>
                {edu.periodo || 'Período não informado'}
              </Text>
            </View>
            <Text style={[baseStyles.text, { color: '#333' }]}>
              {edu.instituicao || 'Instituição não informada'}
            </Text>
            <Text style={[baseStyles.text, { marginTop: 4 }]}>
              {edu.descricao || ''}
            </Text>
          </View>
        ))}
      </View>

      <View style={baseStyles.divider} />

      {/* Habilidades e Idiomas lado a lado */}
      <View
        style={[
          baseStyles.section,
          { flexDirection: 'row', justifyContent: 'space-between' },
        ]}
      >
        <View style={{ width: '48%' }}>
          <Text
            style={[
              baseStyles.subtitle,
              { borderBottom: '1 solid #000', paddingBottom: 4 },
            ]}
          >
            HABILIDADES
          </Text>
          {data.habilidades?.map((hab, idx) => (
            <Text key={idx} style={[baseStyles.text, { marginBottom: 3 }]}>
              • {hab}
            </Text>
          ))}
        </View>

        <View style={{ width: '48%' }}>
          <Text
            style={[
              baseStyles.subtitle,
              { borderBottom: '1 solid #000', paddingBottom: 4 },
            ]}
          >
            IDIOMAS
          </Text>
          {data.idiomas?.map((idioma, idx) => (
            <Text key={idx} style={[baseStyles.text, { marginBottom: 3 }]}>
              • {idioma.idioma}: {idioma.nivel}
            </Text>
          ))}
        </View>
      </View>
    </Page>
  </Document>
);

// Template 2: Estilo Moderno (para designers)
const ModernTemplate = ({ data }) => (
  <Document>
    <Page size="A4" style={[baseStyles.page, { backgroundColor: '#f8f9fa' }]}>
      {/* Cabeçalho com fundo colorido */}
      <View
        style={{
          backgroundColor: '#4f46e5',
          padding: 20,
          margin: -30,
          marginBottom: 20,
          color: 'white',
        }}
      >
        <Text
          style={{
            fontSize: 22,
            fontWeight: 700,
            color: 'white',
            marginBottom: 5,
          }}
        >
          {data.nome || 'Nome não informado'}
        </Text>
        <Text style={{ fontSize: 14, color: 'white', opacity: 0.9 }}>
          {data.objetivo ? data.objetivo.split('.')[0] + '.' : 'Profissional'}
        </Text>
      </View>

      {/* Duas colunas: Contato e Perfil */}
      <View style={{ flexDirection: 'row', marginBottom: 15 }}>
        <View style={{ width: '40%', paddingRight: 15 }}>
          <Text style={[baseStyles.subtitle, { color: '#4f46e5' }]}>
            CONTATO
          </Text>
          <Text style={baseStyles.text}>
            📧 {data.email || 'Não informado'}
          </Text>
          <Text style={baseStyles.text}>
            📞 {data.telefone || 'Não informado'}
          </Text>
          <Text style={baseStyles.text}>
            📍 {data.endereco || 'Não informado'}
          </Text>
        </View>

        <View
          style={{
            width: '60%',
            paddingLeft: 15,
            borderLeft: '1 solid #e5e7eb',
          }}
        >
          <Text style={[baseStyles.subtitle, { color: '#4f46e5' }]}>
            PERFIL
          </Text>
          <Text style={baseStyles.text}>
            {data.objetivo || 'Não informado'}
          </Text>
        </View>
      </View>

      {/* Experiência Profissional */}
      <View style={baseStyles.section}>
        <Text
          style={[
            baseStyles.subtitle,
            {
              color: '#4f46e5',
              borderBottom: '2 solid #4f46e5',
              paddingBottom: 5,
            },
          ]}
        >
          EXPERIÊNCIA PROFISSIONAL
        </Text>
        {data.experiencias?.map((exp, idx) => (
          <View key={idx} style={{ marginBottom: 12, marginTop: 10 }}>
            <View
              style={{ flexDirection: 'row', justifyContent: 'space-between' }}
            >
              <Text
                style={[baseStyles.text, baseStyles.bold, { color: '#4f46e5' }]}
              >
                {exp.cargo || 'Cargo não informado'}
              </Text>
              <Text style={[baseStyles.text, { color: '#6b7280' }]}>
                {exp.periodo || 'Período não informado'}
              </Text>
            </View>
            <Text style={[baseStyles.text, baseStyles.bold]}>
              {exp.empresa || 'Empresa não informada'}
            </Text>
            <Text style={[baseStyles.text, { marginTop: 5 }]}>
              {exp.descricao || ''}
            </Text>
          </View>
        ))}
      </View>

      {/* Educação e Habilidades lado a lado */}
      <View style={{ flexDirection: 'row', marginBottom: 15 }}>
        <View style={{ width: '48%', paddingRight: 10 }}>
          <Text
            style={[
              baseStyles.subtitle,
              {
                color: '#4f46e5',
                borderBottom: '2 solid #4f46e5',
                paddingBottom: 5,
              },
            ]}
          >
            FORMAÇÃO
          </Text>
          {data.educacao?.map((edu, idx) => (
            <View key={idx} style={{ marginBottom: 10, marginTop: 8 }}>
              <Text style={[baseStyles.text, baseStyles.bold]}>
                {edu.curso || 'Curso não informado'}
              </Text>
              <Text style={[baseStyles.text, { color: '#6b7280' }]}>
                {edu.instituicao || 'Instituição não informada'}
              </Text>
              <Text style={[baseStyles.text, { color: '#6b7280' }]}>
                {edu.periodo || 'Período não informado'}
              </Text>
              <Text style={[baseStyles.text, { marginTop: 3 }]}>
                {edu.descricao || ''}
              </Text>
            </View>
          ))}
        </View>

        <View style={{ width: '52%', paddingLeft: 10 }}>
          <Text
            style={[
              baseStyles.subtitle,
              {
                color: '#4f46e5',
                borderBottom: '2 solid #4f46e5',
                paddingBottom: 5,
              },
            ]}
          >
            HABILIDADES
          </Text>
          <View
            style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 5 }}
          >
            {data.habilidades?.map((hab, idx) => (
              <View
                key={idx}
                style={{
                  backgroundColor: '#eef2ff',
                  paddingHorizontal: 10,
                  paddingVertical: 4,
                  borderRadius: 12,
                  marginRight: 6,
                  marginBottom: 6,
                }}
              >
                <Text style={[baseStyles.text, { color: '#4f46e5' }]}>
                  {hab}
                </Text>
              </View>
            ))}
          </View>

          <Text
            style={[
              baseStyles.subtitle,
              {
                color: '#4f46e5',
                borderBottom: '2 solid #4f46e5',
                paddingBottom: 5,
                marginTop: 15,
              },
            ]}
          >
            IDIOMAS
          </Text>
          {data.idiomas?.map((idioma, idx) => (
            <View key={idx} style={{ marginBottom: 6, marginTop: 5 }}>
              <Text style={[baseStyles.text, baseStyles.bold]}>
                {idioma.idioma}
              </Text>
              <Text style={[baseStyles.text, { color: '#6b7280' }]}>
                {idioma.nivel}
              </Text>
            </View>
          ))}
        </View>
      </View>
    </Page>
  </Document>
);

// Template 3: Estilo Minimalista (para gerentes)
const MinimalistTemplate = ({ data }) => (
  <Document>
    <Page size="A4" style={[baseStyles.page, { padding: 40 }]}>
      {/* Cabeçalho minimalista */}
      <View style={[baseStyles.section, { marginBottom: 25 }]}>
        <Text style={[baseStyles.title, { fontSize: 24, letterSpacing: 1 }]}>
          {data.nome || 'Nome não informado'}
        </Text>
        <Text
          style={[
            baseStyles.text,
            { fontSize: 12, color: '#666', marginTop: 2 },
          ]}
        >
          {data.objetivo ? data.objetivo.split('.')[0] + '.' : 'Profissional'}
        </Text>
      </View>

      {/* Divisor fino */}
      <View
        style={[baseStyles.divider, { backgroundColor: '#000', height: 0.5 }]}
      />

      {/* Informações de contato em linha */}
      <View
        style={[
          baseStyles.section,
          {
            flexDirection: 'row',
            justifyContent: 'space-between',
            marginBottom: 25,
          },
        ]}
      >
        <Text style={[baseStyles.text, { fontSize: 10 }]}>
          {data.email || 'Email não informado'}
        </Text>
        <Text style={[baseStyles.text, { fontSize: 10 }]}>
          {data.telefone || 'Telefone não informado'}
        </Text>
        <Text style={[baseStyles.text, { fontSize: 10 }]}>
          {data.endereco || 'Localização não informada'}
        </Text>
      </View>

      {/* Experiência Profissional */}
      <View style={[baseStyles.section, { marginBottom: 20 }]}>
        <Text
          style={[
            baseStyles.text,
            {
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: 1,
              marginBottom: 15,
            },
          ]}
        >
          EXPERIÊNCIA
        </Text>
        {data.experiencias?.map((exp, idx) => (
          <View key={idx} style={{ marginBottom: 15 }}>
            <View
              style={{ flexDirection: 'row', justifyContent: 'space-between' }}
            >
              <Text
                style={[baseStyles.text, baseStyles.bold, { fontSize: 11 }]}
              >
                {exp.cargo || 'Cargo não informado'}
              </Text>
              <Text style={[baseStyles.text, { fontSize: 10, color: '#666' }]}>
                {exp.periodo || 'Período não informado'}
              </Text>
            </View>
            <Text
              style={[
                baseStyles.text,
                { fontSize: 10, color: '#444', marginBottom: 4 },
              ]}
            >
              {exp.empresa || 'Empresa não informada'}
            </Text>
            <Text style={[baseStyles.text, { fontSize: 10 }]}>
              {exp.descricao || ''}
            </Text>
          </View>
        ))}
      </View>

      {/* Educação e Habilidades em colunas */}
      <View style={{ flexDirection: 'row', marginBottom: 20 }}>
        <View style={{ width: '50%', paddingRight: 20 }}>
          <Text
            style={[
              baseStyles.text,
              {
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: 1,
                marginBottom: 15,
              },
            ]}
          >
            EDUCAÇÃO
          </Text>
          {data.educacao?.map((edu, idx) => (
            <View key={idx} style={{ marginBottom: 12 }}>
              <Text
                style={[baseStyles.text, baseStyles.bold, { fontSize: 11 }]}
              >
                {edu.curso || 'Curso não informado'}
              </Text>
              <Text style={[baseStyles.text, { fontSize: 10, color: '#444' }]}>
                {edu.instituicao || 'Instituição não informada'}
              </Text>
              <Text style={[baseStyles.text, { fontSize: 10, color: '#666' }]}>
                {edu.periodo || 'Período não informado'}
              </Text>
            </View>
          ))}
        </View>

        <View style={{ width: '50%' }}>
          <Text
            style={[
              baseStyles.text,
              {
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: 1,
                marginBottom: 15,
              },
            ]}
          >
            HABILIDADES
          </Text>
          {data.habilidades?.map((hab, idx) => (
            <Text
              key={idx}
              style={[baseStyles.text, { fontSize: 10, marginBottom: 4 }]}
            >
              • {hab}
            </Text>
          ))}

          <Text
            style={[
              baseStyles.text,
              {
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: 1,
                marginTop: 15,
                marginBottom: 10,
              },
            ]}
          >
            IDIOMAS
          </Text>
          {data.idiomas?.map((idioma, idx) => (
            <Text
              key={idx}
              style={[baseStyles.text, { fontSize: 10, marginBottom: 3 }]}
            >
              • {idioma.idioma}: {idioma.nivel}
            </Text>
          ))}
        </View>
      </View>

      {/* Objetivo no rodapé */}
      <View style={[baseStyles.section, { marginTop: 'auto' }]}>
        <View
          style={[baseStyles.divider, { backgroundColor: '#000', height: 0.5 }]}
        />
        <Text
          style={[
            baseStyles.text,
            {
              fontSize: 10,
              textAlign: 'center',
              color: '#666',
              marginTop: 10,
            },
          ]}
        >
          {data.objetivo || ''}
        </Text>
      </View>
    </Page>
  </Document>
);

// Componente principal que seleciona o template apropriado
export function ResumePDFDocument({ data, templateId = 'dev-frontend' }) {
  // Selecionar o template baseado no ID
  const renderTemplate = () => {
    switch (templateId) {
      case 'dev-frontend':
      case 'analista-dados':
      case 'contador-financeiro':
        return <ClassicTemplate data={data} />;

      case 'designer-ux':
      case 'marketing-digital':
      case 'recursos-humanos':
        return <ModernTemplate data={data} />;

      case 'gerente-projetos':
      case 'vendas-comercial':
      case 'enfermeira':
        return <MinimalistTemplate data={data} />;

      default:
        return <ClassicTemplate data={data} />;
    }
  };

  return renderTemplate();
}
