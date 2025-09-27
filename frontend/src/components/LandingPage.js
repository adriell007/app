import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Users, Settings, Smartphone, Clock, Star } from 'lucide-react';

const LandingPage = () => {
  const features = [
    {
      icon: Calendar,
      title: 'Agendamento Inteligente',
      description: 'Sistema completo para gerenciar seus horários e compromissos de forma eficiente.'
    },
    {
      icon: Users,
      title: 'Múltiplos Profissionais',
      description: 'Adicione quantos profissionais quiser, cada um com seus horários e serviços específicos.'
    },
    {
      icon: Settings,
      title: 'Personalização Total',
      description: 'Customize cores, logo, banner e todas as informações do seu negócio.'
    },
    {
      icon: Smartphone,
      title: 'Mobile Friendly',
      description: 'Interface otimizada para celular, seus clientes podem agendar de qualquer lugar.'
    }
  ];

  const testimonials = [
    {
      name: 'Maria Silva',
      profession: 'Cabeleireira',
      text: 'Aumentei meus agendamentos em 40% desde que comecei a usar a plataforma.',
      rating: 5
    },
    {
      name: 'João Santos',
      profession: 'Barbeiro',
      text: 'Interface simples e cliente consegue agendar sozinho. Economia de tempo incrível!',
      rating: 5
    },
    {
      name: 'Ana Costa',
      profession: 'Psicóloga',
      text: 'Perfeito para organizar minha agenda e ter controle total dos atendimentos.',
      rating: 5
    }
  ];

  const plans = [
    {
      name: 'Gratuito',
      price: 'R$ 0',
      period: '/mês',
      features: [
        'Até 2 profissionais',
        'Até 50 agendamentos/mês',
        'Personalização básica',
        'Suporte por email'
      ],
      popular: false
    },
    {
      name: 'Premium',
      price: 'R$ 29,90',
      period: '/mês',
      features: [
        'Profissionais ilimitados',
        'Agendamentos ilimitados',
        'Personalização completa',
        'Suporte prioritário',
        'Relatórios detalhados',
        'Integração WhatsApp'
      ],
      popular: true
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900">
      {/* Header */}
      <header className="container mx-auto px-6 py-6">
        <nav className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <Calendar className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-white">AgendaMe</span>
          </div>
          
          <div className="flex items-center space-x-4">
            <Link 
              to="/login" 
              className="text-gray-300 hover:text-white transition-colors"
              data-testid="login-link"
            >
              Entrar
            </Link>
            <Link 
              to="/register" 
              className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-2 rounded-lg hover:shadow-lg transition-all duration-300"
              data-testid="register-link"
            >
              Criar Conta
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-6 py-20 text-center">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-8 leading-tight">
            Transforme seu
            <span className="bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent"> negócio</span>
            <br />
            em uma máquina de agendamentos
          </h1>
          
          <p className="text-xl text-gray-300 mb-12 leading-relaxed max-w-2xl mx-auto">
            Crie seu site personalizado de agendamentos em minutos. 
            Perfeito para cabeleireiros, barbeiros, psicólogos e qualquer profissional que precisa organizar sua agenda.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              to="/register" 
              className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:shadow-2xl transition-all duration-300 flex items-center justify-center space-x-2"
              data-testid="hero-register-btn"
            >
              <span>Criar Meu Site Grátis</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
            
            <button className="bg-white/10 backdrop-blur-sm text-white px-8 py-4 rounded-lg text-lg font-semibold border border-white/20 hover:bg-white/20 transition-all duration-300">
              Ver Demo
            </button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-black/20">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-6">
              Tudo que você precisa para gerenciar seu negócio
            </h2>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              Funcionalidades pensadas especificamente para profissionais autônomos e pequenos negócios.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div 
                key={index} 
                className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10 hover:bg-white/10 transition-all duration-300"
              >
                <div className="w-14 h-14 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center mb-6">
                  <feature.icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-4">{feature.title}</h3>
                <p className="text-gray-300 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-6">
              O que nossos clientes dizem
            </h2>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {testimonials.map((testimonial, index) => (
              <div 
                key={index} 
                className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10"
              >
                <div className="flex items-center mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                  ))}
                </div>
                <p className="text-gray-300 mb-6 italic">"{testimonial.text}"</p>
                <div>
                  <p className="text-white font-semibold">{testimonial.name}</p>
                  <p className="text-gray-400 text-sm">{testimonial.profession}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 bg-black/20">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-6">
              Planos que crescem com seu negócio
            </h2>
            <p className="text-xl text-gray-300">
              Comece grátis e evolua quando precisar de mais recursos.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {plans.map((plan, index) => (
              <div 
                key={index} 
                className={`rounded-2xl p-8 border transition-all duration-300 ${
                  plan.popular 
                    ? 'bg-gradient-to-br from-blue-500/10 to-purple-600/10 border-blue-500/50 shadow-2xl scale-105' 
                    : 'bg-white/5 backdrop-blur-sm border-white/10'
                }`}
              >
                {plan.popular && (
                  <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white text-sm font-semibold px-4 py-2 rounded-full inline-block mb-4">
                    Mais Popular
                  </div>
                )}
                
                <div className="mb-6">
                  <h3 className="text-2xl font-bold text-white mb-2">{plan.name}</h3>
                  <div className="flex items-baseline">
                    <span className="text-4xl font-bold text-white">{plan.price}</span>
                    <span className="text-gray-400 ml-2">{plan.period}</span>
                  </div>
                </div>
                
                <ul className="space-y-4 mb-8">
                  {plan.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-center text-gray-300">
                      <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                        <span className="text-white text-xs">✓</span>
                      </div>
                      {feature}
                    </li>
                  ))}
                </ul>
                
                <Link 
                  to="/register" 
                  className={`block text-center py-3 px-6 rounded-lg font-semibold transition-all duration-300 ${
                    plan.popular
                      ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:shadow-2xl'
                      : 'bg-white/10 text-white border border-white/20 hover:bg-white/20'
                  }`}
                  data-testid={`plan-${plan.name.toLowerCase()}-btn`}
                >
                  Começar Agora
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-6 text-center">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-4xl font-bold text-white mb-6">
              Pronto para revolucionar seus agendamentos?
            </h2>
            <p className="text-xl text-gray-300 mb-10">
              Junte-se a centenas de profissionais que já transformaram seus negócios com nossa plataforma.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link 
                to="/register" 
                className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:shadow-2xl transition-all duration-300"
                data-testid="footer-register-btn"
              >
                Criar Minha Conta Grátis
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-black/40 py-12 border-t border-white/10">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="flex items-center space-x-2 mb-4 md:mb-0">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <Calendar className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white">AgendaMe</span>
            </div>
            
            <p className="text-gray-400 text-center md:text-right">
              © 2024 AgendaMe. Todos os direitos reservados.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;