import React, { useState, useRef } from 'react';
import { Camera, Upload, X, RotateCw, Crop, Check } from 'lucide-react';

export default function PhotoUpload({ onPhotoChange, currentPhoto, isDark }) {
  const [isUploading, setIsUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(currentPhoto || null);
  const fileInputRef = useRef(null);

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      processImage(file);
    }
  };

  const processImage = (file) => {
    if (!file.type.startsWith('image/')) {
      alert('Por favor, selecione apenas arquivos de imagem.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('A imagem deve ter no máximo 5MB.');
      return;
    }

    setIsUploading(true);

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        // Definir tamanho padrão para foto profissional (3x4)
        const targetWidth = 300;
        const targetHeight = 400;

        canvas.width = targetWidth;
        canvas.height = targetHeight;

        // Calcular dimensões para crop centralizado
        const sourceAspect = img.width / img.height;
        const targetAspect = targetWidth / targetHeight;

        let sourceWidth, sourceHeight, sourceX, sourceY;

        if (sourceAspect > targetAspect) {
          // Imagem mais larga - crop horizontal
          sourceHeight = img.height;
          sourceWidth = img.height * targetAspect;
          sourceX = (img.width - sourceWidth) / 2;
          sourceY = 0;
        } else {
          // Imagem mais alta - crop vertical
          sourceWidth = img.width;
          sourceHeight = img.width / targetAspect;
          sourceX = 0;
          sourceY = (img.height - sourceHeight) / 2;
        }

        // Desenhar imagem redimensionada e cortada
        ctx.drawImage(
          img,
          sourceX, sourceY, sourceWidth, sourceHeight,
          0, 0, targetWidth, targetHeight
        );

        // Converter para base64
        const processedImageUrl = canvas.toDataURL('image/jpeg', 0.9);
        setPreviewUrl(processedImageUrl);
        onPhotoChange(processedImageUrl);
        setIsUploading(false);
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  };

  const removePhoto = () => {
    setPreviewUrl(null);
    onPhotoChange(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-4">
      <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
        Foto Profissional (Opcional)
      </label>
      
      <div className="flex flex-col items-center space-y-4">
        {/* Preview da Foto */}
        <div className={`relative w-32 h-40 border-2 border-dashed rounded-lg overflow-hidden ${
          isDark ? 'border-gray-600 bg-gray-700' : 'border-gray-300 bg-gray-50'
        }`}>
          {previewUrl ? (
            <>
              <img
                src={previewUrl}
                alt="Foto do perfil"
                className="w-full h-full object-cover"
              />
              <button
                onClick={removePhoto}
                className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                title="Remover foto"
              >
                <X className="w-3 h-3" />
              </button>
            </>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
              <Camera className="w-8 h-8 mb-2" />
              <span className="text-xs text-center px-2">Foto 3x4</span>
            </div>
          )}
        </div>

        {/* Botões de Ação */}
        <div className="flex space-x-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-200 ${
              isUploading
                ? 'bg-gray-400 cursor-not-allowed'
                : isDark
                ? 'bg-blue-600 hover:bg-blue-700 text-white'
                : 'bg-blue-600 hover:bg-blue-700 text-white'
            }`}
          >
            {isUploading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Processando...</span>
              </>
            ) : (
              <>
                <Upload className="w-4 h-4" />
                <span>{previewUrl ? 'Alterar' : 'Adicionar'}</span>
              </>
            )}
          </button>

          {previewUrl && (
            <button
              type="button"
              onClick={removePhoto}
              className={`px-4 py-2 rounded-lg transition-colors ${
                isDark
                  ? 'bg-gray-600 hover:bg-gray-500 text-gray-300'
                  : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
              }`}
            >
              Remover
            </button>
          )}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          className="hidden"
        />

        <p className={`text-xs text-center ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
          Recomendado: Foto profissional em formato 3x4<br />
          Máximo 5MB • JPG, PNG ou WEBP
        </p>
      </div>
    </div>
  );
}