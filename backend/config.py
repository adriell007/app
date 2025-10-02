import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

class DatabaseConfig:
    """
    Configuração do Banco de Dados
    
    Você pode alterar essas configurações para usar diferentes bancos de dados:
    
    1. MongoDB Local (padrão):
       MONGO_URL = "mongodb://localhost:27017"
       DB_NAME = "agendame_db"
    
    2. MongoDB Atlas (nuvem):
       MONGO_URL = "mongodb+srv://usuario:senha@cluster.mongodb.net/"
       DB_NAME = "agendame_production"
    
    3. MongoDB com autenticação:
       MONGO_URL = "mongodb://usuario:senha@localhost:27017/agendame_db"
       DB_NAME = "agendame_db"
    
    4. Cluster local com replica set:
       MONGO_URL = "mongodb://localhost:27017,localhost:27018,localhost:27019/?replicaSet=rs0"
       DB_NAME = "agendame_cluster"
    """
    
    # Configurações padrão (você pode modificar aqui)
    DEFAULT_MONGO_URL = "mongodb://localhost:27017"
    DEFAULT_DB_NAME = "agendame_production"  # Mudei para um nome mais apropriado
    
    @classmethod
    def get_mongo_url(cls):
        """Retorna a URL do MongoDB das variáveis de ambiente ou padrão"""
        return os.environ.get('MONGO_URL', cls.DEFAULT_MONGO_URL)
    
    @classmethod
    def get_db_name(cls):
        """Retorna o nome do banco das variáveis de ambiente ou padrão"""
        return os.environ.get('DB_NAME', cls.DEFAULT_DB_NAME)
    
    @classmethod
    def get_connection_info(cls):
        """Retorna informações sobre a conexão atual"""
        return {
            'url': cls.get_mongo_url(),
            'database': cls.get_db_name(),
            'type': 'MongoDB'
        }

# Configurações adicionais para diferentes ambientes
ENVIRONMENTS = {
    'development': {
        'MONGO_URL': 'mongodb://localhost:27017',
        'DB_NAME': 'agendame_dev'
    },
    'testing': {
        'MONGO_URL': 'mongodb://localhost:27017',
        'DB_NAME': 'agendame_test'
    },
    'production': {
        'MONGO_URL': os.environ.get('PRODUCTION_MONGO_URL', 'mongodb://localhost:27017'),
        'DB_NAME': 'agendame_prod'
    }
}

def get_environment_config(env='development'):
    """
    Retorna configuração para ambiente específico
    
    Exemplo de uso:
    export ENVIRONMENT=production
    export PRODUCTION_MONGO_URL=mongodb+srv://user:pass@cluster.mongodb.net/
    """
    return ENVIRONMENTS.get(env, ENVIRONMENTS['development'])

# Exemplo de como configurar diferentes tipos de banco:
EXAMPLES = {
    'local': {
        'description': 'MongoDB local na porta padrão',
        'MONGO_URL': 'mongodb://localhost:27017',
        'DB_NAME': 'agendame_local'
    },
    'docker': {
        'description': 'MongoDB rodando no Docker',
        'MONGO_URL': 'mongodb://mongo-container:27017',
        'DB_NAME': 'agendame_docker'
    },
    'atlas': {
        'description': 'MongoDB Atlas (nuvem)',
        'MONGO_URL': 'mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/',
        'DB_NAME': 'agendame_cloud'
    },
    'authenticated': {
        'description': 'MongoDB com usuário e senha',
        'MONGO_URL': 'mongodb://agendame_user:senha_segura@localhost:27017/agendame_db',
        'DB_NAME': 'agendame_secure'
    }
}