import React from 'react';
import { Page, Text, View, Document, StyleSheet } from '@react-pdf/renderer';

const styles = StyleSheet.create({
  page: {
    fontFamily: 'Helvetica',
    fontSize: 12,
    padding: 20,
  },
  header: {
    padding: 20,
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },
  section: {
    marginTop: 10,
    marginBottom: 10,
  },
  label: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  skillTag: {
    backgroundColor: '#dbeafe',
    color: '#1e40af',
    padding: '4 8',
    borderRadius: 12,
    margin: 2,
    fontSize: 10,
  },
});

export default function ResumePDFDocument({
  formData,
  headerColor = '#3b82f6',
}) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Cabeçalho com cor dinâmica */}
        <View style={{ ...styles.header, backgroundColor: headerColor }}>
          <Text>{formData.nome || 'Nome do Candidato'}</Text>
          {formData.cargo && (
            <Text style={{ fontSize: 16, marginTop: 5, opacity: 0.9 }}>
              {formData.cargo}
            </Text>
          )}
        </View>

        {/* Contato */}
        {(formData.email || formData.telefone || formData.endereco) && (
          <View style={styles.section}>
            <Text style={styles.label}>CONTATO</Text>
            {formData.email && (
              <View style={styles.contactItem}>
                <Text>Email: {formData.email}</Text>
              </View>
            )}
            {formData.telefone && (
              <View style={styles.contactItem}>
                <Text>Telefone: {formData.telefone}</Text>
              </View>
            )}
            {formData.endereco && (
              <View style={styles.contactItem}>
                <Text>Endereço: {formData.endereco}</Text>
              </View>
            )}
          </View>
        )}

        {/* Objetivo */}
        {formData.objetivo && (
          <View style={styles.section}>
            <Text style={styles.label}>OBJETIVO PROFISSIONAL</Text>
            <Text>{formData.objetivo}</Text>
          </View>
        )}

        {/* Experiência */}
        {formData.experiencias &&
          formData.experiencias.some((exp) => exp.empresa) && (
            <View style={styles.section}>
              <Text style={styles.label}>EXPERIÊNCIA PROFISSIONAL</Text>
              {formData.experiencias.map(
                (exp, index) =>
                  exp.empresa && (
                    <View key={index} style={{ marginBottom: 10 }}>
                      <Text style={{ fontWeight: 'bold' }}>
                        {exp.cargo || 'Cargo não informado'}
                      </Text>
                      <Text style={{ color: '#2563eb' }}>{exp.empresa}</Text>
                      {exp.periodo && (
                        <Text style={{ fontSize: 10, color: '#6b7280' }}>
                          {exp.periodo}
                        </Text>
                      )}
                      {exp.descricao && (
                        <Text style={{ marginTop: 4 }}>{exp.descricao}</Text>
                      )}
                    </View>
                  )
              )}
            </View>
          )}

        {/* Educação */}
        {formData.educacao &&
          formData.educacao.some((edu) => edu.instituicao) && (
            <View style={styles.section}>
              <Text style={styles.label}>FORMAÇÃO ACADÊMICA</Text>
              {formData.educacao.map(
                (edu, index) =>
                  edu.instituicao && (
                    <View key={index} style={{ marginBottom: 8 }}>
                      <Text style={{ fontWeight: 'bold' }}>
                        {edu.curso || 'Curso não informado'}
                      </Text>
                      <Text style={{ color: '#059669' }}>
                        {edu.instituicao}
                      </Text>
                      {edu.periodo && (
                        <Text style={{ fontSize: 10, color: '#6b7280' }}>
                          {edu.periodo}
                        </Text>
                      )}
                      {edu.descricao && (
                        <Text style={{ marginTop: 2, fontSize: 10 }}>
                          {edu.descricao}
                        </Text>
                      )}
                    </View>
                  )
              )}
            </View>
          )}

        {/* Habilidades */}
        {formData.habilidades &&
          formData.habilidades.some((skill) => skill.trim()) && (
            <View style={styles.section}>
              <Text style={styles.label}>HABILIDADES</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                {formData.habilidades.map(
                  (skill, index) =>
                    skill.trim() && (
                      <Text key={index} style={styles.skillTag}>
                        {skill}
                      </Text>
                    )
                )}
              </View>
            </View>
          )}

        {/* Idiomas */}
        {formData.idiomas &&
          formData.idiomas.some((idioma) => idioma.idioma) && (
            <View style={styles.section}>
              <Text style={styles.label}>IDIOMAS</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                {formData.idiomas.map(
                  (idioma, index) =>
                    idioma.idioma && (
                      <View
                        key={index}
                        style={{ marginRight: 15, marginBottom: 8 }}
                      >
                        <Text style={{ fontWeight: 'bold' }}>
                          {idioma.idioma}
                        </Text>
                        <Text style={{ fontSize: 10 }}>
                          {idioma.nivel || 'Nível não informado'}
                        </Text>
                      </View>
                    )
                )}
              </View>
            </View>
          )}
      </Page>
    </Document>
  );
}
