export const PDFStyles = {
  classic: {
    primaryColor: '#2563eb',
    secondaryColor: '#374151',
    accentColor: '#0ea5e9',
  },
  modern: {
    primaryColor: '#7c3aed',
    secondaryColor: '#4f46e5',
    accentColor: '#8b5cf6',
  },
  creative: {
    primaryColor: '#db2777',
    secondaryColor: '#ec4899',
    accentColor: '#f472b6',
  },
};

export const getTemplateStyles = (templateId) => {
  const templates = {
    1: PDFStyles.classic,
    2: PDFStyles.modern,
    3: PDFStyles.creative,
  };
  return templates[templateId] || PDFStyles.classic;
};
