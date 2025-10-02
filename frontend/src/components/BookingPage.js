import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { 
  ArrowLeft,
  Calendar,
  Clock,
  User,
  Phone,
  Mail,
  MessageSquare,
  CheckCircle,
  DollarSign
} from 'lucide-react';

const API_URL = `${process.env.REACT_APP_BACKEND_URL}/api`;

const BookingPage = () => {
  const { slug } = useParams();
  
  const [businessData, setBusinessData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState(1); // 1: select professional, 2: select service, 3: select date/time, 4: fill info, 5: success
  
  const [selectedProfessional, setSelectedProfessional] = useState(null);
  const [selectedService, setSelectedService] = useState(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [availableSlots, setAvailableSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  
  const [clientInfo, setClientInfo] = useState({
    name: '',
    phone: '',
    email: '',
    notes: ''
  });
  
  const [booking, setBooking] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchBusinessData();
  }, [slug]);

  useEffect(() => {
    if (selectedProfessional && selectedDate) {
      fetchAvailableSlots();
    }
  }, [selectedProfessional, selectedDate]);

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

  const fetchAvailableSlots = async () => {
    setLoadingSlots(true);
    try {
      const response = await axios.get(
        `${API_URL}/public/professionals/${selectedProfessional.id}/availability?date=${selectedDate}`
      );
      setAvailableSlots(response.data.available_slots);
    } catch (error) {
      console.error('Error fetching available slots:', error);
      setAvailableSlots([]);
    } finally {
      setLoadingSlots(false);
    }
  };

  const createAppointment = async () => {
    setBooking(true);
    setError(null);
    
    try {
      await axios.post(`${API_URL}/appointments`, {
        professional_id: selectedProfessional.id,
        service_id: selectedService.id,
        client_name: clientInfo.name,
        client_phone: clientInfo.phone,
        client_email: clientInfo.email,
        appointment_date: selectedDate,
        appointment_time: selectedTime,
        notes: clientInfo.notes
      });
      
      setBookingSuccess(true);
      setStep(5);
    } catch (error) {
      console.error('Error creating appointment:', error);
      setError('Erro ao criar agendamento. Tente novamente.');
    } finally {
      setBooking(false);
    }
  };

  const formatWorkingDays = (days) => {
    const dayNames = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    return days.map(day => dayNames[day]).join(', ');
  };

  const getAvailableDates = () => {
    if (!selectedProfessional) return [];
    
    const dates = [];
    const today = new Date();
    
    for (let i = 0; i < 30; i++) { // Next 30 days
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      
      const dayOfWeek = date.getDay();
      if (selectedProfessional.working_days.includes(dayOfWeek)) {
        dates.push(date.toISOString().split('T')[0]);
      }
    }
    
    return dates;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const openWhatsApp = () => {
    if (businessData?.profile.whatsapp) {
      const phone = businessData.profile.whatsapp.replace(/\D/g, '');
      const message = `Olá! Acabei de agendar um horário:
      
📅 Data: ${formatDate(selectedDate)}
⏰ Horário: ${selectedTime}
👤 Profissional: ${selectedProfessional.name}
🛍️ Serviço: ${selectedService.name}
📞 Meu contato: ${clientInfo.phone}

Aguardo confirmação!`;
      window.open(`https://wa.me/55${phone}?text=${encodeURIComponent(message)}`, '_blank');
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
          <h1 className="text-2xl font-bold text-white mb-4">Erro ao carregar</h1>
          <p className="text-gray-400">{error}</p>
        </div>
      </div>
    );
  }

  const { profile, professionals, services } = businessData;
  const primaryColor = profile.color_scheme?.primary || '#3b82f6';
  const secondaryColor = profile.color_scheme?.secondary || '#1d4ed8';

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <div className="bg-gray-800 border-b border-gray-700">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => step > 1 ? setStep(step - 1) : window.history.back()}
                className="text-gray-400 hover:text-white transition-colors"
                data-testid="back-btn"
              >
                <ArrowLeft className="w-6 h-6" />
              </button>
              <div>
                <h1 className="text-2xl font-bold" data-testid="page-title">Agendar Horário</h1>
                <p className="text-gray-400">{profile.business_name}</p>
              </div>
            </div>
            
            {/* Steps Indicator */}
            <div className="hidden md:flex items-center space-x-2">
              {[1, 2, 3, 4].map((stepNum) => (
                <div
                  key={stepNum}
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    stepNum === step
                      ? 'text-white'
                      : stepNum < step
                      ? 'bg-green-600 text-white'
                      : 'bg-gray-600 text-gray-300'
                  }`}
                  style={stepNum === step ? { backgroundColor: primaryColor } : {}}
                >
                  {stepNum < step ? '✓' : stepNum}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        
        {/* Step 1: Select Professional */}
        {step === 1 && (
          <div className="space-y-6" data-testid="step-1">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold mb-2">Escolha o Profissional</h2>
              <p className="text-gray-400">Selecione quem você gostaria que fizesse seu atendimento</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {professionals.map(professional => (
                <button
                  key={professional.id}
                  onClick={() => {
                    setSelectedProfessional(professional);
                    setStep(2);
                  }}
                  className="p-6 bg-gray-800 rounded-lg border border-gray-700 hover:border-blue-500 transition-all duration-300 text-left"
                  data-testid={`select-professional-${professional.id}`}
                >
                  <div className="flex items-start space-x-4">
                    {professional.photo_url ? (
                      <img 
                        src={professional.photo_url} 
                        alt={professional.name}
                        className="w-16 h-16 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-gray-600 flex items-center justify-center">
                        <User className="w-8 h-8 text-gray-300" />
                      </div>
                    )}
                    
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold text-white mb-2">{professional.name}</h3>
                      
                      {professional.bio && (
                        <p className="text-gray-400 mb-3 text-sm">{professional.bio}</p>
                      )}
                      
                      <div className="space-y-1 text-sm text-gray-500">
                        <div className="flex items-center">
                          <Clock className="w-4 h-4 mr-2" />
                          {professional.working_hours_start} - {professional.working_hours_end}
                        </div>
                        <div className="flex items-center">
                          <Calendar className="w-4 h-4 mr-2" />
                          {formatWorkingDays(professional.working_days)}
                        </div>
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: Select Service */}
        {step === 2 && (
          <div className="space-y-6" data-testid="step-2">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold mb-2">Escolha o Serviço</h2>
              <p className="text-gray-400">Selecione o serviço que você deseja</p>
              {selectedProfessional && (
                <p className="text-sm text-gray-500 mt-2">
                  Profissional: <span className="text-white font-medium">{selectedProfessional.name}</span>
                </p>
              )}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {services.map(service => (
                <button
                  key={service.id}
                  onClick={() => {
                    setSelectedService(service);
                    setStep(3);
                  }}
                  className="p-6 bg-gray-800 rounded-lg border border-gray-700 hover:border-blue-500 transition-all duration-300 text-left"
                  data-testid={`select-service-${service.id}`}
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
                    <div className="flex items-center text-green-400 ml-2 flex-shrink-0">
                      <DollarSign className="w-5 h-5" />
                      <span className="text-lg font-bold">{service.price.toFixed(2)}</span>
                    </div>
                  </div>
                  
                  {service.description && (
                    <p className="text-gray-400 mb-4">{service.description}</p>
                  )}
                  
                  <div className="flex items-center text-gray-500 text-sm">
                    <Clock className="w-4 h-4 mr-2" />
                    {service.duration_minutes} minutos
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 3: Select Date and Time */}
        {step === 3 && (
          <div className="space-y-6" data-testid="step-3">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold mb-2">Escolha Data e Horário</h2>
              <p className="text-gray-400">Selecione o melhor dia e horário para você</p>
              <div className="text-sm text-gray-500 mt-2">
                <p>Profissional: <span className="text-white font-medium">{selectedProfessional?.name}</span></p>
                <p>Serviço: <span className="text-white font-medium">{selectedService?.name}</span></p>
              </div>
            </div>
            
            {/* Date Selection */}
            <div className="mb-8">
              <h3 className="text-xl font-semibold mb-4">Escolha a Data</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {getAvailableDates().slice(0, 12).map(date => (
                  <button
                    key={date}
                    onClick={() => setSelectedDate(date)}
                    className={`p-3 rounded-lg border transition-all duration-300 ${
                      selectedDate === date
                        ? 'border-blue-500 bg-blue-500/20 text-white'
                        : 'border-gray-600 bg-gray-800 text-gray-300 hover:border-gray-500'
                    }`}
                    data-testid={`select-date-${date}`}
                  >
                    <div className="text-sm font-medium">
                      {new Date(date).toLocaleDateString('pt-BR', { 
                        month: 'short', 
                        day: 'numeric' 
                      })}
                    </div>
                    <div className="text-xs opacity-75">
                      {new Date(date).toLocaleDateString('pt-BR', { 
                        weekday: 'short' 
                      })}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Time Selection */}
            {selectedDate && (
              <div>
                <h3 className="text-xl font-semibold mb-4">Horários Disponíveis</h3>
                
                {loadingSlots ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="loading-spinner"></div>
                  </div>
                ) : availableSlots.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-gray-400">Não há horários disponíveis para esta data</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 mb-8">
                    {availableSlots.map(slot => (
                      <button
                        key={slot}
                        onClick={() => {
                          setSelectedTime(slot);
                          setStep(4);
                        }}
                        className="p-3 rounded-lg border border-gray-600 bg-gray-800 text-gray-300 hover:border-gray-500 hover:bg-gray-700 transition-all duration-300"
                        data-testid={`select-time-${slot}`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Step 4: Client Information */}
        {step === 4 && (
          <div className="space-y-6" data-testid="step-4">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold mb-2">Seus Dados</h2>
              <p className="text-gray-400">Preencha suas informações para finalizar o agendamento</p>
            </div>

            {/* Booking Summary */}
            <div className="bg-gray-800 rounded-lg p-6 border border-gray-700 mb-6">
              <h3 className="text-lg font-semibold mb-4">Resumo do Agendamento</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <User className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-400">Profissional:</span>
                    <span className="text-white font-medium">{selectedProfessional?.name}</span>
                  </div>
                  <button
                    onClick={() => setStep(1)}
                    className="text-blue-400 hover:text-blue-300 text-sm transition-colors"
                    data-testid="change-professional-btn"
                  >
                    Alterar
                  </button>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <DollarSign className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-400">Serviço:</span>
                    <span className="text-white font-medium">{selectedService?.name}</span>
                  </div>
                  <button
                    onClick={() => setStep(2)}
                    className="text-blue-400 hover:text-blue-300 text-sm transition-colors"
                    data-testid="change-service-btn"
                  >
                    Alterar
                  </button>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-400">Data:</span>
                    <span className="text-white font-medium">{formatDate(selectedDate)}</span>
                  </div>
                  <button
                    onClick={() => setStep(3)}
                    className="text-blue-400 hover:text-blue-300 text-sm transition-colors"
                    data-testid="change-date-btn"
                  >
                    Alterar
                  </button>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Clock className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-400">Horário:</span>
                    <span className="text-white font-medium">{selectedTime}</span>
                  </div>
                  <button
                    onClick={() => setStep(3)}
                    className="text-blue-400 hover:text-blue-300 text-sm transition-colors"
                    data-testid="change-time-btn"
                  >
                    Alterar
                  </button>
                </div>
              </div>
              
              <div className="mt-4 pt-4 border-t border-gray-700">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold">Total:</span>
                  <span className="text-2xl font-bold text-green-400">R$ {selectedService?.price.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Client Form */}
            <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Nome completo *
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      value={clientInfo.name}
                      onChange={(e) => setClientInfo({...clientInfo, name: e.target.value})}
                      className="w-full pl-10 pr-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                      placeholder="Seu nome completo"
                      required
                      data-testid="client-name-input"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Telefone *
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="tel"
                      value={clientInfo.phone}
                      onChange={(e) => setClientInfo({...clientInfo, phone: e.target.value})}
                      className="w-full pl-10 pr-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                      placeholder="(11) 99999-9999"
                      required
                      data-testid="client-phone-input"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Email (opcional)
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="email"
                      value={clientInfo.email}
                      onChange={(e) => setClientInfo({...clientInfo, email: e.target.value})}
                      className="w-full pl-10 pr-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                      placeholder="seu@email.com"
                      data-testid="client-email-input"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Observações (opcional)
                  </label>
                  <div className="relative">
                    <MessageSquare className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                    <textarea
                      value={clientInfo.notes}
                      onChange={(e) => setClientInfo({...clientInfo, notes: e.target.value})}
                      className="w-full pl-10 pr-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                      rows="3"
                      placeholder="Alguma observação especial?"
                      data-testid="client-notes-input"
                    />
                  </div>
                </div>
              </div>

              {error && (
                <div className="mt-4 p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
                  <p className="text-red-400 text-sm">{error}</p>
                </div>
              )}

              <button
                onClick={createAppointment}
                disabled={booking || !clientInfo.name || !clientInfo.phone}
                className="w-full mt-6 py-4 rounded-lg text-white font-semibold text-lg shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
                style={{ 
                  background: `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)`,
                }}
                data-testid="confirm-booking-btn"
              >
                {booking ? (
                  <div className="flex items-center justify-center">
                    <div className="loading-spinner mr-2"></div>
                    Agendando...
                  </div>
                ) : (
                  'Confirmar Agendamento'
                )}
              </button>
            </div>
          </div>
        )}

        {/* Step 5: Success */}
        {step === 5 && bookingSuccess && (
          <div className="text-center space-y-6" data-testid="step-5">
            <div className="mx-auto w-20 h-20 bg-green-500 rounded-full flex items-center justify-center">
              <CheckCircle className="w-12 h-12 text-white" />
            </div>
            
            <div>
              <h2 className="text-3xl font-bold text-white mb-4">Agendamento Realizado!</h2>
              <p className="text-gray-400 text-lg mb-8">
                Seu horário foi agendado com sucesso. Você receberá uma confirmação em breve.
              </p>
            </div>

            {/* Booking Details */}
            <div className="bg-gray-800 rounded-lg p-6 border border-gray-700 max-w-2xl mx-auto">
              <h3 className="text-xl font-semibold mb-4 text-center">Detalhes do Agendamento</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-400">Profissional:</span>
                  <span className="text-white font-medium">{selectedProfessional?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Serviço:</span>
                  <span className="text-white font-medium">{selectedService?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Data:</span>
                  <span className="text-white font-medium">{formatDate(selectedDate)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Horário:</span>
                  <span className="text-white font-medium">{selectedTime}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Cliente:</span>
                  <span className="text-white font-medium">{clientInfo.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Telefone:</span>
                  <span className="text-white font-medium">{clientInfo.phone}</span>
                </div>
                <div className="border-t border-gray-700 pt-3 flex justify-between">
                  <span className="text-lg font-semibold">Total:</span>
                  <span className="text-xl font-bold text-green-400">R$ {selectedService?.price.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {businessData.profile.whatsapp && (
              <div className="space-y-4">
                <p className="text-gray-400">
                  Entre em contato via WhatsApp para confirmar seu horário:
                </p>
                <button
                  onClick={openWhatsApp}
                  className="bg-green-600 hover:bg-green-700 text-white px-8 py-4 rounded-lg font-semibold text-lg shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center space-x-2 mx-auto"
                  data-testid="success-whatsapp-btn"
                >
                  <MessageSquare className="w-5 h-5" />
                  <span>Confirmar no WhatsApp</span>
                </button>
              </div>
            )}

            <div className="pt-6">
              <button
                onClick={() => window.location.href = `/business/${slug}`}
                className="text-blue-400 hover:text-blue-300 font-medium transition-colors"
                data-testid="back-to-business-btn"
              >
                ← Voltar à página do negócio
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BookingPage;