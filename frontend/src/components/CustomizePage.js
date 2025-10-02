import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import ImageUpload from './ImageUpload';
import { 
  ArrowLeft, 
  Save, 
  Plus, 
  Trash2, 
  Upload, 
  Eye,
  User,
  Clock,
  DollarSign,
  Palette,
  Image as ImageIcon
} from 'lucide-react';

const API_URL = `${process.env.REACT_APP_BACKEND_URL}/api`;

const CustomizePage = () => {
  const [businessProfile, setBusinessProfile] = useState({
    business_name: '',
    description: '',
    logo_url: '',
    banner_url: '',
    instagram: '',
    whatsapp: '',
    address: '',
    color_scheme: {
      primary: '#3b82f6',
      secondary: '#1d4ed8', 
      accent: '#f59e0b'
    }
  });
  
  const [professionals, setProfessionals] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showProfessionalForm, setShowProfessionalForm] = useState(false);
  const [showServiceForm, setShowServiceForm] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [editingProfessional, setEditingProfessional] = useState(null);
  
  const [newProfessional, setNewProfessional] = useState({
    name: '',
    photo_url: '',
    bio: '',
    working_days: [1, 2, 3, 4, 5], // Monday to Friday
    working_hours_start: '09:00',
    working_hours_end: '18:00',
    service_ids: []
  });
  
  const [newService, setNewService] = useState({
    name: '',
    description: '',
    price: 0,
    duration_minutes: 60,
    image_url: ''
  });

  const weekDays = [
    { value: 0, label: 'Domingo' },
    { value: 1, label: 'Segunda' },
    { value: 2, label: 'Terça' },
    { value: 3, label: 'Quarta' },
    { value: 4, label: 'Quinta' },
    { value: 5, label: 'Sexta' },
    { value: 6, label: 'Sábado' }
  ];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [profileRes, profRes, servRes] = await Promise.all([
        axios.get(`${API_URL}/business-profile`),
        axios.get(`${API_URL}/professionals`),
        axios.get(`${API_URL}/services`)
      ]);
      
      setBusinessProfile(profileRes.data);
      setProfessionals(profRes.data);
      setServices(servRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveBusinessProfile = async () => {
    setSaving(true);
    try {
      await axios.put(`${API_URL}/business-profile`, businessProfile);
      alert('Perfil salvo com sucesso!');
    } catch (error) {
      console.error('Error saving profile:', error);
      alert('Erro ao salvar perfil');
    } finally {
      setSaving(false);
    }
  };

  const createService = async () => {
    try {
      if (editingService) {
        // Update existing service
        const response = await axios.put(`${API_URL}/services/${editingService.id}`, newService);
        setServices(services.map(s => s.id === editingService.id ? response.data : s));
        setEditingService(null);
      } else {
        // Create new service
        const response = await axios.post(`${API_URL}/services`, newService);
        setServices([...services, response.data]);
      }
      setNewService({ name: '', description: '', price: 0, duration_minutes: 60, image_url: '' });
      setShowServiceForm(false);
    } catch (error) {
      console.error('Error saving service:', error);
      alert('Erro ao salvar serviço');
    }
  };

  const editService = (service) => {
    setNewService({
      name: service.name,
      description: service.description || '',
      price: service.price,
      duration_minutes: service.duration_minutes,
      image_url: service.image_url || ''
    });
    setEditingService(service);
    setShowServiceForm(true);
  };

  const deleteService = async (serviceId) => {
    if (window.confirm('Tem certeza que deseja excluir este serviço?')) {
      try {
        await axios.delete(`${API_URL}/services/${serviceId}`);
        setServices(services.filter(s => s.id !== serviceId));
      } catch (error) {
        console.error('Error deleting service:', error);
        alert('Erro ao excluir serviço');
      }
    }
  };

  const createProfessional = async () => {
    try {
      if (editingProfessional) {
        // Update existing professional
        const response = await axios.put(`${API_URL}/professionals/${editingProfessional.id}`, newProfessional);
        setProfessionals(professionals.map(p => p.id === editingProfessional.id ? response.data : p));
        setEditingProfessional(null);
      } else {
        // Create new professional
        const response = await axios.post(`${API_URL}/professionals`, newProfessional);
        setProfessionals([...professionals, response.data]);
      }
      setNewProfessional({
        name: '',
        photo_url: '',
        bio: '',
        working_days: [1, 2, 3, 4, 5],
        working_hours_start: '09:00',
        working_hours_end: '18:00',
        service_ids: []
      });
      setShowProfessionalForm(false);
    } catch (error) {
      console.error('Error saving professional:', error);
      alert('Erro ao salvar profissional');
    }
  };

  const editProfessional = (professional) => {
    setNewProfessional({
      name: professional.name,
      photo_url: professional.photo_url || '',
      bio: professional.bio || '',
      working_days: professional.working_days,
      working_hours_start: professional.working_hours_start,
      working_hours_end: professional.working_hours_end,
      service_ids: professional.service_ids || []
    });
    setEditingProfessional(professional);
    setShowProfessionalForm(true);
  };

  const deleteProfessional = async (profId) => {
    if (window.confirm('Tem certeza que deseja excluir este profissional?')) {
      try {
        await axios.delete(`${API_URL}/professionals/${profId}`);
        setProfessionals(professionals.filter(p => p.id !== profId));
      } catch (error) {
        console.error('Error deleting professional:', error);
        alert('Erro ao excluir profissional');
      }
    }
  };

  const handleWorkingDayChange = (day) => {
    const updatedDays = newProfessional.working_days.includes(day)
      ? newProfessional.working_days.filter(d => d !== day)
      : [...newProfessional.working_days, day];
    
    setNewProfessional({ ...newProfessional, working_days: updatedDays });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <Link 
                to="/dashboard" 
                className="text-gray-400 hover:text-white transition-colors"
                data-testid="back-to-dashboard"
              >
                <ArrowLeft className="w-6 h-6" />
              </Link>
              <h1 className="text-xl font-bold">Personalizar Site</h1>
            </div>
            
            <div className="flex items-center space-x-4">
              {businessProfile.slug && (
                <Link
                  to={`/business/${businessProfile.slug}`}
                  className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
                  data-testid="preview-site-btn"
                >
                  <Eye className="w-4 h-4" />
                  <span>Preview</span>
                </Link>
              )}
              
              <button
                onClick={saveBusinessProfile}
                disabled={saving}
                className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
                data-testid="save-profile-btn"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Salvando...' : 'Salvar'}</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Business Information */}
          <div className="space-y-6">
            <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
              <h2 className="text-xl font-bold mb-6 flex items-center space-x-2">
                <Palette className="w-5 h-5" />
                <span>Informações do Negócio</span>
              </h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Nome do Negócio
                  </label>
                  <input
                    type="text"
                    value={businessProfile.business_name}
                    onChange={(e) => setBusinessProfile({...businessProfile, business_name: e.target.value})}
                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                    data-testid="business-name-input"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Descrição
                  </label>
                  <textarea
                    value={businessProfile.description || ''}
                    onChange={(e) => setBusinessProfile({...businessProfile, description: e.target.value})}
                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                    rows="3"
                    data-testid="business-description-input"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Instagram (@)
                    </label>
                    <input
                      type="text"
                      value={businessProfile.instagram || ''}
                      onChange={(e) => setBusinessProfile({...businessProfile, instagram: e.target.value})}
                      className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                      placeholder="seu_instagram"
                      data-testid="instagram-input"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      WhatsApp
                    </label>
                    <input
                      type="text"
                      value={businessProfile.whatsapp || ''}
                      onChange={(e) => setBusinessProfile({...businessProfile, whatsapp: e.target.value})}
                      className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                      placeholder="(11) 99999-9999"
                      data-testid="whatsapp-input"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Endereço
                  </label>
                  <input
                    type="text"
                    value={businessProfile.address || ''}
                    onChange={(e) => setBusinessProfile({...businessProfile, address: e.target.value})}
                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                    data-testid="address-input"
                  />
                </div>

                {/* Custom URL */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    URL Personalizada do Site
                  </label>
                  <div className="flex">
                    <span className="inline-flex items-center px-3 rounded-l-lg border border-r-0 border-gray-600 bg-gray-600 text-gray-400 text-sm">
                      {window.location.origin}/business/
                    </span>
                    <input
                      type="text"
                      value={businessProfile.custom_slug || businessProfile.slug || ''}
                      onChange={(e) => setBusinessProfile({...businessProfile, custom_slug: e.target.value})}
                      className="flex-1 px-4 py-2 bg-gray-700 border border-gray-600 rounded-r-lg text-white focus:outline-none focus:border-blue-500"
                      placeholder="meu-salao"
                      data-testid="custom-slug-input"
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Apenas letras, números e hífens. Mínimo 3 caracteres.
                  </p>
                </div>

                {/* Logo Upload */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Logo do Negócio
                  </label>
                  <ImageUpload
                    value={businessProfile.logo_url || ''}
                    onChange={(url) => setBusinessProfile({...businessProfile, logo_url: url})}
                    placeholder="Logo da empresa"
                    data-testid="logo-upload"
                  />
                </div>

                {/* Banner Upload */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Banner Personalizado
                  </label>
                  <ImageUpload
                    value={businessProfile.banner_url || ''}
                    onChange={(url) => setBusinessProfile({...businessProfile, banner_url: url})}
                    placeholder="Imagem de capa/banner"
                    data-testid="banner-upload"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Recomendado: 1200x400px - será exibido no topo da sua página
                  </p>
                </div>

                {/* Color Scheme */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-3">
                    Esquema de Cores
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs text-gray-400 mb-1">Primária</label>
                      <div className="flex items-center space-x-2">
                        <input
                          type="color"
                          value={businessProfile.color_scheme?.primary || '#3b82f6'}
                          onChange={(e) => setBusinessProfile({
                            ...businessProfile, 
                            color_scheme: {...businessProfile.color_scheme, primary: e.target.value}
                          })}
                          className="w-10 h-8 rounded border border-gray-600"
                          data-testid="primary-color-input"
                        />
                        <span className="text-xs text-gray-400">{businessProfile.color_scheme?.primary}</span>
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-xs text-gray-400 mb-1">Secundária</label>
                      <div className="flex items-center space-x-2">
                        <input
                          type="color"
                          value={businessProfile.color_scheme?.secondary || '#1d4ed8'}
                          onChange={(e) => setBusinessProfile({
                            ...businessProfile, 
                            color_scheme: {...businessProfile.color_scheme, secondary: e.target.value}
                          })}
                          className="w-10 h-8 rounded border border-gray-600"
                          data-testid="secondary-color-input"
                        />
                        <span className="text-xs text-gray-400">{businessProfile.color_scheme?.secondary}</span>
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-xs text-gray-400 mb-1">Accent</label>
                      <div className="flex items-center space-x-2">
                        <input
                          type="color"
                          value={businessProfile.color_scheme?.accent || '#f59e0b'}
                          onChange={(e) => setBusinessProfile({
                            ...businessProfile, 
                            color_scheme: {...businessProfile.color_scheme, accent: e.target.value}
                          })}
                          className="w-10 h-8 rounded border border-gray-600"
                          data-testid="accent-color-input"
                        />
                        <span className="text-xs text-gray-400">{businessProfile.color_scheme?.accent}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Services and Professionals */}
          <div className="space-y-6">
            
            {/* Services Section */}
            <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold flex items-center space-x-2">
                  <DollarSign className="w-5 h-5" />
                  <span>Serviços</span>
                </h2>
                <button
                  onClick={() => {
                    setEditingService(null);
                    setNewService({ name: '', description: '', price: 0, duration_minutes: 60, image_url: '' });
                    setShowServiceForm(!showServiceForm);
                  }}
                  className="bg-blue-600 hover:bg-blue-700 px-3 py-2 rounded-lg flex items-center space-x-2 transition-colors"
                  data-testid="add-service-btn"
                >
                  <Plus className="w-4 h-4" />
                  <span>Adicionar</span>
                </button>
              </div>

              {showServiceForm && (
                <div className="mb-6 p-4 bg-gray-700 rounded-lg border border-gray-600">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <input
                      type="text"
                      placeholder="Nome do serviço"
                      value={newService.name}
                      onChange={(e) => setNewService({...newService, name: e.target.value})}
                      className="px-3 py-2 bg-gray-600 border border-gray-500 rounded text-white"
                      data-testid="service-name-input"
                    />
                    <input
                      type="number"
                      placeholder="Preço (R$)"
                      value={newService.price}
                      onChange={(e) => setNewService({...newService, price: parseFloat(e.target.value)})}
                      className="px-3 py-2 bg-gray-600 border border-gray-500 rounded text-white"
                      data-testid="service-price-input"
                    />
                  </div>
                  
                  <input
                    type="number"
                    placeholder="Duração (minutos)"
                    value={newService.duration_minutes}
                    onChange={(e) => setNewService({...newService, duration_minutes: parseInt(e.target.value)})}
                    className="w-full px-3 py-2 bg-gray-600 border border-gray-500 rounded text-white mb-4"
                    data-testid="service-duration-input"
                  />
                  
                  <textarea
                    placeholder="Descrição do serviço"
                    value={newService.description}
                    onChange={(e) => setNewService({...newService, description: e.target.value})}
                    className="w-full px-3 py-2 bg-gray-600 border border-gray-500 rounded text-white mb-4"
                    rows="2"
                    data-testid="service-description-input"
                  />
                  
                  {/* Service Image Upload */}
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Imagem do Serviço (opcional)
                    </label>
                    <ImageUpload
                      value={newService.image_url}
                      onChange={(url) => setNewService({...newService, image_url: url})}
                      placeholder="Imagem que representa o serviço"
                      className="w-full"
                      data-testid="service-image-upload"
                    />
                  </div>
                  
                  <div className="flex space-x-2">
                    <button
                      onClick={createService}
                      className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded text-white transition-colors"
                      data-testid="create-service-btn"
                    >
                      {editingService ? 'Salvar Alterações' : 'Criar Serviço'}
                    </button>
                    <button
                      onClick={() => setShowServiceForm(false)}
                      className="bg-gray-600 hover:bg-gray-700 px-4 py-2 rounded text-white transition-colors"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-3">
                {services.map(service => (
                  <div key={service.id} className="flex items-center justify-between p-3 bg-gray-700 rounded-lg">
                    <div className="flex items-center space-x-3">
                      {service.image_url && (
                        <img 
                          src={service.image_url} 
                          alt={service.name}
                          className="w-12 h-12 rounded-lg object-cover"
                        />
                      )}
                      <div>
                        <p className="text-white font-medium">{service.name}</p>
                        <p className="text-gray-400 text-sm">R$ {service.price.toFixed(2)} • {service.duration_minutes}min</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => editService(service)}
                        className="text-blue-400 hover:text-blue-300 transition-colors p-1"
                        title="Editar serviço"
                        data-testid={`edit-service-${service.id}`}
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                        </svg>
                      </button>
                      <button
                        onClick={() => deleteService(service.id)}
                        className="text-red-400 hover:text-red-300 transition-colors p-1"
                        title="Excluir serviço"
                        data-testid={`delete-service-${service.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Professionals Section */}
            <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold flex items-center space-x-2">
                  <User className="w-5 h-5" />
                  <span>Profissionais</span>
                </h2>
                <button
                  onClick={() => {
                    setEditingProfessional(null);
                    setNewProfessional({
                      name: '',
                      photo_url: '',
                      bio: '',
                      working_days: [1, 2, 3, 4, 5],
                      working_hours_start: '09:00',
                      working_hours_end: '18:00',
                      service_ids: []
                    });
                    setShowProfessionalForm(!showProfessionalForm);
                  }}
                  className="bg-blue-600 hover:bg-blue-700 px-3 py-2 rounded-lg flex items-center space-x-2 transition-colors"
                  data-testid="add-professional-btn"
                >
                  <Plus className="w-4 h-4" />
                  <span>Adicionar</span>
                </button>
              </div>

              {showProfessionalForm && (
                <div className="mb-6 p-4 bg-gray-700 rounded-lg border border-gray-600">
                  <div className="space-y-4">
                    <input
                      type="text"
                      placeholder="Nome do profissional"
                      value={newProfessional.name}
                      onChange={(e) => setNewProfessional({...newProfessional, name: e.target.value})}
                      className="w-full px-3 py-2 bg-gray-600 border border-gray-500 rounded text-white"
                      data-testid="professional-name-input"
                    />
                    
                    {/* Professional Photo Upload */}
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Foto do Profissional (opcional)
                      </label>
                      <ImageUpload
                        value={newProfessional.photo_url}
                        onChange={(url) => setNewProfessional({...newProfessional, photo_url: url})}
                        placeholder="Foto do profissional"
                        className="w-full"
                        data-testid="professional-photo-upload"
                      />
                    </div>
                    
                    <textarea
                      placeholder="Bio do profissional"
                      value={newProfessional.bio}
                      onChange={(e) => setNewProfessional({...newProfessional, bio: e.target.value})}
                      className="w-full px-3 py-2 bg-gray-600 border border-gray-500 rounded text-white"
                      rows="3"
                      data-testid="professional-bio-input"
                    />
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm text-gray-300 mb-2">Horário Início</label>
                        <input
                          type="time"
                          value={newProfessional.working_hours_start}
                          onChange={(e) => setNewProfessional({...newProfessional, working_hours_start: e.target.value})}
                          className="w-full px-3 py-2 bg-gray-600 border border-gray-500 rounded text-white"
                          data-testid="professional-start-time"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-gray-300 mb-2">Horário Fim</label>
                        <input
                          type="time"
                          value={newProfessional.working_hours_end}
                          onChange={(e) => setNewProfessional({...newProfessional, working_hours_end: e.target.value})}
                          className="w-full px-3 py-2 bg-gray-600 border border-gray-500 rounded text-white"
                          data-testid="professional-end-time"
                        />
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm text-gray-300 mb-2">Dias de Trabalho</label>
                      <div className="grid grid-cols-4 md:grid-cols-7 gap-2">
                        {weekDays.map(day => (
                          <label key={day.value} className="flex items-center space-x-2 text-sm">
                            <input
                              type="checkbox"
                              checked={newProfessional.working_days.includes(day.value)}
                              onChange={() => handleWorkingDayChange(day.value)}
                              className="rounded"
                              data-testid={`working-day-${day.value}`}
                            />
                            <span className="text-gray-300">{day.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex space-x-2 mt-4">
                    <button
                      onClick={createProfessional}
                      className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded text-white transition-colors"
                      data-testid="create-professional-btn"
                    >
                      {editingProfessional ? 'Salvar Alterações' : 'Criar Profissional'}
                    </button>
                    <button
                      onClick={() => setShowProfessionalForm(false)}
                      className="bg-gray-600 hover:bg-gray-700 px-4 py-2 rounded text-white transition-colors"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-3">
                {professionals.map(prof => (
                  <div key={prof.id} className="flex items-center justify-between p-3 bg-gray-700 rounded-lg">
                    <div className="flex items-center space-x-3">
                      {prof.photo_url && (
                        <img src={prof.photo_url} alt={prof.name} className="w-10 h-10 rounded-full object-cover" />
                      )}
                      <div>
                        <p className="text-white font-medium">{prof.name}</p>
                        <p className="text-gray-400 text-sm">{prof.working_hours_start} - {prof.working_hours_end}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => editProfessional(prof)}
                        className="text-blue-400 hover:text-blue-300 transition-colors p-1"
                        title="Editar profissional"
                        data-testid={`edit-professional-${prof.id}`}
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                        </svg>
                      </button>
                      <button
                        onClick={() => deleteProfessional(prof.id)}
                        className="text-red-400 hover:text-red-300 transition-colors p-1"
                        title="Excluir profissional"
                        data-testid={`delete-professional-${prof.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomizePage;