# 📊 Guia Completo do Banco de Dados - AgendaMe

## 🔍 Visualizando os Dados Atuais

### Via Terminal (MongoDB)
```bash
# Conectar ao MongoDB
mongo test_database

# Ou com mongosh (versão mais nova)
mongosh test_database

# Comandos úteis:
show collections
db.users.find().pretty()
db.appointments.find().pretty()
db.services.find().pretty()
db.professionals.find().pretty()
db.business_profiles.find().pretty()
```

### Coleções Existentes:
- **users**: Dados dos usuários (prestadores de serviço)
- **business_profiles**: Perfis de negócio e personalização
- **professionals**: Profissionais de cada negócio
- **services**: Serviços oferecidos
- **appointments**: Agendamentos dos clientes

## ⚙️ Configurando Diferentes Bancos de Dados

### 1. Editando o Arquivo de Configuração

Abra o arquivo `/app/backend/config.py` e modifique as configurações:

```python
class DatabaseConfig:
    # Modifique essas linhas para seu banco desejado:
    DEFAULT_MONGO_URL = "sua_url_aqui"
    DEFAULT_DB_NAME = "seu_nome_db_aqui"
```

### 2. Usando Variáveis de Ambiente

Edite o arquivo `/app/backend/.env`:

```bash
# Para MongoDB local
MONGO_URL=mongodb://localhost:27017
DB_NAME=meu_banco_agendame

# Para MongoDB Atlas (nuvem)
MONGO_URL=mongodb+srv://usuario:senha@cluster0.xxxxx.mongodb.net/
DB_NAME=agendame_producao

# Para MongoDB com autenticação
MONGO_URL=mongodb://usuario:senha@localhost:27017/agendame
DB_NAME=agendame_seguro
```

### 3. Exemplos de Configurações

#### 🏠 MongoDB Local Simples
```bash
MONGO_URL=mongodb://localhost:27017
DB_NAME=agendame_local
```

#### ☁️ MongoDB Atlas (Nuvem)
```bash
MONGO_URL=mongodb+srv://seu_usuario:sua_senha@cluster0.xxxxx.mongodb.net/
DB_NAME=agendame_cloud
```

#### 🔐 MongoDB com Senha
```bash
MONGO_URL=mongodb://agendame_admin:senha_forte@localhost:27017/agendame
DB_NAME=agendame_seguro
```

#### 🐳 MongoDB no Docker
```bash
MONGO_URL=mongodb://mongo-container:27017
DB_NAME=agendame_docker
```

#### 🏢 MongoDB Empresarial (Replica Set)
```bash
MONGO_URL=mongodb://servidor1:27017,servidor2:27017,servidor3:27017/?replicaSet=rs0
DB_NAME=agendame_empresa
```

## 🚀 Aplicando as Mudanças

Após modificar as configurações:

```bash
# 1. Reinicie o backend
sudo supervisorctl restart backend

# 2. Verifique se funcionou
curl https://appointme-2.preview.emergentagent.com/api/database-info
```

## 📋 Estrutura dos Dados

### Usuários (users)
```json
{
  "_id": "ObjectId",
  "id": "uuid",
  "email": "usuario@email.com",
  "name": "Nome do Usuário",
  "phone": "(11) 99999-9999",
  "hashed_password": "hash_bcrypt",
  "created_at": "2024-01-01T00:00:00Z",
  "is_active": true
}
```

### Perfis de Negócio (business_profiles)
```json
{
  "_id": "ObjectId",
  "id": "uuid",
  "user_id": "user_uuid",
  "business_name": "Nome do Negócio",
  "description": "Descrição do negócio",
  "logo_url": "https://...",
  "banner_url": "https://...",
  "instagram": "perfil_instagram",
  "whatsapp": "(11) 99999-9999",
  "address": "Endereço completo",
  "color_scheme": {
    "primary": "#3b82f6",
    "secondary": "#1d4ed8",
    "accent": "#f59e0b"
  },
  "slug": "url-personalizada",
  "created_at": "2024-01-01T00:00:00Z"
}
```

### Agendamentos (appointments)
```json
{
  "_id": "ObjectId",
  "id": "uuid",
  "professional_id": "professional_uuid",
  "service_id": "service_uuid",
  "client_name": "Nome do Cliente",
  "client_phone": "(11) 99999-9999",
  "client_email": "cliente@email.com",
  "appointment_date": "2024-01-15",
  "appointment_time": "14:00",
  "notes": "Observações do cliente",
  "status": "pending|confirmed|cancelled",
  "user_id": "user_uuid",
  "created_at": "2024-01-01T00:00:00Z"
}
```

## 🔧 Comandos Úteis de Manutenção

### Backup do Banco
```bash
# Fazer backup completo
mongodump --db agendame_production --out /backup/

# Restaurar backup
mongorestore --db agendame_production /backup/agendame_production/
```

### Consultas Úteis
```javascript
// Ver todos os usuários
db.users.find({}, {email: 1, name: 1, created_at: 1})

// Ver agendamentos por status
db.appointments.find({status: "confirmed"})

// Ver negócios por data de criação
db.business_profiles.find().sort({created_at: -1})

// Contar registros por coleção
db.users.countDocuments()
db.appointments.countDocuments()
db.services.countDocuments()
```

### Limpeza de Dados
```javascript
// Remover agendamentos cancelados antigos
db.appointments.deleteMany({
  status: "cancelled",
  created_at: {$lt: new Date("2024-01-01")}
})

// Remover usuários inativos sem agendamentos
db.users.deleteMany({
  is_active: false,
  created_at: {$lt: new Date("2023-01-01")}
})
```

## 🔒 Segurança e Boas Práticas

### 1. Senhas Seguras
- Use senhas fortes para usuários do MongoDB
- Ative autenticação no MongoDB: `--auth`

### 2. Backup Regular
```bash
# Configurar backup diário
0 2 * * * mongodump --db agendame_production --out /backup/$(date +%Y%m%d)/
```

### 3. Monitoramento
```bash
# Ver status da conexão
db.runCommand("ping")

# Ver estatísticas do banco
db.stats()

# Ver operações em execução
db.currentOp()
```

## 🌐 Migrando para Outro Servidor

### 1. Exportar Dados
```bash
mongoexport --db agendame_local --collection users --out users.json
mongoexport --db agendame_local --collection appointments --out appointments.json
# ... para cada coleção
```

### 2. Importar em Novo Servidor
```bash
mongoimport --db agendame_novo --collection users --file users.json
mongoimport --db agendame_novo --collection appointments --file appointments.json
# ... para cada coleção
```

### 3. Atualizar Configuração
```bash
# Novo .env
MONGO_URL=mongodb://novo-servidor:27017
DB_NAME=agendame_novo
```

## 🆘 Solução de Problemas

### Erro de Conexão
1. Verifique se o MongoDB está rodando: `sudo systemctl status mongod`
2. Verifique a URL de conexão no `.env`
3. Teste a conexão: `mongo mongodb://sua_url_aqui/`

### Banco Não Encontrado
1. Verifique o nome do banco no `.env`
2. Crie o banco se necessário: `use nome_do_banco`

### Permissões Negadas
1. Verifique usuário e senha
2. Conceda permissões: `db.grantRolesToUser("usuario", ["readWrite"])`

## 📞 Contato

Se precisar de ajuda com a configuração do banco de dados, documente:
1. Tipo de MongoDB que está usando
2. Mensagens de erro (se houver)
3. Configuração atual do `.env`
4. Logs do backend: `tail -f /var/log/supervisor/backend.*.log`