import html2pdf from 'html2pdf.js';

// Função utilitária para extrair cor sólida dos gradientes Tailwind
const extractSolidColor = (tailwindGradient) => {
  const colorMap = {
    'blue-500': '#3b82f6',
    'blue-600': '#2563eb',
    'purple-500': '#8b5cf6',
    'pink-500': '#ec4899',
    'green-500': '#10b981',
    'emerald-500': '#10b981',
    'indigo-500': '#6366f1',
    'orange-500': '#f97316',
    'red-500': '#ef4444',
    'teal-500': '#14b8a6',
    'cyan-500': '#06b6d4',
    'rose-500': '#f43f5e',
    'gray-500': '#6b7280',
    'gray-600': '#4b5563',
  };

  if (!tailwindGradient || typeof tailwindGradient !== 'string') {
    return '#3b82f6';
  }

  // Extrair a primeira cor do gradiente (from-color-500)
  const match = tailwindGradient.match(/from-(\w+-\d+)/);
  if (match && match[1]) {
    return colorMap[match[1]] || '#3b82f6';
  }

  return '#3b82f6'; // Cor padrão azul
};

// Função para obter cor da categoria
const getCategoryColor = (category) => {
  const categoryColors = {
    tech: 'from-blue-500 to-blue-600',
    marketing: 'from-purple-500 to-pink-500',
    creative: 'from-green-500 to-emerald-500',
    management: 'from-indigo-500 to-purple-500',
    data: 'from-orange-500 to-red-500',
    sales: 'from-green-500 to-teal-500',
    hr: 'from-pink-500 to-rose-500',
    finance: 'from-blue-600 to-indigo-600',
    healthcare: 'from-teal-500 to-cyan-500',
  };
  return categoryColors[category] || 'from-gray-500 to-gray-600';
};

// Função para obter cor do template específico
const getTemplateHeaderColor = (templateId, templates) => {
  const template = templates.find((t) => t.id === templateId);

  if (template?.color) {
    return extractSolidColor(template.color);
  }

  // Fallback para cor da categoria
  if (template?.category) {
    const categoryColor = getCategoryColor(template.category);
    return extractSolidColor(categoryColor);
  }

  return '#3b82f6'; // Cor padrão
};

export class ProfessionalPDFGenerator {
  constructor() {
    this.defaultOptions = {
      margin: [10, 10, 10, 10],
      filename: 'curriculo-profissional.pdf',
      image: { type: 'jpeg', quality: 1.0 },
      html2canvas: {
        scale: 3,
        useCORS: true,
        letterRendering: true,
        allowTaint: false,
        backgroundColor: '#ffffff',
        logging: false,
        width: 794, // A4 width in pixels at 96 DPI
        height: 1123, // A4 height in pixels at 96 DPI
      },
      jsPDF: {
        unit: 'mm',
        format: 'a4',
        orientation: 'portrait',
        compress: false,
        precision: 16,
      },
      pagebreak: {
        mode: ['avoid-all', 'css', 'legacy'],
        before: '.page-break-before',
        after: '.page-break-after',
        avoid: '.page-break-avoid',
      },
    };
  }

  async generatePDF(
    resumeData,
    templateId = null,
    templates = [],
    options = {}
  ) {
    try {
      // Obter a cor correta do template
      let headerColor = '#3b82f6'; // Cor padrão

      if (templateId && templates.length > 0) {
        headerColor = getTemplateHeaderColor(templateId, templates);
      } else if (typeof templateId === 'string' && templateId.startsWith('#')) {
        // Se templateId for uma cor hexadecimal
        headerColor = this.validateHexColor(templateId);
      }

      console.log('Template ID:', templateId);
      console.log('Header Color:', headerColor);

      // Criar elemento temporário para PDF
      const pdfElement = this.createPDFElement(resumeData, headerColor);
      document.body.appendChild(pdfElement);

      // Aguardar renderização
      await new Promise((resolve) => setTimeout(resolve, 500));

      // Configurações finais
      const finalOptions = {
        ...this.defaultOptions,
        ...options,
        filename:
          options.filename ||
          `curriculo-${
            resumeData.nome?.replace(/\s+/g, '-').toLowerCase() ||
            'profissional'
          }.pdf`,
      };

      // Gerar PDF
      const pdf = await html2pdf().set(finalOptions).from(pdfElement).save();

      // Limpar elemento temporário
      document.body.removeChild(pdfElement);

      return pdf;
    } catch (error) {
      console.error('Erro ao gerar PDF:', error);
      throw new Error('Falha na geração do PDF. Tente novamente.');
    }
  }

  // Função para validar formato hexadecimal da cor
  validateHexColor(color) {
    if (!color || typeof color !== 'string') {
      return '#3b82f6';
    }

    // Verificar se já está em formato hex
    if (color.startsWith('#')) {
      const hexPattern = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
      return hexPattern.test(color) ? color : '#3b82f6';
    }

    // Se for gradiente Tailwind, extrair cor sólida
    if (color.includes('from-')) {
      return extractSolidColor(color);
    }

    return '#3b82f6';
  }

  createPDFElement(resumeData, headerColor) {
    const element = document.createElement('div');
    element.className = 'pdf-resume-container';
    element.style.cssText = `
      position: fixed;
      top: -10000px;
      left: -10000px;
      width: 794px;
      min-height: 1123px;
      background: white;
      font-family: 'Inter', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      font-size: 14px;
      line-height: 1.6;
      color: #1f2937;
      padding: 40px;
      box-sizing: border-box;
    `;

    element.innerHTML = this.generateResumeHTML(resumeData, headerColor);
    return element;
  }

  generateResumeHTML(data, headerColor) {
    return `
      <div class="resume-content">
        ${this.generateHeader(data, headerColor)}
        ${this.generateContact(data, headerColor)}
        ${data.objetivo ? this.generateObjective(data) : ''}
        ${data.experiencias ? this.generateExperience(data) : ''}
        ${data.educacao ? this.generateEducation(data) : ''}
        <div style="display: flex; gap: 30px; margin-top: 25px;">
          <div style="flex: 1;">
            ${data.habilidades ? this.generateSkills(data, headerColor) : ''}
          </div>
          <div style="flex: 1;">
            ${data.idiomas ? this.generateLanguages(data, headerColor) : ''}
          </div>
        </div>
      </div>
    `;
  }

  generateHeader(data, headerColor) {
    const darkerColor = this.darkenColor(headerColor, 20);
    return `
      <div style="
        background: linear-gradient(135deg, ${headerColor}, ${darkerColor});
        color: white;
        padding: 30px;
        border-radius: 12px;
        text-align: center;
        margin-bottom: 30px;
        box-shadow: 0 4px 20px rgba(0,0,0,0.1);
      ">
        <div style="display: flex; align-items: center; justify-content: center; gap: 30px;">
          ${
            data.foto
              ? `
            <div style="
              width: 120px;
              height: 150px;
              border-radius: 8px;
              overflow: hidden;
              border: 4px solid rgba(255,255,255,0.3);
              box-shadow: 0 4px 15px rgba(0,0,0,0.2);
            ">
              <img src="${data.foto}" alt="Foto profissional" style="
                width: 100%;
                height: 100%;
                object-fit: cover;
              "/>
            </div>
          `
              : ''
          }
          <div style="flex: 1; text-align: ${data.foto ? 'left' : 'center'};">
            <h1 style="
              font-size: 32px;
              font-weight: 700;
              margin: 0 0 8px 0;
              text-shadow: 0 2px 4px rgba(0,0,0,0.1);
            ">${data.nome || 'Nome do Candidato'}</h1>
            ${
              data.cargo
                ? `
              <p style="
                font-size: 18px;
                font-weight: 500;
                margin: 0;
                opacity: 0.95;
              ">${data.cargo}</p>
            `
                : ''
            }
          </div>
        </div>
      </div>
    `;
  }

  generateContact(data, headerColor) {
    const contacts = [];
    if (data.email) contacts.push({ icon: '✉', text: data.email });
    if (data.telefone) contacts.push({ icon: '📞', text: data.telefone });
    if (data.endereco) contacts.push({ icon: '📍', text: data.endereco });
    if (data.linkedin) contacts.push({ icon: '💼', text: data.linkedin });

    if (contacts.length === 0) return '';

    return `
      <div style="
        background: linear-gradient(135deg, ${headerColor}15, ${headerColor}08);
        border: 2px solid ${headerColor}30;
        border-radius: 12px;
        padding: 20px;
        margin-bottom: 25px;
      ">
        <div style="
          display: grid;
          grid-template-columns: repeat(${Math.min(contacts.length, 2)}, 1fr);
          gap: 15px;
        ">
          ${contacts
            .map(
              (contact) => `
            <div style="
              display: flex;
              align-items: center;
              gap: 10px;
              font-size: 14px;
              color: #374151;
            ">
              <span style="
                font-size: 16px;
                width: 24px;
                text-align: center;
              ">${contact.icon}</span>
              <span style="font-weight: 500;">${contact.text}</span>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    `;
  }

  generateObjective(data) {
    return `
      <div class="page-break-avoid" style="margin-bottom: 25px;">
        <h2 style="
          font-size: 20px;
          font-weight: 700;
          color: #1f2937;
          margin: 0 0 12px 0;
          padding-bottom: 8px;
          border-bottom: 3px solid #e5e7eb;
        ">OBJETIVO PROFISSIONAL</h2>
        <p style="
          font-size: 14px;
          line-height: 1.7;
          color: #374151;
          text-align: justify;
          margin: 0;
        ">${data.objetivo}</p>
      </div>
    `;
  }

  generateExperience(data) {
    if (!data.experiencias || !data.experiencias.some((exp) => exp.empresa))
      return '';

    return `
      <div class="page-break-avoid" style="margin-bottom: 25px;">
        <h2 style="
          font-size: 20px;
          font-weight: 700;
          color: #1f2937;
          margin: 0 0 15px 0;
          padding-bottom: 8px;
          border-bottom: 3px solid #e5e7eb;
        ">EXPERIÊNCIA PROFISSIONAL</h2>
        ${data.experiencias
          .map((exp, index) =>
            exp.empresa
              ? `
            <div class="page-break-avoid" style="
              margin-bottom: 20px;
              padding: 15px;
              border-left: 4px solid #3b82f6;
              background: #f8fafc;
              border-radius: 0 8px 8px 0;
            ">
              <div style="
                display: flex;
                justify-content: space-between;
                align-items: flex-start;
                margin-bottom: 8px;
              ">
                <h3 style="
                  font-size: 16px;
                  font-weight: 600;
                  color: #1f2937;
                  margin: 0;
                ">${exp.cargo || 'Cargo não informado'}</h3>
                ${
                  exp.periodo
                    ? `
                  <span style="
                    font-size: 12px;
                    color: #6b7280;
                    background: #e5e7eb;
                    padding: 4px 8px;
                    border-radius: 4px;
                    white-space: nowrap;
                  ">${exp.periodo}</span>
                `
                    : ''
                }
              </div>
              <p style="
                font-size: 14px;
                font-weight: 600;
                color: #3b82f6;
                margin: 0 0 8px 0;
              ">${exp.empresa}</p>
              ${
                exp.descricao
                  ? `
                <div style="
                  font-size: 13px;
                  line-height: 1.6;
                  color: #374151;
                  white-space: pre-line;
                ">${exp.descricao}</div>
              `
                  : ''
              }
            </div>
          `
              : ''
          )
          .join('')}
      </div>
    `;
  }

  generateEducation(data) {
    if (!data.educacao || !data.educacao.some((edu) => edu.instituicao))
      return '';

    return `
      <div class="page-break-avoid" style="margin-bottom: 25px;">
        <h2 style="
          font-size: 20px;
          font-weight: 700;
          color: #1f2937;
          margin: 0 0 15px 0;
          padding-bottom: 8px;
          border-bottom: 3px solid #e5e7eb;
        ">FORMAÇÃO ACADÊMICA</h2>
        ${data.educacao
          .map((edu, index) =>
            edu.instituicao
              ? `
            <div class="page-break-avoid" style="
              margin-bottom: 15px;
              padding: 12px;
              border-left: 4px solid #059669;
              background: #f0fdf4;
              border-radius: 0 8px 8px 0;
            ">
              <div style="
                display: flex;
                justify-content: space-between;
                align-items: flex-start;
                margin-bottom: 6px;
              ">
                <h3 style="
                  font-size: 15px;
                  font-weight: 600;
                  color: #1f2937;
                  margin: 0;
                ">${edu.curso || 'Curso não informado'}</h3>
                ${
                  edu.periodo
                    ? `
                  <span style="
                    font-size: 12px;
                    color: #6b7280;
                    background: #e5e7eb;
                    padding: 3px 6px;
                    border-radius: 4px;
                    white-space: nowrap;
                  ">${edu.periodo}</span>
                `
                    : ''
                }
              </div>
              <p style="
                font-size: 14px;
                font-weight: 600;
                color: #059669;
                margin: 0 0 6px 0;
              ">${edu.instituicao}</p>
              ${
                edu.descricao
                  ? `
                <p style="
                  font-size: 13px;
                  line-height: 1.5;
                  color: #374151;
                  margin: 0;
                ">${edu.descricao}</p>
              `
                  : ''
              }
            </div>
          `
              : ''
          )
          .join('')}
      </div>
    `;
  }

  generateSkills(data, headerColor) {
    if (!data.habilidades || !data.habilidades.some((skill) => skill.trim()))
      return '';

    return `
      <div class="page-break-avoid">
        <h2 style="
          font-size: 18px;
          font-weight: 700;
          color: #1f2937;
          margin: 0 0 12px 0;
          padding-bottom: 6px;
          border-bottom: 2px solid ${headerColor};
        ">HABILIDADES</h2>
        <div style="
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        ">
          ${data.habilidades
            .map((skill) =>
              skill.trim()
                ? `
              <span style="
                background: linear-gradient(135deg, ${headerColor}20, ${headerColor}10);
                color: ${headerColor};
                border: 1px solid ${headerColor}40;
                padding: 6px 12px;
                border-radius: 20px;
                font-size: 12px;
                font-weight: 500;
                white-space: nowrap;
              ">${skill}</span>
            `
                : ''
            )
            .join('')}
        </div>
      </div>
    `;
  }

  generateLanguages(data, headerColor) {
    if (!data.idiomas || !data.idiomas.some((idioma) => idioma.idioma))
      return '';

    return `
      <div class="page-break-avoid">
        <h2 style="
          font-size: 18px;
          font-weight: 700;
          color: #1f2937;
          margin: 0 0 12px 0;
          padding-bottom: 6px;
          border-bottom: 2px solid ${headerColor};
        ">IDIOMAS</h2>
        <div style="display: flex; flex-direction: column; gap: 8px;">
          ${data.idiomas
            .map((idioma) =>
              idioma.idioma
                ? `
              <div style="
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 8px 12px;
                background: ${headerColor}10;
                border-radius: 8px;
                border-left: 3px solid ${headerColor};
              ">
                <span style="
                  font-weight: 600;
                  color: #1f2937;
                  font-size: 13px;
                ">${idioma.idioma}</span>
                <span style="
                  font-size: 12px;
                  color: ${headerColor};
                  font-weight: 500;
                ">${idioma.nivel || 'Não informado'}</span>
              </div>
            `
                : ''
            )
            .join('')}
        </div>
      </div>
    `;
  }

  darkenColor(color, percent) {
    if (!color || !color.startsWith('#')) {
      return color;
    }

    const num = parseInt(color.replace('#', ''), 16);
    const amt = Math.round(2.55 * percent);
    const R = Math.max(0, Math.min(255, (num >> 16) - amt));
    const G = Math.max(0, Math.min(255, ((num >> 8) & 0x00ff) - amt));
    const B = Math.max(0, Math.min(255, (num & 0x0000ff) - amt));

    return (
      '#' + (0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1)
    );
  }
}

// Exportar funções utilitárias também
export { extractSolidColor, getCategoryColor, getTemplateHeaderColor };

// Instância singleton
export const professionalPDFGenerator = new ProfessionalPDFGenerator();
