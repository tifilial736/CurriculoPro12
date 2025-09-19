import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { usePayment } from '../contexts/PaymentContext';
import { PDFViewer, pdf } from '@react-pdf/renderer';
import {
  Page,
  Text,
  View,
  Document,
  StyleSheet,
  Font,
  Image,
} from '@react-pdf/renderer';
import { supabase } from '../lib/supabase';
import {
  getTemplateColor,
  getHexColorFromTemplate,
} from '../utils/templateColors';
import PaymentModal from './PaymentModal';
import {
  Download,
  Lock,
  Crown,
  CreditCard,
  CheckCircle,
  AlertCircle,
  ArrowLeft,
  Edit,
  Share2,
  Eye,
} from 'lucide-react';

// Registrar fontes apenas se não estiverem já registradas
try {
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
} catch (error) {
  console.warn('Font registration failed:', error);
}

// Estilos base
const baseStyles = StyleSheet.create({
  page: { padding: 30, fontFamily: 'Helvetica', lineHeight: 1.4 },
  section: { marginBottom: 15 },
  title: { fontSize: 20, marginBottom: 5, fontWeight: 700 },
  subtitle: { fontSize: 14, marginBottom: 10, fontWeight: 500, color: '#333' },
  text: { fontSize: 11, marginBottom: 4 },
  bold: { fontWeight: 700 },
  divider: { height: 1, backgroundColor: '#ccc', marginVertical: 10 },
});

// Função auxiliar para verificar se uma seção tem conteúdo
const hasContent = (data, field) => {
  if (!data || !data[field]) return false;

  if (Array.isArray(data[field])) {
    return (
      data[field].length > 0 &&
      data[field].some((item) => {
        if (typeof item === 'object') {
          return Object.values(item).some(
            (value) => value && value.toString().trim() !== ''
          );
        }
        return item && item.toString().trim() !== '';
      })
    );
  }

  return data[field].toString().trim() !== '';
};

// ------------------- Templates ------------------- //

// Template Clássico
const ClassicTemplate = ({
  data,
  templateId = 'dev-frontend',
  headerColor = null,
  secondaryColor = null,
  accentColor = null,
}) => {
  const colors = getTemplateColor(templateId);
  const finalHeaderColor = headerColor || colors.primary;
  const finalSecondaryColor = secondaryColor || colors.secondary;
  const finalAccentColor = accentColor || colors.accent;

  return (
    <Document>
      <Page size="A4" style={baseStyles.page}>
        {/* Cabeçalho */}
        <View
          style={[
            baseStyles.section,
            {
              textAlign: 'center',
              backgroundColor: finalHeaderColor,
              color: 'white',
              padding: 20,
              margin: -30,
              marginBottom: 20,
            },
          ]}
        >
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: data.foto ? 'flex-start' : 'center',
              paddingLeft: data.foto ? 40 : 0,
            }}
          >
            {data.foto && (
              <View style={{ marginRight: 25 }}>
                <Image
                  src={data.foto}
                  style={{
                    width: 80,
                    height: 100,
                    borderRadius: 8,
                    border: '2px solid white',
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.1,
                    shadowRadius: 3,
                  }}
                />
              </View>
            )}
            <View
              style={{
                flex: 1,
                textAlign: data.foto ? 'left' : 'center',
                marginLeft: data.foto ? 15 : 0,
              }}
            >
              <Text
                style={[
                  baseStyles.title,
                  {
                    textTransform: 'uppercase',
                    color: 'white',
                    fontSize: 24,
                    marginBottom: 5,
                  },
                ]}
              >
                {data.nome || 'Nome não informado'}
              </Text>
            </View>
          </View>
        </View>

        {/* Contato - Só mostra se houver pelo menos um campo de contato */}
        {(data.email || data.telefone || data.endereco) && (
          <View
            style={[
              baseStyles.section,
              {
                backgroundColor: '#f8fafc',
                padding: 15,
                borderRadius: 8,
                marginBottom: 15,
                border: `1px solid ${finalHeaderColor}30`,
                shadowColor: finalHeaderColor,
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.05,
                shadowRadius: 3,
              },
            ]}
          >
            <View
              style={{ flexDirection: 'row', justifyContent: 'space-around' }}
            >
              {data.email && (
                <Text style={[baseStyles.text, { fontSize: 10 }]}>
                  Email: {data.email}
                </Text>
              )}
              {data.telefone && (
                <Text style={[baseStyles.text, { fontSize: 10 }]}>
                  Tel: {data.telefone}
                </Text>
              )}
              {data.endereco && (
                <Text style={[baseStyles.text, { fontSize: 10 }]}>
                  Local: {data.endereco}
                </Text>
              )}
            </View>
          </View>
        )}

        {/* Objetivo - Só mostra se houver conteúdo */}
        {hasContent(data, 'objetivo') && (
          <View
            style={[
              baseStyles.section,
              {
                backgroundColor: 'white',
                padding: 15,
                borderRadius: 8,
                shadowColor: finalHeaderColor,
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.05,
                shadowRadius: 3,
              },
            ]}
          >
            <Text
              style={[
                baseStyles.subtitle,
                {
                  color: finalHeaderColor,
                  borderBottomWidth: 2,
                  borderBottomColor: finalHeaderColor,
                  paddingBottom: 4,
                },
              ]}
            >
              OBJETIVO PROFISSIONAL
            </Text>
            <Text style={[baseStyles.text, { marginTop: 8 }]}>
              {data.objetivo}
            </Text>
          </View>
        )}

        {hasContent(data, 'objetivo') && <View style={baseStyles.divider} />}

        {/* Experiência - Só mostra se houver experiências */}
        {hasContent(data, 'experiencias') && (
          <View
            style={[
              baseStyles.section,
              {
                backgroundColor: 'white',
                padding: 15,
                borderRadius: 8,
                shadowColor: finalHeaderColor,
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.05,
                shadowRadius: 3,
              },
            ]}
          >
            <Text
              style={[
                baseStyles.subtitle,
                {
                  color: finalHeaderColor,
                  borderBottomWidth: 2,
                  borderBottomColor: finalHeaderColor,
                  paddingBottom: 4,
                },
              ]}
            >
              EXPERIÊNCIA PROFISSIONAL
            </Text>
            {data.experiencias?.map((exp, idx) => (
              <View
                key={idx}
                style={{
                  marginBottom: 10,
                  marginTop: 8,
                  borderLeftWidth: 3,
                  borderLeftColor: finalHeaderColor,
                  paddingLeft: 10,
                  backgroundColor: `${finalHeaderColor}05`,
                  padding: 10,
                  borderRadius: 6,
                  shadowColor: finalHeaderColor,
                  shadowOffset: { width: 0, height: 0.5 },
                  shadowOpacity: 0.05,
                  shadowRadius: 2,
                }}
              >
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                  }}
                >
                  <Text style={[baseStyles.text, baseStyles.bold]}>
                    {exp.cargo || 'Cargo não informado'}
                  </Text>
                  <Text
                    style={[
                      baseStyles.text,
                      {
                        color: '#555',
                        backgroundColor: '#f0f0f0',
                        padding: 3,
                        borderRadius: 3,
                      },
                    ]}
                  >
                    {exp.periodo || 'Período não informado'}
                  </Text>
                </View>
                <Text
                  style={[
                    baseStyles.text,
                    baseStyles.bold,
                    { color: finalHeaderColor },
                  ]}
                >
                  {exp.empresa || 'Empresa não informada'}
                </Text>
                {exp.descricao && (
                  <Text style={[baseStyles.text, { marginTop: 4 }]}>
                    {exp.descricao}
                  </Text>
                )}
              </View>
            ))}
          </View>
        )}

        {hasContent(data, 'experiencias') && (
          <View style={baseStyles.divider} />
        )}

        {/* Educação - Só mostra se houver educação */}
        {hasContent(data, 'educacao') && (
          <View
            style={[
              baseStyles.section,
              {
                backgroundColor: 'white',
                padding: 15,
                borderRadius: 8,
                shadowColor: finalHeaderColor,
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.05,
                shadowRadius: 3,
              },
            ]}
          >
            <Text
              style={[
                baseStyles.subtitle,
                {
                  color: finalHeaderColor,
                  borderBottomWidth: 2,
                  borderBottomColor: finalHeaderColor,
                  paddingBottom: 4,
                },
              ]}
            >
              FORMAÇÃO ACADÊMICA
            </Text>
            {data.educacao?.map((edu, idx) => (
              <View
                key={idx}
                style={{
                  marginBottom: 10,
                  marginTop: 8,
                  borderLeftWidth: 3,
                  borderLeftColor: finalHeaderColor,
                  paddingLeft: 10,
                  backgroundColor: `${finalHeaderColor}05`,
                  padding: 10,
                  borderRadius: 6,
                  shadowColor: finalHeaderColor,
                  shadowOffset: { width: 0, height: 0.5 },
                  shadowOpacity: 0.05,
                  shadowRadius: 2,
                }}
              >
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                  }}
                >
                  <Text style={[baseStyles.text, baseStyles.bold]}>
                    {edu.curso || 'Curso não informado'}
                  </Text>
                  <Text
                    style={[
                      baseStyles.text,
                      {
                        color: '#555',
                        backgroundColor: '#f0f0f0',
                        padding: 3,
                        borderRadius: 3,
                      },
                    ]}
                  >
                    {edu.periodo || 'Período não informado'}
                  </Text>
                </View>
                <Text style={[baseStyles.text, { color: finalHeaderColor }]}>
                  {edu.instituicao || 'Instituição não informada'}
                </Text>
                {edu.descricao && (
                  <Text style={[baseStyles.text, { marginTop: 4 }]}>
                    {edu.descricao}
                  </Text>
                )}
              </View>
            ))}
          </View>
        )}

        {(hasContent(data, 'educacao') ||
          hasContent(data, 'habilidades') ||
          hasContent(data, 'idiomas')) && <View style={baseStyles.divider} />}

        {/* Habilidades e Idiomas - Só mostra se houver conteúdo */}
        <View style={{ flexDirection: 'row', marginBottom: 15 }}>
          {/* Habilidades */}
          {hasContent(data, 'habilidades') && (
            <View
              style={{
                width: '48%',
                paddingRight: 10,
                backgroundColor: 'white',
                padding: 15,
                borderRadius: 8,
                marginRight: 8,
                shadowColor: finalHeaderColor,
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.05,
                shadowRadius: 3,
              }}
            >
              <Text
                style={[
                  baseStyles.subtitle,
                  {
                    color: finalHeaderColor,
                    borderBottomWidth: 2,
                    borderBottomColor: finalHeaderColor,
                    paddingBottom: 4,
                  },
                ]}
              >
                HABILIDADES
              </Text>
              {data.habilidades?.map((hab, idx) => (
                <View
                  key={idx}
                  style={{
                    backgroundColor: `${finalHeaderColor}20`,
                    padding: 6,
                    borderRadius: 4,
                    marginBottom: 3,
                    marginTop: 3,
                    shadowColor: finalHeaderColor,
                    shadowOffset: { width: 0, height: 0.5 },
                    shadowOpacity: 0.1,
                    shadowRadius: 1,
                  }}
                >
                  <Text
                    style={[
                      baseStyles.text,
                      { fontSize: 10, color: finalHeaderColor },
                    ]}
                  >
                    • {hab}
                  </Text>
                </View>
              ))}
            </View>
          )}

          {/* Idiomas */}
          {hasContent(data, 'idiomas') && (
            <View
              style={{
                width: hasContent(data, 'habilidades') ? '48%' : '100%',
                backgroundColor: 'white',
                padding: 15,
                borderRadius: 8,
                shadowColor: finalHeaderColor,
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.05,
                shadowRadius: 3,
              }}
            >
              <Text
                style={[
                  baseStyles.subtitle,
                  {
                    color: finalHeaderColor,
                    borderBottomWidth: 2,
                    borderBottomColor: finalHeaderColor,
                    paddingBottom: 4,
                  },
                ]}
              >
                IDIOMAS
              </Text>
              {data.idiomas?.map((idioma, idx) => (
                <View
                  key={idx}
                  style={{
                    backgroundColor: `${finalHeaderColor}10`,
                    padding: 6,
                    borderRadius: 4,
                    marginBottom: 3,
                    marginTop: 3,
                    shadowColor: finalHeaderColor,
                    shadowOffset: { width: 0, height: 0.5 },
                    shadowOpacity: 0.08,
                    shadowRadius: 1,
                  }}
                >
                  <Text style={[baseStyles.text, { fontSize: 10 }]}>
                    • {idioma.idioma}: {idioma.nivel}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>
      </Page>
    </Document>
  );
};

// Template Moderno (implementação similar com verificações de conteúdo)
const ModernTemplate = ({
  data,
  templateId = 'designer-ux',
  headerColor = null,
  secondaryColor = null,
  accentColor = null,
}) => {
  const colors = getTemplateColor(templateId);
  const finalHeaderColor = headerColor || colors.primary;
  const finalSecondaryColor = secondaryColor || colors.secondary;
  const finalAccentColor = accentColor || colors.accent;

  return (
    <Document>
      <Page size="A4" style={[baseStyles.page, { backgroundColor: '#f8f9fa' }]}>
        {/* Cabeçalho com sombra suave */}
        <View
          style={{
            backgroundColor: finalHeaderColor,
            padding: 20,
            margin: -30,
            marginBottom: 20,
            shadowColor: finalHeaderColor,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            {data.foto && (
              <View style={{ marginRight: 20 }}>
                <Image
                  src={data.foto}
                  style={{
                    width: 80,
                    height: 100,
                    borderRadius: 8,
                    border: '2px solid white',
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 1 },
                    shadowOpacity: 0.1,
                    shadowRadius: 2,
                  }}
                />
              </View>
            )}
            <View>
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
            </View>
          </View>
        </View>

        {/* Contato e Perfil - Só mostra se houver conteúdo */}
        {(data.email || data.telefone || data.endereco || data.objetivo) && (
          <View
            style={{
              flexDirection: 'row',
              marginBottom: 15,
              backgroundColor: 'white',
              padding: 15,
              borderRadius: 8,
              shadowColor: finalHeaderColor,
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.05,
              shadowRadius: 3,
            }}
          >
            {(data.email || data.telefone || data.endereco) && (
              <View style={{ width: '40%', paddingRight: 15 }}>
                <Text
                  style={[baseStyles.subtitle, { color: finalHeaderColor }]}
                >
                  CONTATO
                </Text>
                {data.email && (
                  <Text style={baseStyles.text}>Email: {data.email}</Text>
                )}
                {data.telefone && (
                  <Text style={baseStyles.text}>Tel: {data.telefone}</Text>
                )}
                {data.endereco && (
                  <Text style={baseStyles.text}>Local: {data.endereco}</Text>
                )}
              </View>
            )}

            {data.objetivo && (
              <View
                style={{
                  width:
                    data.email || data.telefone || data.endereco
                      ? '60%'
                      : '100%',
                  paddingLeft:
                    data.email || data.telefone || data.endereco ? 15 : 0,
                  borderLeftWidth:
                    data.email || data.telefone || data.endereco ? 1 : 0,
                  borderLeftColor: '#e5e7eb',
                }}
              >
                <Text
                  style={[baseStyles.subtitle, { color: finalHeaderColor }]}
                >
                  PERFIL
                </Text>
                <Text style={baseStyles.text}>{data.objetivo}</Text>
              </View>
            )}
          </View>
        )}

        {/* Experiência - Só mostra se houver experiências */}
        {hasContent(data, 'experiencias') && (
          <View style={baseStyles.section}>
            <Text
              style={[
                baseStyles.subtitle,
                {
                  color: finalHeaderColor,
                  borderBottomWidth: 2,
                  borderBottomColor: finalHeaderColor,
                  paddingBottom: 5,
                },
              ]}
            >
              EXPERIÊNCIA PROFISSIONAL
            </Text>
            {data.experiencias?.map((exp, idx) => (
              <View
                key={idx}
                style={{
                  marginBottom: 12,
                  marginTop: 10,
                  backgroundColor: 'white',
                  padding: 12,
                  borderRadius: 8,
                  borderLeftWidth: 3,
                  borderLeftColor: finalHeaderColor,
                  shadowColor: finalHeaderColor,
                  shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: 0.03,
                  shadowRadius: 2,
                }}
              >
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                  }}
                >
                  <Text
                    style={[
                      baseStyles.text,
                      baseStyles.bold,
                      { color: finalHeaderColor },
                    ]}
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
                {exp.descricao && (
                  <Text style={[baseStyles.text, { marginTop: 5 }]}>
                    {exp.descricao}
                  </Text>
                )}
              </View>
            ))}
          </View>
        )}

        {/* Educação e Habilidades lado a lado - Só mostra se houver conteúdo */}
        {(hasContent(data, 'educacao') ||
          hasContent(data, 'habilidades') ||
          hasContent(data, 'idiomas')) && (
          <View style={{ flexDirection: 'row', marginBottom: 15 }}>
            {/* Educação */}
            {hasContent(data, 'educacao') && (
              <View
                style={{
                  width:
                    hasContent(data, 'habilidades') ||
                    hasContent(data, 'idiomas')
                      ? '48%'
                      : '100%',
                  paddingRight: 10,
                  backgroundColor: 'white',
                  padding: 12,
                  borderRadius: 8,
                  marginRight: 8,
                  shadowColor: finalHeaderColor,
                  shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: 0.03,
                  shadowRadius: 2,
                }}
              >
                <Text
                  style={[
                    baseStyles.subtitle,
                    {
                      color: finalHeaderColor,
                      borderBottomWidth: 2,
                      borderBottomColor: finalHeaderColor,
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
                    {edu.descricao && (
                      <Text style={[baseStyles.text, { marginTop: 3 }]}>
                        {edu.descricao}
                      </Text>
                    )}
                  </View>
                ))}
              </View>
            )}

            {/* Habilidades e Idiomas */}
            {(hasContent(data, 'habilidades') ||
              hasContent(data, 'idiomas')) && (
              <View
                style={{
                  width: hasContent(data, 'educacao') ? '52%' : '100%',
                  paddingLeft: hasContent(data, 'educacao') ? 10 : 0,
                  backgroundColor: 'white',
                  padding: 12,
                  borderRadius: 8,
                  shadowColor: finalHeaderColor,
                  shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: 0.03,
                  shadowRadius: 2,
                }}
              >
                {/* Habilidades */}
                {hasContent(data, 'habilidades') && (
                  <>
                    <Text
                      style={[
                        baseStyles.subtitle,
                        {
                          color: finalHeaderColor,
                          borderBottomWidth: 2,
                          borderBottomColor: finalHeaderColor,
                          paddingBottom: 5,
                          marginBottom: 12,
                        },
                      ]}
                    >
                      HABILIDADES
                    </Text>
                    <View
                      style={{
                        flexDirection: 'row',
                        flexWrap: 'wrap',
                        marginTop: 5,
                      }}
                    >
                      {data.habilidades?.map((hab, idx) => (
                        <View
                          key={idx}
                          style={{
                            backgroundColor: `${finalHeaderColor}20`,
                            paddingHorizontal: 10,
                            paddingVertical: 4,
                            borderRadius: 12,
                            marginRight: 6,
                            marginBottom: 6,
                            shadowColor: finalHeaderColor,
                            shadowOffset: { width: 0, height: 0.5 },
                            shadowOpacity: 0.1,
                            shadowRadius: 1,
                          }}
                        >
                          <Text
                            style={[
                              baseStyles.text,
                              { color: finalHeaderColor },
                            ]}
                          >
                            {hab}
                          </Text>
                        </View>
                      ))}
                    </View>
                  </>
                )}

                {/* Idiomas */}
                {hasContent(data, 'idiomas') && (
                  <>
                    <Text
                      style={[
                        baseStyles.subtitle,
                        {
                          color: finalHeaderColor,
                          borderBottomWidth: 2,
                          borderBottomColor: finalHeaderColor,
                          paddingBottom: 5,
                          marginTop: 15,
                          marginBottom: 12,
                        },
                      ]}
                    >
                      IDIOMAS
                    </Text>
                    {data.idiomas?.map((idioma, idx) => (
                      <View
                        key={idx}
                        style={{
                          marginBottom: 6,
                          marginTop: 5,
                          backgroundColor: `${finalHeaderColor}10`,
                          padding: 6,
                          borderRadius: 6,
                          shadowColor: finalHeaderColor,
                          shadowOffset: { width: 0, height: 0.5 },
                          shadowOpacity: 0.05,
                          shadowRadius: 1,
                        }}
                      >
                        <Text style={[baseStyles.text, baseStyles.bold]}>
                          {idioma.idioma}
                        </Text>
                        <Text style={[baseStyles.text, { color: '#6b7280' }]}>
                          {idioma.nivel}
                        </Text>
                      </View>
                    ))}
                  </>
                )}
              </View>
            )}
          </View>
        )}
      </Page>
    </Document>
  );
};

// Template Minimalista (implementação similar com verificações de conteúdo)
const MinimalistTemplate = ({
  data,
  templateId = 'gerente-projetos',
  headerColor = null,
  secondaryColor = null,
  accentColor = null,
}) => {
  const colors = getTemplateColor(templateId);
  const finalHeaderColor = headerColor || colors.primary;
  const finalSecondaryColor = secondaryColor || colors.secondary;
  const finalAccentColor = accentColor || colors.accent;

  return (
    <Document>
      <Page size="A4" style={[baseStyles.page, { padding: 40 }]}>
        {/* Foto no canto superior direito */}
        {data.foto && (
          <View
            style={{ position: 'absolute', top: 40, right: 40, zIndex: 10 }}
          >
            <Image
              src={data.foto}
              style={{
                width: 80,
                height: 100,
                borderRadius: 8,
                border: `1px solid ${finalHeaderColor}`,
                shadowColor: finalHeaderColor,
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.1,
                shadowRadius: 3,
              }}
            />
          </View>
        )}

        <View
          style={[
            baseStyles.section,
            {
              marginBottom: 25,
              backgroundColor: 'white',
              padding: 20,
              borderRadius: 8,
              shadowColor: finalHeaderColor,
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.05,
              shadowRadius: 3,
            },
          ]}
        >
          <Text style={[baseStyles.title, { fontSize: 24, letterSpacing: 1 }]}>
            {data.nome || 'Nome não informado'}
          </Text>
        </View>

        {(data.email || data.telefone || data.endereco) && (
          <>
            <View
              style={[
                baseStyles.divider,
                {
                  backgroundColor: finalHeaderColor,
                  height: 2,
                  shadowColor: finalHeaderColor,
                  shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: 0.2,
                  shadowRadius: 1,
                },
              ]}
            />

            <View
              style={[
                baseStyles.section,
                {
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  marginBottom: 25,
                  backgroundColor: `${finalHeaderColor}05`,
                  padding: 15,
                  borderRadius: 8,
                  shadowColor: finalHeaderColor,
                  shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: 0.03,
                  shadowRadius: 2,
                },
              ]}
            >
              {data.email && (
                <Text style={[baseStyles.text, { fontSize: 10 }]}>
                  {data.email}
                </Text>
              )}
              {data.telefone && (
                <Text style={[baseStyles.text, { fontSize: 10 }]}>
                  {data.telefone}
                </Text>
              )}
              {data.endereco && (
                <Text style={[baseStyles.text, { fontSize: 10 }]}>
                  {data.endereco}
                </Text>
              )}
            </View>
          </>
        )}

        {/* Experiência - Só mostra se houver experiências */}
        {hasContent(data, 'experiencias') && (
          <View
            style={[
              baseStyles.section,
              {
                marginBottom: 20,
                backgroundColor: 'white',
                padding: 15,
                borderRadius: 8,
                shadowColor: finalHeaderColor,
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.05,
                shadowRadius: 3,
              },
            ]}
          >
            <Text
              style={[
                baseStyles.text,
                {
                  fontSize: 12,
                  fontWeight: 700,
                  letterSpacing: 1,
                  marginBottom: 15,
                  color: finalHeaderColor,
                  textTransform: 'uppercase',
                },
              ]}
            >
              EXPERIÊNCIA
            </Text>
            {data.experiencias?.map((exp, idx) => (
              <View
                key={idx}
                style={{
                  marginBottom: 15,
                  borderLeftWidth: 2,
                  borderLeftColor: finalHeaderColor,
                  paddingLeft: 10,
                  backgroundColor: `${finalHeaderColor}03`,
                  padding: 8,
                  borderRadius: 4,
                }}
              >
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                  }}
                >
                  <Text
                    style={[baseStyles.text, baseStyles.bold, { fontSize: 11 }]}
                  >
                    {exp.cargo || 'Cargo não informado'}
                  </Text>
                  <Text
                    style={[baseStyles.text, { fontSize: 10, color: '#666' }]}
                  >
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
                {exp.descricao && (
                  <Text style={[baseStyles.text, { fontSize: 10 }]}>
                    {exp.descricao}
                  </Text>
                )}
              </View>
            ))}
          </View>
        )}

        {/* Educação e Habilidades - Só mostra se houver conteúdo */}
        {(hasContent(data, 'educacao') ||
          hasContent(data, 'habilidades') ||
          hasContent(data, 'idiomas')) && (
          <View style={{ flexDirection: 'row', marginBottom: 20 }}>
            {/* Educação */}
            {hasContent(data, 'educacao') && (
              <View
                style={{
                  width:
                    hasContent(data, 'habilidades') ||
                    hasContent(data, 'idiomas')
                      ? '50%'
                      : '100%',
                  paddingRight: 20,
                  backgroundColor: 'white',
                  padding: 15,
                  borderRadius: 8,
                  marginRight: 10,
                  shadowColor: finalHeaderColor,
                  shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: 0.05,
                  shadowRadius: 3,
                }}
              >
                <Text
                  style={[
                    baseStyles.text,
                    {
                      fontSize: 12,
                      fontWeight: 700,
                      letterSpacing: 1,
                      marginBottom: 15,
                      color: finalHeaderColor,
                      textTransform: 'uppercase',
                    },
                  ]}
                >
                  EDUCAÇÃO
                </Text>
                {data.educacao?.map((edu, idx) => (
                  <View
                    key={idx}
                    style={{
                      marginBottom: 12,
                      backgroundColor: `${finalHeaderColor}05`,
                      padding: 8,
                      borderRadius: 6,
                      borderLeftWidth: 2,
                      borderLeftColor: finalHeaderColor,
                    }}
                  >
                    <Text
                      style={[
                        baseStyles.text,
                        baseStyles.bold,
                        { fontSize: 11 },
                      ]}
                    >
                      {edu.curso || 'Curso não informado'}
                    </Text>
                    <Text
                      style={[baseStyles.text, { fontSize: 10, color: '#444' }]}
                    >
                      {edu.instituicao || 'Instituição não informada'}
                    </Text>
                    <Text
                      style={[baseStyles.text, { fontSize: 10, color: '#666' }]}
                    >
                      {edu.periodo || 'Período não informado'}
                    </Text>
                  </View>
                ))}
              </View>
            )}

            {/* Habilidades e Idiomas */}
            {(hasContent(data, 'habilidades') ||
              hasContent(data, 'idiomas')) && (
              <View
                style={{
                  width: hasContent(data, 'educacao') ? '50%' : '100%',
                  backgroundColor: 'white',
                  padding: 15,
                  borderRadius: 8,
                  shadowColor: finalHeaderColor,
                  shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: 0.05,
                  shadowRadius: 3,
                }}
              >
                {/* Habilidades */}
                {hasContent(data, 'habilidades') && (
                  <>
                    <Text
                      style={[
                        baseStyles.text,
                        {
                          fontSize: 12,
                          fontWeight: 700,
                          letterSpacing: 1,
                          marginBottom: 15,
                          color: finalHeaderColor,
                          textTransform: 'uppercase',
                        },
                      ]}
                    >
                      HABILIDADES
                    </Text>
                    {data.habilidades?.map((hab, idx) => (
                      <View
                        key={idx}
                        style={{
                          backgroundColor: `${finalHeaderColor}10`,
                          padding: 4,
                          borderRadius: 4,
                          marginBottom: 3,
                          borderLeftWidth: 2,
                          borderLeftColor: finalHeaderColor,
                        }}
                      >
                        <Text style={[baseStyles.text, { fontSize: 10 }]}>
                          • {hab}
                        </Text>
                      </View>
                    ))}
                  </>
                )}

                {/* Idiomas */}
                {hasContent(data, 'idiomas') && (
                  <>
                    <Text
                      style={[
                        baseStyles.text,
                        {
                          fontSize: 12,
                          fontWeight: 700,
                          letterSpacing: 1,
                          marginTop: 15,
                          marginBottom: 10,
                          color: finalHeaderColor,
                          textTransform: 'uppercase',
                        },
                      ]}
                    >
                      IDIOMAS
                    </Text>
                    {data.idiomas?.map((idioma, idx) => (
                      <View
                        key={idx}
                        style={{
                          backgroundColor: `${finalHeaderColor}08`,
                          padding: 4,
                          borderRadius: 4,
                          marginBottom: 3,
                          borderLeftWidth: 2,
                          borderLeftColor: finalHeaderColor,
                        }}
                      >
                        <Text style={[baseStyles.text, { fontSize: 10 }]}>
                          • {idioma.idioma}: {idioma.nivel}
                        </Text>
                      </View>
                    ))}
                  </>
                )}
              </View>
            )}
          </View>
        )}

        {/* Objetivo no rodapé - Só mostra se houver objetivo */}
        {data.objetivo && (
          <View
            style={[
              baseStyles.section,
              {
                marginTop: 'auto',
                backgroundColor: `${finalHeaderColor}05`,
                padding: 15,
                borderRadius: 8,
                shadowColor: finalHeaderColor,
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.05,
                shadowRadius: 3,
              },
            ]}
          >
            <View
              style={[
                baseStyles.divider,
                {
                  backgroundColor: finalHeaderColor,
                  height: 2,
                  opacity: 0.3,
                  shadowColor: finalHeaderColor,
                  shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: 0.1,
                  shadowRadius: 1,
                },
              ]}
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
              {data.objetivo}
            </Text>
          </View>
        )}
      </Page>
    </Document>
  );
};

// Template Criativo (implementação similar com verificações de conteúdo)
const CreativeTemplate = ({
  data,
  templateId = 'designer-ux',
  headerColor = null,
  secondaryColor = null,
  accentColor = null,
}) => {
  const colors = getTemplateColor(templateId);
  const finalHeaderColor = headerColor || colors.primary;
  const finalSecondaryColor = secondaryColor || colors.secondary;
  const finalAccentColor = accentColor || colors.accent;

  return (
    <Document>
      <Page size="A4" style={[baseStyles.page, { backgroundColor: '#ffffff' }]}>
        {/* Cabeçalho criativo com gradiente */}
        <View
          style={{
            backgroundColor: finalHeaderColor,
            padding: 25,
            margin: -30,
            marginBottom: 20,
            borderBottomLeftRadius: 15,
            borderBottomRightRadius: 15,
            shadowColor: finalHeaderColor,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 8,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            {data.foto && (
              <View style={{ marginRight: 25 }}>
                <Image
                  src={data.foto}
                  style={{
                    width: 90,
                    height: 110,
                    borderRadius: 12,
                    border: '3px solid white',
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 3 },
                    shadowOpacity: 0.2,
                    shadowRadius: 5,
                  }}
                />
              </View>
            )}
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontSize: 26,
                  fontWeight: 700,
                  color: 'white',
                  marginBottom: 8,
                  textTransform: 'uppercase',
                  letterSpacing: 1.5,
                }}
              >
                {data.nome || 'Nome não informado'}
              </Text>

              {/* Informações de contato no cabeçalho */}
              {(data.email || data.telefone || data.endereco) && (
                <View
                  style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 15 }}
                >
                  {data.email && (
                    <View
                      style={{ flexDirection: 'row', alignItems: 'center' }}
                    >
                      <Text
                        style={[
                          baseStyles.text,
                          { color: 'white', fontSize: 10 },
                        ]}
                      >
                        ✉️ {data.email}
                      </Text>
                    </View>
                  )}
                  {data.telefone && (
                    <View
                      style={{ flexDirection: 'row', alignItems: 'center' }}
                    >
                      <Text
                        style={[
                          baseStyles.text,
                          { color: 'white', fontSize: 10 },
                        ]}
                      >
                        📞 {data.telefone}
                      </Text>
                    </View>
                  )}
                  {data.endereco && (
                    <View
                      style={{ flexDirection: 'row', alignItems: 'center' }}
                    >
                      <Text
                        style={[
                          baseStyles.text,
                          { color: 'white', fontSize: 10 },
                        ]}
                      >
                        📍 {data.endereco}
                      </Text>
                    </View>
                  )}
                </View>
              )}
            </View>
          </View>
        </View>

        {/* Conteúdo principal */}
        <View style={{ flexDirection: 'row', marginBottom: 20 }}>
          {/* Coluna esquerda - Experiência e Educação */}
          <View style={{ width: '60%', paddingRight: 15 }}>
            {/* Experiência Profissional */}
            {hasContent(data, 'experiencias') && (
              <View style={[baseStyles.section, { marginBottom: 20 }]}>
                <Text
                  style={[
                    baseStyles.subtitle,
                    {
                      color: finalHeaderColor,
                      fontSize: 16,
                      borderBottomWidth: 3,
                      borderBottomColor: finalHeaderColor,
                      paddingBottom: 6,
                      marginBottom: 15,
                    },
                  ]}
                >
                  🚀 EXPERIÊNCIA PROFISSIONAL
                </Text>
                {data.experiencias.map((exp, idx) => (
                  <View
                    key={idx}
                    style={{
                      marginBottom: 15,
                      padding: 12,
                      backgroundColor: `${finalHeaderColor}08`,
                      borderRadius: 10,
                      borderLeftWidth: 4,
                      borderLeftColor: finalHeaderColor,
                    }}
                  >
                    <View
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        marginBottom: 5,
                      }}
                    >
                      <View style={{ flex: 1 }}>
                        <Text
                          style={[
                            baseStyles.text,
                            baseStyles.bold,
                            { fontSize: 12, color: finalHeaderColor },
                          ]}
                        >
                          {exp.cargo || 'Cargo não informado'}
                        </Text>
                        <Text
                          style={[
                            baseStyles.text,
                            { fontSize: 11, color: '#2d3748', marginTop: 2 },
                          ]}
                        >
                          {exp.empresa || 'Empresa não informada'}
                        </Text>
                      </View>
                      <Text
                        style={[
                          baseStyles.text,
                          {
                            fontSize: 10,
                            color: finalHeaderColor,
                            backgroundColor: `${finalHeaderColor}15`,
                            paddingHorizontal: 8,
                            paddingVertical: 3,
                            borderRadius: 12,
                          },
                        ]}
                      >
                        {exp.periodo || 'Período não informado'}
                      </Text>
                    </View>
                    {exp.descricao && (
                      <Text
                        style={[
                          baseStyles.text,
                          { fontSize: 10, color: '#4a5568', marginTop: 5 },
                        ]}
                      >
                        {exp.descricao}
                      </Text>
                    )}
                  </View>
                ))}
              </View>
            )}

            {/* Formação Acadêmica */}
            {hasContent(data, 'educacao') && (
              <View style={baseStyles.section}>
                <Text
                  style={[
                    baseStyles.subtitle,
                    {
                      color: finalHeaderColor,
                      fontSize: 16,
                      borderBottomWidth: 3,
                      borderBottomColor: finalHeaderColor,
                      paddingBottom: 6,
                      marginBottom: 15,
                    },
                  ]}
                >
                  🎓 FORMAÇÃO ACADÊMICA
                </Text>
                {data.educacao.map((edu, idx) => (
                  <View
                    key={idx}
                    style={{
                      marginBottom: 12,
                      padding: 10,
                      backgroundColor: `${finalHeaderColor}05`,
                      borderRadius: 8,
                      borderLeftWidth: 3,
                      borderLeftColor: finalHeaderColor,
                    }}
                  >
                    <Text
                      style={[
                        baseStyles.text,
                        baseStyles.bold,
                        { fontSize: 11, color: finalHeaderColor },
                      ]}
                    >
                      {edu.curso || 'Curso não informado'}
                    </Text>
                    <Text
                      style={[
                        baseStyles.text,
                        { fontSize: 10, color: '#2d3748' },
                      ]}
                    >
                      {edu.instituicao || 'Instituição não informada'}
                    </Text>
                    <Text
                      style={[
                        baseStyles.text,
                        {
                          fontSize: 9,
                          color: '#718096',
                          fontStyle: 'italic',
                        },
                      ]}
                    >
                      {edu.periodo || 'Período não informado'}
                    </Text>
                    {edu.descricao && (
                      <Text
                        style={[
                          baseStyles.text,
                          { fontSize: 9, color: '#4a5568', marginTop: 3 },
                        ]}
                      >
                        {edu.descricao}
                      </Text>
                    )}
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* Coluna direita - Habilidades, Idiomas e Objetivo */}
          <View style={{ width: '40%' }}>
            {/* Objetivo */}
            {data.objetivo && (
              <View
                style={[
                  baseStyles.section,
                  {
                    marginBottom: 20,
                    padding: 15,
                    backgroundColor: `${finalHeaderColor}08`,
                    borderRadius: 12,
                    border: `2px solid ${finalHeaderColor}20`,
                  },
                ]}
              >
                <Text
                  style={[
                    baseStyles.subtitle,
                    {
                      color: finalHeaderColor,
                      fontSize: 14,
                      marginBottom: 10,
                      textAlign: 'center',
                    },
                  ]}
                >
                  🎯 OBJETIVO
                </Text>
                <Text
                  style={[
                    baseStyles.text,
                    {
                      fontSize: 10,
                      textAlign: 'center',
                      lineHeight: 1.5,
                      color: '#2d3748',
                    },
                  ]}
                >
                  {data.objetivo}
                </Text>
              </View>
            )}

            {/* Habilidades */}
            {hasContent(data, 'habilidades') && (
              <View
                style={[
                  baseStyles.section,
                  {
                    marginBottom: 20,
                    padding: 15,
                    backgroundColor: 'white',
                    borderRadius: 12,
                    border: `2px solid ${finalHeaderColor}30`,
                    shadowColor: finalHeaderColor,
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.1,
                    shadowRadius: 4,
                  },
                ]}
              >
                <Text
                  style={[
                    baseStyles.subtitle,
                    {
                      color: finalHeaderColor,
                      fontSize: 14,
                      borderBottomWidth: 2,
                      borderBottomColor: finalHeaderColor,
                      paddingBottom: 5,
                      marginBottom: 12,
                    },
                  ]}
                >
                  ⚡ HABILIDADES
                </Text>
                <View
                  style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}
                >
                  {data.habilidades.map((hab, idx) => (
                    <View
                      key={idx}
                      style={{
                        backgroundColor: finalHeaderColor,
                        paddingHorizontal: 8,
                        paddingVertical: 4,
                        borderRadius: 15,
                        marginBottom: 6,
                      }}
                    >
                      <Text
                        style={[
                          baseStyles.text,
                          {
                            fontSize: 9,
                            color: 'white',
                            fontWeight: 600,
                          },
                        ]}
                      >
                        {hab}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Idiomas */}
            {hasContent(data, 'idiomas') && (
              <View
                style={[
                  baseStyles.section,
                  {
                    padding: 15,
                    backgroundColor: 'white',
                    borderRadius: 12,
                    border: `2px solid ${finalHeaderColor}30`,
                    shadowColor: finalHeaderColor,
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.1,
                    shadowRadius: 4,
                  },
                ]}
              >
                <Text
                  style={[
                    baseStyles.subtitle,
                    {
                      color: finalHeaderColor,
                      fontSize: 14,
                      borderBottomWidth: 2,
                      borderBottomColor: finalHeaderColor,
                      paddingBottom: 5,
                      marginBottom: 12,
                    },
                  ]}
                >
                  🌎 IDIOMAS
                </Text>
                {data.idiomas.map((idioma, idx) => (
                  <View
                    key={idx}
                    style={{
                      marginBottom: 8,
                      padding: 8,
                      backgroundColor: `${finalHeaderColor}10`,
                      borderRadius: 8,
                    }}
                  >
                    <Text
                      style={[
                        baseStyles.text,
                        baseStyles.bold,
                        { fontSize: 10, color: finalHeaderColor },
                      ]}
                    >
                      {idioma.idioma}
                    </Text>
                    <Text
                      style={[
                        baseStyles.text,
                        { fontSize: 9, color: '#4a5568' },
                      ]}
                    >
                      {idioma.nivel}
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        </View>

        {/* Rodapé */}
        <View
          style={{
            marginTop: 'auto',
            padding: 15,
            backgroundColor: `${finalHeaderColor}05`,
            borderRadius: 8,
            borderTop: `2px solid ${finalHeaderColor}20`,
          }}
        >
          <Text
            style={[
              baseStyles.text,
              {
                fontSize: 9,
                textAlign: 'center',
                color: '#718096',
                fontStyle: 'italic',
              },
            ]}
          >
            Curriculum Vitae gerado em {new Date().toLocaleDateString('pt-BR')}
          </Text>
        </View>
      </Page>
    </Document>
  );
};

// ------------------- Componente PDF Document ------------------- //
export const ResumePDFDocument = ({
  data,
  templateId = 'dev-frontend',
  headerColor = null,
  secondaryColor = null,
  accentColor = null,
}) => {
  const colors = getTemplateColor(templateId);
  const finalHeaderColor = headerColor || colors.primary;
  const finalSecondaryColor = secondaryColor || colors.secondary;
  const finalAccentColor = accentColor || colors.accent;

  // Templates que usam design CLÁSSICO
  const classicTemplates = [
    'dev-frontend',
    'analista-dados',
    'contador-financeiro',
    'engenheiro-civil',
    'psicologo-clinico',
    'enfermeira',
    'advogado-juridico',
    'professor-educador',
  ];

  // Templates que usam design MODERNO
  const modernTemplates = [
    'designer-ux',
    'marketing-digital',
    'recursos-humanos',
    'arquiteto-design',
  ];

  // Templates que usam design MINIMALISTA
  const minimalistTemplates = ['gerente-projetos', 'vendas-comercial'];

  // Templates que usam design CRIATIVO
  const creativeTemplates = [
    'designer-grafico',
    'comunicacao-social',
    'fotografo',
    'artista',
  ];

  // Sistema de decisão por categoria
  if (classicTemplates.includes(templateId)) {
    return (
      <ClassicTemplate
        data={data}
        templateId={templateId}
        headerColor={finalHeaderColor}
        secondaryColor={finalSecondaryColor}
        accentColor={finalAccentColor}
      />
    );
  }

  if (modernTemplates.includes(templateId)) {
    return (
      <ModernTemplate
        data={data}
        templateId={templateId}
        headerColor={finalHeaderColor}
        secondaryColor={finalSecondaryColor}
        accentColor={finalAccentColor}
      />
    );
  }

  if (minimalistTemplates.includes(templateId)) {
    return (
      <MinimalistTemplate
        data={data}
        templateId={templateId}
        headerColor={finalHeaderColor}
        secondaryColor={finalSecondaryColor}
        accentColor={finalAccentColor}
      />
    );
  }

  if (creativeTemplates.includes(templateId)) {
    return (
      <CreativeTemplate
        data={data}
        templateId={templateId}
        headerColor={finalHeaderColor}
        secondaryColor={finalSecondaryColor}
        accentColor={finalAccentColor}
      />
    );
  }

  // Fallback para template clássico
  return (
    <ClassicTemplate
      data={data}
      templateId={templateId}
      headerColor={finalHeaderColor}
      secondaryColor={finalSecondaryColor}
      accentColor={finalAccentColor}
    />
  );
};

// ------------------- Componente Principal da Página ------------------- //
const ResumePreviewPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    hasActiveSubscription,
    canDownloadResume,
    checkDownloadLimits,
    plans,
  } = usePayment();
  const [resumeData, setResumeData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [downloadPermission, setDownloadPermission] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }

    checkAdminStatus();
    const fetchResumeData = async () => {
      try {
        setLoading(true);

        const { data: resumeData, error } = await supabase
          .from('curriculos')
          .select('*')
          .eq('id', id)
          .eq('user_id', user.id)
          .single();

        if (error) {
          throw error;
        }

        if (!resumeData) {
          throw new Error('Currículo não encontrado');
        }

        // Obter as cores do template base
        const templateColors = getTemplateColor(
          resumeData.template || 'dev-frontend'
        );

        setResumeData({
          ...resumeData.dados,
          foto: resumeData.dados.foto || null,
          template: resumeData.template || 'dev-frontend',
          templateId: resumeData.template || 'dev-frontend',
          headerColor: resumeData.header_color || templateColors.primary,
          secondaryColor: templateColors.secondary,
          accentColor: templateColors.accent,
        });

        // Verificar permissões de download
        await checkDownloadPermissions();
      } catch (err) {
        console.error('Erro ao carregar currículo:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchResumeData();
  }, [id, user, navigate]);

  const checkAdminStatus = async () => {
    try {
      const { data } = await supabase
        .from('admin_users')
        .select('role')
        .eq('user_id', user.id)
        .maybeSingle();

      setIsAdmin(!!data);
    } catch (error) {
      console.error('Error checking admin status:', error);
      setIsAdmin(false);
    }
  };

  const checkDownloadPermissions = async () => {
    try {
      // Se é admin, pode baixar
      if (isAdmin) {
        setDownloadPermission({ canDownload: true, reason: 'admin' });
        return;
      }

      // Verificar se tem assinatura ativa
      if (hasActiveSubscription()) {
        const limits = await checkDownloadLimits();
        setDownloadPermission(limits);
        return;
      }

      // Verificar se já pagou por este currículo
      const canDownload = await canDownloadResume(id);
      if (canDownload) {
        setDownloadPermission({ canDownload: true, reason: 'paid' });
        return;
      }

      // Não pode baixar
      setDownloadPermission({
        canDownload: false,
        reason: 'no_permission',
        message:
          'Você precisa de uma assinatura ativa ou pagar pelo download deste currículo',
      });
    } catch (error) {
      console.error('Error checking download permissions:', error);
      setDownloadPermission({
        canDownload: false,
        reason: 'error',
        message: 'Erro ao verificar permissões',
      });
    }
  };

  const handleDownload = async () => {
    if (!downloadPermission?.canDownload) {
      setShowPaymentModal(true);
      return;
    }

    try {
      // Registrar o download se não for admin
      if (!isAdmin && downloadPermission.reason !== 'paid') {
        await supabase.from('single_downloads').insert({
          user_id: user.id,
          resume_id: id,
          payment_id: null,
        });
      }

      // Gerar e baixar PDF
      const doc = (
        <ResumePDFDocument
          data={resumeData}
          templateId={resumeData.templateId || 'dev-frontend'}
          headerColor={resumeData.headerColor}
          secondaryColor={resumeData.secondaryColor}
          accentColor={resumeData.accentColor}
        />
      );

      const blob = await pdf(doc).toBlob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `curriculo-${
        resumeData.nome?.replace(/\s+/g, '-').toLowerCase() || 'profissional'
      }.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading resume:', error);
      alert('Erro ao baixar currículo. Tente novamente.');
    }
  };

  const handleSubscribe = () => {
    // Buscar plano mensal nos planos disponíveis
    const monthlyPlan = plans?.find(
      (plan) =>
        plan.name?.toLowerCase().includes('mensal') ||
        plan.duration_months === 1
    );

    if (monthlyPlan) {
      setSelectedPlan(monthlyPlan);
    } else {
      // Criar plano temporário se não encontrar
      setSelectedPlan({
        id: 'temp-monthly',
        name: 'Premium Mensal',
        price: 29.9,
        duration_months: 1,
        features: [
          'Downloads ilimitados',
          'Todos os templates',
          'Suporte prioritário',
        ],
      });
    }

    setShowPaymentModal(true);
  };

  const handlePayForDownload = () => {
    // Criar plano temporário para download avulso
    setSelectedPlan({
      id: 'temp-single',
      name: 'Download Avulso',
      price: 0.5,
      duration_months: 0,
      features: ['1 download do currículo'],
    });

    setShowPaymentModal(true);
  };

  const onPaymentSuccess = () => {
    setShowPaymentModal(false);
    checkDownloadPermissions(); // Recarregar permissões
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando currículo...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-xl mb-4">❌</div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">
            Erro ao carregar currículo
          </h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Voltar ao Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (!resumeData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-gray-400 text-xl mb-4">📄</div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">
            Currículo não encontrado
          </h2>
          <p className="text-gray-600 mb-4">
            O currículo solicitado não foi encontrado.
          </p>
          <button
            onClick={() => navigate('/dashboard')}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Voltar ao Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header com ações */}
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate('/dashboard')}
              className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Voltar ao Dashboard</span>
            </button>
          </div>

          <div className="flex items-center space-x-3">
            {/* Botão de Download com Proteção */}
            {downloadPermission?.canDownload ? (
              <button
                onClick={handleDownload}
                className="flex items-center space-x-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-lg"
              >
                <Download className="w-4 h-4" />
                <span>Baixar PDF</span>
              </button>
            ) : (
              <div className="flex items-center space-x-2">
                <button
                  onClick={handlePayForDownload}
                  className="flex items-center space-x-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
                >
                  <CreditCard className="w-4 h-4" />
                  <span>Pagar R$ 0,50</span>
                </button>
                <span className="text-gray-400">ou</span>
                <button
                  onClick={handleSubscribe}
                  className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                >
                  <Crown className="w-4 h-4" />
                  <span>Assinar</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Status de Acesso */}
        {downloadPermission && (
          <div
            className={`mb-6 p-4 rounded-lg border ${
              downloadPermission.canDownload
                ? 'bg-green-50 border-green-200 text-green-800'
                : 'bg-orange-50 border-orange-200 text-orange-800'
            }`}
          >
            <div className="flex items-center space-x-2">
              {downloadPermission.canDownload ? (
                <CheckCircle className="w-5 h-5 text-green-600" />
              ) : (
                <Lock className="w-5 h-5 text-orange-600" />
              )}
              <div>
                <p className="font-medium">
                  {downloadPermission.canDownload
                    ? 'Você pode baixar este currículo'
                    : 'Download bloqueado'}
                </p>
                {downloadPermission.message && (
                  <p className="text-sm opacity-90">
                    {downloadPermission.message}
                  </p>
                )}
                {downloadPermission.downloads_remaining &&
                  downloadPermission.downloads_remaining !== 'unlimited' && (
                    <p className="text-sm opacity-90">
                      Downloads restantes este mês:{' '}
                      {downloadPermission.downloads_remaining}
                    </p>
                  )}
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-lg shadow-lg">
          {/* Header do Preview */}
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-800 mb-2">
                  {resumeData.nome || 'Currículo Profissional'}
                </h1>
                <div className="flex items-center space-x-4 text-sm text-gray-600">
                  <span className="flex items-center">
                    <Eye className="w-4 h-4 mr-1" />
                    Visualização do PDF
                  </span>
                  <span>•</span>
                  <span>Template: {resumeData.templateId || 'Padrão'}</span>
                  <span>•</span>
                  <span>
                    Cor:
                    <span
                      className="inline-block w-4 h-4 rounded-full ml-2 border border-gray-300"
                      style={{ backgroundColor: resumeData.headerColor }}
                    ></span>
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* PDF Viewer */}
          <div className="w-full h-screen p-6">
            <PDFViewer width="100%" height="100%" showToolbar={false}>
              <ResumePDFDocument
                data={resumeData}
                templateId={resumeData.templateId || 'dev-frontend'}
                headerColor={resumeData.headerColor}
                secondaryColor={resumeData.secondaryColor}
                accentColor={resumeData.accentColor}
              />
            </PDFViewer>
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      {showPaymentModal && (
        <PaymentModal
          isOpen={showPaymentModal}
          onClose={() => setShowPaymentModal(false)}
          selectedPlan={selectedPlan}
          resumeId={id}
          onSuccess={onPaymentSuccess}
        />
      )}
    </div>
  );
};

export default ResumePreviewPage;
