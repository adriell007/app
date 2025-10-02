import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { 
  Calendar,
  MapPin,
  Instagram,
  MessageCircle,
  Clock,
  DollarSign,
  User,
  ArrowRight
} from 'lucide-react';

const API_URL = `${process.env.REACT_APP_BACKEND_URL}/api`;

const BusinessPage = () => {
  const { slug } = useParams();
  const [businessData, setBusinessData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchBusinessData();
  }, [slug]);

  const fetchBusinessData = async () => {
    try {
      const response = await axios.get(`${API_URL}/public/business/${slug}`);
      setBusinessData(response.data);
    } catch (error) {
      console.error('Error fetching business data:', error);
      setError('Negócio não encontrado');
    } finally {
      setLoading(false);
    }
  };

  const formatWorkingDays = (days) => {
    const dayNames = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    return days.map(day => dayNames[day]).join(', ');
  };

  const openWhatsApp = () => {
    if (businessData.profile.whatsapp) {
      const phone = businessData.profile.whatsapp.replace(/\D/g, '');
      const message = `Olá! Gostaria de agendar um horário em ${businessData.profile.business_name}.`;
      window.open(`https://wa.me/55${phone}?text=${encodeURIComponent(message)}`, '_blank');
    }
  };

  const openInstagram = () => {
    if (businessData.profile.instagram) {
      const username = businessData.profile.instagram.replace('@', '');
      window.open(`https://instagram.com/${username}`, '_blank');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  if (error || !businessData) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Página não encontrada</h1>
          <p className="text-gray-400 mb-8">O negócio que você procura não existe ou foi removido.</p>
          <Link to="/" className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition-colors">
            Voltar ao início
          </Link>
        </div>
      </div>
    );
  }

  const { profile, professionals, services } = businessData;
  
  // Apply custom colors
  const primaryColor = profile.color_scheme?.primary || '#3b82f6';
  const secondaryColor = profile.color_scheme?.secondary || '#1d4ed8';
  const accentColor = profile.color_scheme?.accent || '#f59e0b';

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, #0f0f23 0%, #1a1a2e 50%, #16213e 100%)' }}>
      
      {/* Header/Banner */}
      <div className="relative">
        {profile.banner_url && (
          <div className="h-64 md:h-80 bg-cover bg-center relative" style={{ backgroundImage: `url(${profile.banner_url})` }}>
            <div className="absolute inset-0 bg-black bg-opacity-50"></div>
          </div>
        )}
        
        <div className={`${profile.banner_url ? 'absolute bottom-0 left-0 right-0' : 'pt-8 md:pt-20'} pb-6 md:pb-8`}>
          <div className="container mx-auto px-4 md:px-6 max-w-7xl">
            <div className="flex flex-col items-center space-y-4 md:flex-row md:items-end md:space-y-0 md:space-x-6">
              
              {/* Logo */}
              {profile.logo_url && (
                <div className="w-16 h-16 md:w-24 md:h-24 lg:w-32 lg:h-32 rounded-full overflow-hidden border-4 border-white shadow-xl bg-white flex-shrink-0">
                  <img 
                    src={profile.logo_url} 
                    alt={profile.business_name}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              
              {/* Business Info */}
              <div className="flex-1 text-center md:text-left min-w-0">
                <h1 className="text-xl sm:text-2xl md:text-4xl lg:text-5xl font-bold text-white mb-2 break-words" data-testid="business-name">
                  {profile.business_name}
                </h1>
                
                {profile.description && (
                  <p className="text-sm md:text-base lg:text-lg text-gray-300 mb-4 max-w-2xl break-words" data-testid="business-description">
                    {profile.description}
                  </p>
                )}
                
                {/* Contact Info */}
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 md:gap-4">
                  {profile.address && (
                    <div className="flex items-center text-gray-300">
                      <MapPin className="w-3 h-3 md:w-4 md:h-4 mr-1 md:mr-2 flex-shrink-0" />
                      <span className="text-xs md:text-sm break-words">{profile.address}</span>
                    </div>
                  )}
                  
                  {profile.instagram && (
                    <button
                      onClick={openInstagram}
                      className="flex items-center text-gray-300 hover:text-white transition-colors"
                      data-testid="instagram-link"
                    >
                      <Instagram className="w-4 h-4 mr-2" />
                      <span className="text-sm">@{profile.instagram}</span>
                    </button>
                  )}
                  
                  {profile.whatsapp && (
                    <button
                      onClick={openWhatsApp}
                      className="flex items-center text-green-400 hover:text-green-300 transition-colors"
                      data-testid="whatsapp-link"
                    >
                      <MessageCircle className="w-4 h-4 mr-2" />
                      <span className="text-sm">{profile.whatsapp}</span>
                    </button>
                  )}
                </div>
              </div>
              
              {/* CTA Button */}
              <div className="w-full md:w-auto flex justify-center md:justify-end">
                <Link
                  to={`/book/${slug}`}
                  className="px-6 md:px-8 py-3 md:py-4 rounded-lg text-white font-semibold text-sm md:text-base lg:text-lg shadow-lg hover:shadow-xl transition-all duration-300 flex items-center space-x-2 max-w-xs md:max-w-none"
                  style={{ 
                    background: `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)`,
                  }}
                  data-testid="book-appointment-btn"
                >
                  <Calendar className="w-4 h-4 flex-shrink-0" />
                  <span className="whitespace-nowrap">Agendar Horário</span>
                  <ArrowRight className="w-4 h-4 flex-shrink-0" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-6 py-12">
        
        {/* Services Section */}
        {services.length > 0 && (
          <section className="mb-16">
            <h2 className="text-3xl font-bold text-white mb-8 text-center">Nossos Serviços</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map(service => (
                <div 
                  key={service.id} 
                  className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10 hover:bg-white/10 transition-all duration-300"
                  data-testid={`service-${service.id}`}
                >
                  {/* Service Image */}
                  {service.image_url && (
                    <div className="mb-4">
                      <img 
                        src={service.image_url} 
                        alt={service.name}
                        className="w-full h-32 md:h-40 object-cover rounded-lg"
                      />
                    </div>
                  )}
                  
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-xl font-semibold text-white">{service.name}</h3>
                    <div 
                      className="px-3 py-1 rounded-full text-sm font-medium text-white flex-shrink-0 ml-2"
                      style={{ backgroundColor: accentColor }}
                    >
                      R$ {service.price.toFixed(2)}
                    </div>
                  </div>
                  
                  {service.description && (
                    <p className="text-gray-300 mb-4">{service.description}</p>
                  )}
                  
                  <div className="flex items-center text-gray-400">
                    <Clock className="w-4 h-4 mr-2" />
                    <span className="text-sm">{service.duration_minutes} minutos</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Professionals Section */}
        {professionals.length > 0 && (
          <section className="mb-16">
            <h2 className="text-3xl font-bold text-white mb-8 text-center">Nossa Equipe</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {professionals.map(professional => (
                <div 
                  key={professional.id} 
                  className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10 hover:bg-white/10 transition-all duration-300 text-center"
                  data-testid={`professional-${professional.id}`}
                >
                  {professional.photo_url ? (
                    <img 
                      src={professional.photo_url} 
                      alt={professional.name}
                      className="w-24 h-24 rounded-full mx-auto mb-4 object-cover border-4 border-white/20"
                    />
                  ) : (
                    <div className="w-24 h-24 rounded-full mx-auto mb-4 bg-gray-600 flex items-center justify-center border-4 border-white/20">
                      <User className="w-12 h-12 text-gray-300" />
                    </div>
                  )}
                  
                  <h3 className="text-xl font-semibold text-white mb-2">{professional.name}</h3>
                  
                  {professional.bio && (
                    <p className="text-gray-300 mb-4 text-sm leading-relaxed">{professional.bio}</p>
                  )}
                  
                  <div className="space-y-2">
                    <div className="flex items-center justify-center text-gray-400">
                      <Clock className="w-4 h-4 mr-2" />
                      <span className="text-sm">
                        {professional.working_hours_start} - {professional.working_hours_end}
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-center text-gray-400">
                      <Calendar className="w-4 h-4 mr-2" />
                      <span className="text-sm">{formatWorkingDays(professional.working_days)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* CTA Section */}
        <section className="text-center py-16">
          <div className="max-w-2xl mx-auto">
            <h2 className="text-4xl font-bold text-white mb-6">
              Pronto para agendar?
            </h2>
            <p className="text-xl text-gray-300 mb-8">
              Escolha o melhor horário para você e garante já seu atendimento.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to={`/book/${slug}`}
                className="px-8 py-4 rounded-lg text-white font-semibold text-lg shadow-lg hover:shadow-xl transition-all duration-300"
                style={{ 
                  background: `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)`,
                }}
                data-testid="bottom-book-btn"
              >
                Agendar Agora
              </Link>
              
              {profile.whatsapp && (
                <button
                  onClick={openWhatsApp}
                  className="bg-green-600 hover:bg-green-700 text-white px-8 py-4 rounded-lg font-semibold text-lg shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center space-x-2"
                  data-testid="bottom-whatsapp-btn"
                >
                  <MessageCircle className="w-5 h-5" />
                  <span>WhatsApp</span>
                </button>
              )}
            </div>
          </div>
        </section>

      </div>

      {/* Footer */}
      <footer className="bg-black/40 py-8 border-t border-white/10">
        <div className="container mx-auto px-6 text-center">
          <p className="text-gray-400">
            Powered by{' '}
            <Link to="/" className="text-blue-400 hover:text-blue-300 font-medium">
              AgendaMe
            </Link>
          </p>
        </div>
      </footer>
    </div>
  );
};

export default BusinessPage;