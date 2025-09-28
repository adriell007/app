import React, { useState, useRef } from 'react';
import axios from 'axios';
import { Upload, X, Link, Image, Loader } from 'lucide-react';

const API_URL = `${process.env.REACT_APP_BACKEND_URL}/api`;

const ImageUpload = ({ 
  value, 
  onChange, 
  placeholder = "URL da imagem ou clique para upload", 
  accept = "image/*",
  className = "",
  disabled = false 
}) => {
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [inputType, setInputType] = useState('url'); // 'url' or 'upload'
  const fileInputRef = useRef(null);

  const handleFileUpload = async (file) => {
    if (!file || disabled) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Por favor, selecione apenas arquivos de imagem');
      return;
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('Arquivo muito grande. Tamanho máximo: 5MB');
      return;
    }

    setUploading(true);
    
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await axios.post(`${API_URL}/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      // Convert relative URL to full URL
      const fullUrl = `${process.env.REACT_APP_BACKEND_URL}${response.data.file_url}`;
      onChange(fullUrl);
    } catch (error) {
      console.error('Error uploading file:', error);
      alert(error.response?.data?.detail || 'Erro ao fazer upload da imagem');
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileUpload(files[0]);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      handleFileUpload(file);
    }
  };

  const clearImage = () => {
    onChange('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className={`space-y-3 ${className}`}>
      {/* Input Type Toggle */}
      <div className="flex space-x-2">
        <button
          type="button"
          onClick={() => setInputType('url')}
          className={`px-3 py-1 rounded text-sm transition-colors ${
            inputType === 'url'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-600 text-gray-300 hover:bg-gray-500'
          }`}
          disabled={disabled}
          data-testid="url-input-toggle"
        >
          <Link className="w-4 h-4 inline mr-1" />
          URL
        </button>
        <button
          type="button"
          onClick={() => setInputType('upload')}
          className={`px-3 py-1 rounded text-sm transition-colors ${
            inputType === 'upload'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-600 text-gray-300 hover:bg-gray-500'
          }`}
          disabled={disabled}
          data-testid="upload-input-toggle"
        >
          <Upload className="w-4 h-4 inline mr-1" />
          Upload
        </button>
      </div>

      {/* URL Input */}
      {inputType === 'url' && (
        <div className="relative">
          <input
            type="url"
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder="https://exemplo.com/imagem.jpg"
            className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 pr-10"
            disabled={disabled}
            data-testid="image-url-input"
          />
          <Link className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
        </div>
      )}

      {/* File Upload */}
      {inputType === 'upload' && (
        <div>
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            className={`relative border-2 border-dashed rounded-lg p-6 text-center transition-colors cursor-pointer ${
              dragOver
                ? 'border-blue-500 bg-blue-500/10'
                : 'border-gray-600 hover:border-gray-500'
            } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
            onClick={() => !disabled && !uploading && fileInputRef.current?.click()}
            data-testid="image-upload-area"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept={accept}
              onChange={handleFileSelect}
              className="hidden"
              disabled={disabled || uploading}
              data-testid="image-file-input"
            />
            
            {uploading ? (
              <div className="flex flex-col items-center text-blue-400">
                <Loader className="w-8 h-8 animate-spin mb-2" />
                <p>Fazendo upload...</p>
              </div>
            ) : (
              <div className="flex flex-col items-center text-gray-400">
                <Upload className="w-8 h-8 mb-2" />
                <p className="text-sm">
                  Clique para selecionar ou arraste uma imagem aqui
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  JPG, PNG, WebP ou GIF (máx. 5MB)
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Image Preview */}
      {value && !uploading && (
        <div className="relative">
          <div className="relative overflow-hidden rounded-lg border border-gray-600 bg-gray-800">
            <img
              src={value}
              alt="Preview"
              className="w-full h-32 object-cover"
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.nextSibling.style.display = 'flex';
              }}
            />
            <div className="hidden w-full h-32 bg-gray-700 items-center justify-center">
              <div className="text-center text-gray-400">
                <Image className="w-8 h-8 mx-auto mb-2" />
                <p className="text-sm">Erro ao carregar imagem</p>
              </div>
            </div>
            
            {!disabled && (
              <button
                type="button"
                onClick={clearImage}
                className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                data-testid="clear-image-btn"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          
          <p className="text-xs text-gray-500 mt-1 truncate">{value}</p>
        </div>
      )}
    </div>
  );
};

export default ImageUpload;