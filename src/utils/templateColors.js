// Sistema de cores específicas para cada template
export const TEMPLATE_COLORS = {
  'dev-frontend': {
    primary: '#3b82f6', // blue-500
    secondary: '#60a5fa', // blue-400
    accent: '#1d4ed8', // blue-700
    gradient: 'from-blue-500 to-blue-600',
    name: 'Azul Tecnologia',
  },
  'marketing-digital': {
    primary: '#a855f7', // purple-500
    secondary: '#c084fc', // purple-400
    accent: '#7c3aed', // purple-600
    gradient: 'from-purple-500 to-pink-500',
    name: 'Roxo Marketing',
  },
  'designer-ux': {
    primary: '#10b981', // emerald-500
    secondary: '#34d399', // emerald-400
    accent: '#059669', // emerald-600
    gradient: 'from-green-500 to-emerald-500',
    name: 'Verde Design',
  },
  'gerente-projetos': {
    primary: '#6366f1', // indigo-500
    secondary: '#818cf8', // indigo-400
    accent: '#4f46e5', // indigo-600
    gradient: 'from-indigo-500 to-purple-500',
    name: 'Índigo Gestão',
  },
  'analista-dados': {
    primary: '#f97316', // orange-500
    secondary: '#fb923c', // orange-400
    accent: '#ea580c', // orange-600
    gradient: 'from-orange-500 to-red-500',
    name: 'Laranja Analytics',
  },
  'vendas-comercial': {
    primary: '#06b6d4', // cyan-500
    secondary: '#22d3ee', // cyan-400
    accent: '#0891b2', // cyan-600
    gradient: 'from-cyan-500 to-teal-500',
    name: 'Ciano Vendas',
  },
  'recursos-humanos': {
    primary: '#ec4899', // pink-500
    secondary: '#f472b6', // pink-400
    accent: '#db2777', // pink-600
    gradient: 'from-pink-500 to-rose-500',
    name: 'Rosa RH',
  },
  'contador-financeiro': {
    primary: '#2563eb', // blue-600
    secondary: '#3b82f6', // blue-500
    accent: '#1d4ed8', // blue-700
    gradient: 'from-blue-600 to-indigo-600',
    name: 'Azul Financeiro',
  },
  enfermeira: {
    primary: '#14b8a6', // teal-500
    secondary: '#2dd4bf', // teal-400
    accent: '#0d9488', // teal-600
    gradient: 'from-teal-500 to-cyan-500',
    name: 'Teal Saúde',
  },
  'advogado-juridico': {
    primary: '#4b5563', // gray-600
    secondary: '#6b7280', // gray-500
    accent: '#374151', // gray-700
    gradient: 'from-gray-600 to-gray-800',
    name: 'Cinza Jurídico',
  },
  'arquiteto-design': {
    primary: '#f59e0b', // amber-500
    secondary: '#fbbf24', // amber-400
    accent: '#d97706', // amber-600
    gradient: 'from-amber-500 to-orange-500',
    name: 'Âmbar Arquitetura',
  },
  'professor-educador': {
    primary: '#059669', // emerald-600
    secondary: '#10b981', // emerald-500
    accent: '#047857', // emerald-700
    gradient: 'from-emerald-600 to-teal-600',
    name: 'Esmeralda Educação',
  },
  'engenheiro-civil': {
    primary: '#475569', // slate-600
    secondary: '#64748b', // slate-500
    accent: '#334155', // slate-700
    gradient: 'from-slate-600 to-slate-800',
    name: 'Ardósia Engenharia',
  },
  'psicologo-clinico': {
    primary: '#8b5cf6', // violet-500
    secondary: '#a78bfa', // violet-400
    accent: '#7c3aed', // violet-600
    gradient: 'from-violet-500 to-purple-600',
    name: 'Violeta Psicologia',
  },
};

// Função para obter a cor do template
export const getTemplateColor = (templateId) => {
  return TEMPLATE_COLORS[templateId] || TEMPLATE_COLORS['dev-frontend'];
};

// Função para converter gradiente Tailwind em cor hex
export const getHexColorFromTemplate = (templateId) => {
  const colors = getTemplateColor(templateId);
  return colors.primary;
};

// Função para extrair cores do gradient Tailwind (se necessário)
export const extractColorsFromGradient = (gradient) => {
  if (!gradient) return { from: '#3b82f6', to: '#2563eb' };

  // Mapeamento de cores Tailwind para hexadecimal
  const tailwindToHex = {
    // Blues
    'blue-500': '#3b82f6',
    'blue-600': '#2563eb',
    'blue-400': '#60a5fa',
    // Purples
    'purple-500': '#a855f7',
    'purple-600': '#7c3aed',
    // Pinks
    'pink-500': '#ec4899',
    // Greens
    'green-500': '#22c55e',
    // Emeralds
    'emerald-500': '#10b981',
    'emerald-600': '#059669',
    // Indigos
    'indigo-500': '#6366f1',
    'indigo-600': '#4f46e5',
    // Oranges
    'orange-500': '#f97316',
    // Reds
    'red-500': '#ef4444',
    // Teals
    'teal-500': '#14b8a6',
    'teal-600': '#0d9488',
    // Cyans
    'cyan-500': '#06b6d4',
    // Grays
    'gray-600': '#4b5563',
    'gray-700': '#374151',
    'gray-800': '#1f2937',
    'gray-900': '#111827',
    // Amber
    'amber-500': '#f59e0b',
    // Slate
    'slate-600': '#475569',
    'slate-800': '#1e293b',
    // Violet
    'violet-500': '#8b5cf6',
    'violet-600': '#7c3aed',
    // Rose
    'rose-500': '#f43f5e',
  };

  try {
    const colors = gradient.replace('from-', '').replace('to-', '').split(' ');
    return {
      from: tailwindToHex[colors[0]] || '#3b82f6',
      to: tailwindToHex[colors[1]] || '#2563eb',
    };
  } catch (error) {
    return { from: '#3b82f6', to: '#2563eb' };
  }
};
