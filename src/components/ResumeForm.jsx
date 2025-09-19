import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { resumeTemplates } from '../data/resumeTemplates';
import { getHexColorFromTemplate } from '../utils/templateColors';
import PhotoUpload from './PhotoUpload';
import {
  User,
  Briefcase,
  GraduationCap,
  Star,
  Globe,
  ArrowLeft,
  ArrowRight,
  Save,
  Eye,
  ChevronLeft,
} from 'lucide-react';

const ResumeForm = () => {
  const { templateId, id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    telefone: '',
    endereco: '',
    objetivo: '',
    foto: null,
    experiencias: [{ cargo: '', empresa: '', periodo: '', descricao: '' }],
    educacao: [{ curso: '', instituicao: '', periodo: '', descricao: '' }],
    habilidades: [''],
    idiomas: [{ idioma: '', nivel: '' }],
  });

  const template =
    resumeTemplates.find((t) => t.id === templateId) || resumeTemplates[0];

  useEffect(() => {
    // Se não tem usuário, redirecionar para login
    if (!user) {
      navigate('/auth');
      return;
    }

    // Carregar dados do template se disponível
    const savedFormData = localStorage.getItem('resumeFormData');
    if (savedFormData && !id) {
      try {
        const parsedData = JSON.parse(savedFormData);
        setFormData(parsedData);
        localStorage.removeItem('resumeFormData');
      } catch (error) {
        console.error('Erro ao carregar dados do template:', error);
      }
    }

    // Carregar dados do currículo existente se editando
    if (id && user) {
      loadResumeData();
    }
  }, [id, user]);

  const loadResumeData = async () => {
    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('curriculos')
        .select('*')
        .eq('id', id)
        .eq('user_id', user.id)
        .single();

      if (error) throw error;

      if (data) {
        setFormData({
          ...data.dados,
          foto: data.dados.foto || null,
        });
      }
    } catch (error) {
      console.error('Erro ao carregar currículo:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleArrayChange = (field, index, subField, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: prev[field].map((item, i) =>
        i === index ? { ...item, [subField]: value } : item
      ),
    }));
  };

  const addArrayItem = (field, defaultItem) => {
    setFormData((prev) => ({
      ...prev,
      [field]: [...prev[field], defaultItem],
    }));
  };

  const removeArrayItem = (field, index) => {
    setFormData((prev) => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index),
    }));
  };

  const handleHabilidadeChange = (index, value) => {
    setFormData((prev) => ({
      ...prev,
      habilidades: prev.habilidades.map((hab, i) =>
        i === index ? value : hab
      ),
    }));
  };

  const saveResume = async () => {
    if (!user) return;

    try {
      setIsSaving(true);

      const resumeData = {
        user_id: user.id,
        titulo: `${template?.title} - ${formData.nome || 'Sem título'}`,
        dados: formData,
        template: templateId,
        header_color: getHexColorFromTemplate(templateId) || '#3b82f6',
      };

      let result;
      if (id) {
        // Atualizar currículo existente
        result = await supabase
          .from('curriculos')
          .update(resumeData)
          .eq('id', id)
          .eq('user_id', user.id)
          .select()
          .single();
      } else {
        // Criar novo currículo
        result = await supabase
          .from('curriculos')
          .insert(resumeData)
          .select()
          .single();
      }

      if (result.error) throw result.error;

      // Salvar no localStorage para preview
      localStorage.setItem(
        'currentResumeData',
        JSON.stringify({
          ...formData,
          template: templateId,
          headerColor: getHexColorFromTemplate(templateId) || '#3b82f6',
        })
      );

      return result.data.id;
    } catch (error) {
      console.error('Erro ao salvar currículo:', error);
      throw error;
    } finally {
      setIsSaving(false);
    }
  };

  const handlePreview = async () => {
    try {
      const resumeId = await saveResume();
      navigate(`/preview/${resumeId || id}`);
    } catch (error) {
      alert('Erro ao salvar currículo. Tente novamente.');
    }
  };

  const nextStep = () => {
    if (currentStep < 5) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const steps = [
    { number: 1, title: 'Dados Pessoais', icon: User },
    { number: 2, title: 'Experiência', icon: Briefcase },
    { number: 3, title: 'Educação', icon: GraduationCap },
    { number: 4, title: 'Habilidades', icon: Star },
    { number: 5, title: 'Idiomas', icon: Globe },
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/templates')}
            className="flex items-center text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mb-4"
          >
            <ChevronLeft className="w-5 h-5 mr-1" />
            Voltar aos Templates
          </button>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  {id ? 'Editar Currículo' : 'Criar Currículo'}
                </h1>
                <p className="text-gray-600 dark:text-gray-400">
                  Template: {template?.title}
                </p>
              </div>
              <div className="flex items-center space-x-4">
                <button
                  onClick={handlePreview}
                  disabled={isSaving}
                  className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  <Eye className="w-4 h-4 mr-2" />
                  {isSaving ? 'Salvando...' : 'Visualizar'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isActive = currentStep === step.number;
              const isCompleted = currentStep > step.number;

              return (
                <div key={step.number} className="flex items-center">
                  <div
                    className={`flex items-center justify-center w-10 h-10 rounded-full ${
                      isActive
                        ? 'bg-blue-600 text-white'
                        : isCompleted
                        ? 'bg-green-600 text-white'
                        : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="ml-3 hidden sm:block">
                    <p
                      className={`text-sm font-medium ${
                        isActive
                          ? 'text-blue-600'
                          : isCompleted
                          ? 'text-green-600'
                          : 'text-gray-500 dark:text-gray-400'
                      }`}
                    >
                      {step.title}
                    </p>
                  </div>
                  {index < steps.length - 1 && (
                    <div
                      className={`hidden sm:block w-16 h-0.5 ml-4 ${
                        isCompleted
                          ? 'bg-green-600'
                          : 'bg-gray-200 dark:bg-gray-700'
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Form Content */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm">
          <div className="p-6">
            {/* Step 1: Dados Pessoais */}
            {currentStep === 1 && (
              <div className="space-y-6">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
                  Dados Pessoais
                </h2>

                <PhotoUpload
                  currentPhoto={formData.foto}
                  onPhotoChange={(photo) => handleInputChange('foto', photo)}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Nome Completo *
                    </label>
                    <input
                      type="text"
                      value={formData.nome}
                      onChange={(e) =>
                        handleInputChange('nome', e.target.value)
                      }
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                      placeholder="Seu nome completo"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Email *
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) =>
                        handleInputChange('email', e.target.value)
                      }
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                      placeholder="seu@email.com"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Telefone
                    </label>
                    <input
                      type="tel"
                      value={formData.telefone}
                      onChange={(e) =>
                        handleInputChange('telefone', e.target.value)
                      }
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                      placeholder="(11) 99999-9999"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Localização
                    </label>
                    <input
                      type="text"
                      value={formData.endereco}
                      onChange={(e) =>
                        handleInputChange('endereco', e.target.value)
                      }
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                      placeholder="Cidade, Estado"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Objetivo Profissional
                  </label>
                  <textarea
                    value={formData.objetivo}
                    onChange={(e) =>
                      handleInputChange('objetivo', e.target.value)
                    }
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                    placeholder="Descreva seu objetivo profissional..."
                  />
                </div>
              </div>
            )}

            {/* Step 2: Experiência */}
            {currentStep === 2 && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-gray-90 dark:text-white">
                    Experiência Profissional
                  </h2>
                  <button
                    onClick={() =>
                      addArrayItem('experiencias', {
                        cargo: '',
                        empresa: '',
                        periodo: '',
                        descricao: '',
                      })
                    }
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Adicionar Experiência
                  </button>
                </div>

                {formData.experiencias.map((exp, index) => (
                  <div
                    key={index}
                    className="border border-gray-200 dark:border-gray-600 rounded-lg p-4"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-medium text-gray-900 dark:text-white">
                        Experiência {index + 1}
                      </h3>
                      {formData.experiencias.length > 1 && (
                        <button
                          onClick={() => removeArrayItem('experiencias', index)}
                          className="text-red-600 hover:text-red-800"
                        >
                          Remover
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Cargo
                        </label>
                        <input
                          type="text"
                          value={exp.cargo}
                          onChange={(e) =>
                            handleArrayChange(
                              'experiencias',
                              index,
                              'cargo',
                              e.target.value
                            )
                          }
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                          placeholder="Ex: Desenvolvedor Frontend"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Empresa
                        </label>
                        <input
                          type="text"
                          value={exp.empresa}
                          onChange={(e) =>
                            handleArrayChange(
                              'experiencias',
                              index,
                              'empresa',
                              e.target.value
                            )
                          }
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                          placeholder="Nome da empresa"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Período
                        </label>
                        <input
                          type="text"
                          value={exp.periodo}
                          onChange={(e) =>
                            handleArrayChange(
                              'experiencias',
                              index,
                              'periodo',
                              e.target.value
                            )
                          }
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                          placeholder="Ex: Jan 2020 - Atual"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Descrição
                        </label>
                        <textarea
                          value={exp.descricao}
                          onChange={(e) =>
                            handleArrayChange(
                              'experiencias',
                              index,
                              'descricao',
                              e.target.value
                            )
                          }
                          rows={3}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                          placeholder="Descreva suas principais atividades e conquistas..."
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Step 3: Educação */}
            {currentStep === 3 && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                    Formação Acadêmica
                  </h2>
                  <button
                    onClick={() =>
                      addArrayItem('educacao', {
                        curso: '',
                        instituicao: '',
                        periodo: '',
                        descricao: '',
                      })
                    }
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Adicionar Formação
                  </button>
                </div>

                {formData.educacao.map((edu, index) => (
                  <div
                    key={index}
                    className="border border-gray-200 dark:border-gray-600 rounded-lg p-4"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-medium text-gray-900 dark:text-white">
                        Formação {index + 1}
                      </h3>
                      {formData.educacao.length > 1 && (
                        <button
                          onClick={() => removeArrayItem('educacao', index)}
                          className="text-red-600 hover:text-red-800"
                        >
                          Remover
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Curso
                        </label>
                        <input
                          type="text"
                          value={edu.curso}
                          onChange={(e) =>
                            handleArrayChange(
                              'educacao',
                              index,
                              'curso',
                              e.target.value
                            )
                          }
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                          placeholder="Ex: Bacharelado em Ciência da Computação"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Instituição
                        </label>
                        <input
                          type="text"
                          value={edu.instituicao}
                          onChange={(e) =>
                            handleArrayChange(
                              'educacao',
                              index,
                              'instituicao',
                              e.target.value
                            )
                          }
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                          placeholder="Nome da instituição"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Período
                        </label>
                        <input
                          type="text"
                          value={edu.periodo}
                          onChange={(e) =>
                            handleArrayChange(
                              'educacao',
                              index,
                              'periodo',
                              e.target.value
                            )
                          }
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                          placeholder="Ex: 2018 - 2022"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Descrição (opcional)
                        </label>
                        <textarea
                          value={edu.descricao}
                          onChange={(e) =>
                            handleArrayChange(
                              'educacao',
                              index,
                              'descricao',
                              e.target.value
                            )
                          }
                          rows={2}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                          placeholder="Projetos relevantes, notas, etc..."
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Step 4: Habilidades */}
            {currentStep === 4 && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                    Habilidades
                  </h2>
                  <button
                    onClick={() => addArrayItem('habilidades', '')}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Adicionar Habilidade
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {formData.habilidades.map((habilidade, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <input
                        type="text"
                        value={habilidade}
                        onChange={(e) =>
                          handleHabilidadeChange(index, e.target.value)
                        }
                        className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                        placeholder="Ex: JavaScript, React, Node.js"
                      />
                      {formData.habilidades.length > 1 && (
                        <button
                          onClick={() => removeArrayItem('habilidades', index)}
                          className="text-red-600 hover:text-red-800 px-2"
                        >
                          ×
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Step 5: Idiomas */}
            {currentStep === 5 && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                    Idiomas
                  </h2>
                  <button
                    onClick={() =>
                      addArrayItem('idiomas', { idioma: '', nivel: '' })
                    }
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Adicionar Idioma
                  </button>
                </div>

                {formData.idiomas.map((idioma, index) => (
                  <div key={index} className="flex items-center space-x-4">
                    <div className="flex-1">
                      <input
                        type="text"
                        value={idioma.idioma}
                        onChange={(e) =>
                          handleArrayChange(
                            'idiomas',
                            index,
                            'idioma',
                            e.target.value
                          )
                        }
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                        placeholder="Ex: Inglês"
                      />
                    </div>
                    <div className="flex-1">
                      <select
                        value={idioma.nivel}
                        onChange={(e) =>
                          handleArrayChange(
                            'idiomas',
                            index,
                            'nivel',
                            e.target.value
                          )
                        }
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                      >
                        <option value="">Selecione o nível</option>
                        <option value="Básico">Básico</option>
                        <option value="Intermediário">Intermediário</option>
                        <option value="Avançado">Avançado</option>
                        <option value="Fluente">Fluente</option>
                        <option value="Nativo">Nativo</option>
                      </select>
                    </div>
                    {formData.idiomas.length > 1 && (
                      <button
                        onClick={() => removeArrayItem('idiomas', index)}
                        className="text-red-600 hover:text-red-800 px-2"
                      >
                        ×
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Navigation */}
          <div className="border-t border-gray-200 dark:border-gray-600 px-6 py-4">
            <div className="flex items-center justify-between">
              <button
                onClick={prevStep}
                disabled={currentStep === 1}
                className="flex items-center px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Anterior
              </button>

              <div className="flex items-center space-x-2">
                {steps.map((step) => (
                  <div
                    key={step.number}
                    className={`w-2 h-2 rounded-full ${
                      currentStep === step.number
                        ? 'bg-blue-600'
                        : currentStep > step.number
                        ? 'bg-green-600'
                        : 'bg-gray-300 dark:bg-gray-600'
                    }`}
                  />
                ))}
              </div>

              {currentStep < 5 ? (
                <button
                  onClick={nextStep}
                  className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Próximo
                  <ArrowRight className="w-4 h-4 ml-2" />
                </button>
              ) : (
                <button
                  onClick={handlePreview}
                  disabled={isSaving}
                  className="flex items-center px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                >
                  <Eye className="w-4 h-4 mr-2" />
                  {isSaving ? 'Salvando...' : 'Finalizar e Visualizar'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResumeForm;
