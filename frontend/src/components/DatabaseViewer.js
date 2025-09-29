import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Database, Users, Calendar, Settings, Briefcase, Eye } from 'lucide-react';

const API_URL = `${process.env.REACT_APP_BACKEND_URL}/api`;

const DatabaseViewer = () => {
  const [data, setData] = useState({
    users: [],
    appointments: [],
    services: [],
    professionals: [],
    business_profiles: []
  });
  const [activeTab, setActiveTab] = useState('users');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [usersRes, appointmentsRes, servicesRes, professionalsRes, profileRes] = await Promise.all([
        axios.get(`${API_URL}/debug/users`).catch(() => ({ data: [] })),
        axios.get(`${API_URL}/appointments`).catch(() => ({ data: [] })),
        axios.get(`${API_URL}/services`).catch(() => ({ data: [] })),
        axios.get(`${API_URL}/professionals`).catch(() => ({ data: [] })),
        axios.get(`${API_URL}/business-profile`).catch(() => ({ data: null }))
      ]);

      setData({
        users: usersRes.data || [],
        appointments: appointmentsRes.data || [],
        services: servicesRes.data || [],
        professionals: professionalsRes.data || [],
        business_profiles: profileRes.data ? [profileRes.data] : []
      });
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'users', name: 'Usuários', icon: Users, count: data.users.length },
    { id: 'appointments', name: 'Agendamentos', icon: Calendar, count: data.appointments.length },
    { id: 'services', name: 'Serviços', icon: Briefcase, count: data.services.length },
    { id: 'professionals', name: 'Profissionais', icon: Settings, count: data.professionals.length },
    { id: 'business_profiles', name: 'Perfis', icon: Eye, count: data.business_profiles.length }
  ];

  const renderTable = (dataArray, type) => {
    if (!dataArray || dataArray.length === 0) {
      return (
        <div className="text-center py-8">
          <p className="text-gray-400">Nenhum registro encontrado</p>
        </div>
      );
    }

    return (
      <div className="overflow-x-auto">
        <table className="min-w-full bg-gray-800 rounded-lg overflow-hidden">
          <thead className="bg-gray-700">
            <tr>
              {Object.keys(dataArray[0]).map(key => (
                <th key={key} className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                  {key}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-600">
            {dataArray.map((item, index) => (
              <tr key={index} className="hover:bg-gray-700/50">
                {Object.entries(item).map(([key, value]) => (
                  <td key={key} className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                    {typeof value === 'object' && value !== null 
                      ? JSON.stringify(value).substring(0, 50) + '...'
                      : String(value).substring(0, 100)
                    }
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center space-x-3 mb-8">
          <Database className="w-8 h-8 text-blue-400" />
          <h1 className="text-3xl font-bold">Visualizador do Banco de Dados</h1>
        </div>

        {/* Info Card */}
        <div className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4 text-blue-300">Informações do Banco</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-gray-300"><strong>Tipo:</strong> MongoDB</p>
              <p className="text-gray-300"><strong>Nome:</strong> test_database</p>
              <p className="text-gray-300"><strong>Host:</strong> localhost:27017</p>
            </div>
            <div>
              <p className="text-gray-300"><strong>Coleções:</strong> {tabs.length}</p>
              <p className="text-gray-300"><strong>Total de registros:</strong> {tabs.reduce((sum, tab) => sum + tab.count, 0)}</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {tabs.map(tab => {
            const IconComponent = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                  activeTab === tab.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                <IconComponent className="w-4 h-4" />
                <span>{tab.name}</span>
                <span className="bg-gray-800 text-white text-xs px-2 py-1 rounded-full">
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div className="bg-gray-800 rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4 capitalize">
            {tabs.find(tab => tab.id === activeTab)?.name}
          </h2>
          {renderTable(data[activeTab], activeTab)}
        </div>

        {/* MongoDB Commands */}
        <div className="mt-8 bg-gray-800 rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Comandos para Acessar o MongoDB</h2>
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-medium text-gray-300 mb-2">Via Terminal:</h3>
              <div className="bg-black rounded-lg p-4 font-mono text-green-400">
                <p># Conectar ao MongoDB</p>
                <p>mongo test_database</p>
                <p></p>
                <p># Ou com mongosh (versão mais nova)</p>
                <p>mongosh test_database</p>
                <p></p>
                <p># Comandos úteis:</p>
                <p>show collections</p>
                <p>db.users.find().pretty()</p>
                <p>db.appointments.find().pretty()</p>
                <p>db.services.find().pretty()</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DatabaseViewer;