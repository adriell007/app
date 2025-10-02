import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { 
  Calendar, 
  Users, 
  DollarSign, 
  Clock, 
  Plus, 
  Settings, 
  LogOut,
  TrendingUp,
  CheckCircle,
  XCircle,
  Eye
} from 'lucide-react';

const API_URL = `${process.env.REACT_APP_BACKEND_URL}/api`;

const Dashboard = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  
  const [stats, setStats] = useState({
    today_appointments: 0,
    month_appointments: 0,
    total_clients: 0,
    recent_appointments: []
  });
  const [loading, setLoading] = useState(true);
  const [businessProfile, setBusinessProfile] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsResponse, profileResponse] = await Promise.all([
        axios.get(`${API_URL}/dashboard/stats`),
        axios.get(`${API_URL}/business-profile`)
      ]);
      
      setStats(statsResponse.data);
      setBusinessProfile(profileResponse.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const updateAppointmentStatus = async (appointmentId, status) => {
    try {
      await axios.put(`${API_URL}/appointments/${appointmentId}/status?status=${status}`);
      fetchDashboardData(); // Refresh data
    } catch (error) {
      console.error('Error updating appointment status:', error);
    }
  };

  const formatStatus = (status) => {
    const statusMap = {
      pending: { text: 'Pendente', class: 'status-pending' },
      confirmed: { text: 'Confirmado', class: 'status-confirmed' },
      cancelled: { text: 'Cancelado', class: 'status-cancelled' }
    };
    return statusMap[status] || statusMap.pending;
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
              <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <Calendar className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-xl font-bold">Dashboard</h1>
            </div>
            
            <div className="flex items-center space-x-4">
              <Link
                to="/customize"
                className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
                data-testid="customize-link"
              >
                <Settings className="w-4 h-4" />
                <span>Personalizar</span>
              </Link>
              
              {businessProfile && (
                <Link
                  to={`/business/${businessProfile.slug}`}
                  className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
                  data-testid="view-site-link"
                >
                  <Eye className="w-4 h-4" />
                  <span>Ver Site</span>
                </Link>
              )}
              
              <button
                onClick={handleLogout}
                className="text-gray-300 hover:text-white transition-colors"
                data-testid="logout-btn"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm font-medium">Hoje</p>
                <p className="text-2xl font-bold text-white" data-testid="today-appointments">
                  {stats.today_appointments}
                </p>
                <p className="text-gray-400 text-sm">agendamentos</p>
              </div>
              <div className="p-3 bg-blue-500/20 rounded-lg">
                <Calendar className="w-6 h-6 text-blue-400" />
              </div>
            </div>
          </div>

          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm font-medium">Este Mês</p>
                <p className="text-2xl font-bold text-white" data-testid="month-appointments">
                  {stats.month_appointments}
                </p>
                <p className="text-gray-400 text-sm">agendamentos</p>
              </div>
              <div className="p-3 bg-purple-500/20 rounded-lg">
                <TrendingUp className="w-6 h-6 text-purple-400" />
              </div>
            </div>
          </div>

          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm font-medium">Total Clientes</p>
                <p className="text-2xl font-bold text-white" data-testid="total-clients">
                  {stats.total_clients}
                </p>
                <p className="text-gray-400 text-sm">únicos</p>
              </div>
              <div className="p-3 bg-green-500/20 rounded-lg">
                <Users className="w-6 h-6 text-green-400" />
              </div>
            </div>
          </div>

          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm font-medium">Status</p>
                <p className="text-2xl font-bold text-green-400">Ativo</p>
                <p className="text-gray-400 text-sm">funcionando</p>
              </div>
              <div className="p-3 bg-orange-500/20 rounded-lg">
                <Clock className="w-6 h-6 text-orange-400" />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Appointments */}
          <div className="bg-gray-800 rounded-lg border border-gray-700">
            <div className="p-6 border-b border-gray-700">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-white">Agendamentos Recentes</h2>
                <Link
                  to="/customize"
                  className="text-blue-400 hover:text-blue-300 text-sm font-medium"
                >
                  Gerenciar todos
                </Link>
              </div>
            </div>
            
            <div className="p-6">
              {stats.recent_appointments.length === 0 ? (
                <div className="text-center py-8">
                  <Calendar className="w-12 h-12 text-gray-500 mx-auto mb-4" />
                  <p className="text-gray-400">Nenhum agendamento ainda</p>
                  <p className="text-gray-500 text-sm mt-1">
                    Compartilhe seu link para começar a receber agendamentos
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {stats.recent_appointments.slice(0, 5).map((appointment) => (
                    <div key={appointment.id} className="flex items-center justify-between p-4 bg-gray-700/50 rounded-lg">
                      <div className="flex-1">
                        <p className="text-white font-medium">{appointment.client_name}</p>
                        <p className="text-gray-400 text-sm">
                          {appointment.appointment_date} às {appointment.appointment_time}
                        </p>
                        <p className="text-gray-500 text-xs">{appointment.client_phone}</p>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <span className={formatStatus(appointment.status).class}>
                          {formatStatus(appointment.status).text}
                        </span>
                        
                        {appointment.status === 'pending' && (
                          <div className="flex space-x-1">
                            <button
                              onClick={() => updateAppointmentStatus(appointment.id, 'confirmed')}
                              className="p-1 text-green-400 hover:bg-green-400/20 rounded"
                              title="Confirmar"
                              data-testid={`confirm-appointment-${appointment.id}`}
                            >
                              <CheckCircle className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => updateAppointmentStatus(appointment.id, 'cancelled')}
                              className="p-1 text-red-400 hover:bg-red-400/20 rounded"
                              title="Cancelar"
                              data-testid={`cancel-appointment-${appointment.id}`}
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-gray-800 rounded-lg border border-gray-700">
            <div className="p-6 border-b border-gray-700">
              <h2 className="text-xl font-bold text-white">Ações Rápidas</h2>
            </div>
            
            <div className="p-6 space-y-4">
              <Link
                to="/customize"
                className="block w-full p-4 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg hover:shadow-lg transition-all duration-300"
                data-testid="quick-customize-btn"
              >
                <div className="flex items-center space-x-3">
                  <Settings className="w-6 h-6 text-white" />
                  <div>
                    <p className="text-white font-medium">Personalizar Site</p>
                    <p className="text-blue-100 text-sm">Configure sua página, cores e profissionais</p>
                  </div>
                </div>
              </Link>

              {businessProfile && (
                <Link
                  to={`/business/${businessProfile.slug}`}
                  className="block w-full p-4 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
                  data-testid="quick-view-site-btn"
                >
                  <div className="flex items-center space-x-3">
                    <Eye className="w-6 h-6 text-gray-300" />
                    <div>
                      <p className="text-white font-medium">Ver Meu Site</p>
                      <p className="text-gray-400 text-sm">Visualize como os clientes veem sua página</p>
                    </div>
                  </div>
                </Link>
              )}

              <div className="p-4 bg-gray-700/50 rounded-lg">
                <div className="flex items-center space-x-3 mb-3">
                  <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-xs font-bold">!</span>
                  </div>
                  <p className="text-white font-medium">Link do seu site:</p>
                </div>
                
                {businessProfile && (
                  <div className="bg-gray-800 p-3 rounded border border-gray-600">
                    <code className="text-blue-400 text-sm break-all">
                      {window.location.origin}/business/{businessProfile.slug}
                    </code>
                    <button
                      onClick={() => {
                        const url = `${window.location.origin}/business/${businessProfile.slug}`;
                        navigator.clipboard.writeText(url).then(() => {
                          alert('Link copiado para a área de transferência!');
                        }).catch(() => {
                          // Fallback for older browsers
                          const textArea = document.createElement('textarea');
                          textArea.value = url;
                          document.body.appendChild(textArea);
                          textArea.select();
                          document.execCommand('copy');
                          document.body.removeChild(textArea);
                          alert('Link copiado para a área de transferência!');
                        });
                      }}
                      className="ml-2 text-gray-400 hover:text-white text-xs hover:bg-gray-700 px-2 py-1 rounded transition-colors"
                      data-testid="copy-link-btn"
                    >
                      Copiar
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;