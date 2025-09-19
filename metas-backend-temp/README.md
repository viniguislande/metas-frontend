# 🎯 Sistema de Metas - Backend

API REST para gerenciamento de metas com submetas e progresso automático.

## 🚀 Tecnologias

- **Python 3.13** - Linguagem de programação
- **Flask** - Framework web
- **SQLite** - Banco de dados
- **Flask-CORS** - CORS habilitado
- **Flask-RESTX** - Documentação automática com Swagger

## 📦 Instalação

```bash
# Clonar repositório
git clone https://github.com/viniguislande/metas-backend.git
cd metas-backend

# Criar ambiente virtual
python -m venv venv

# Ativar ambiente virtual
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# Instalar dependências
pip install -r requirements.txt

# Executar aplicação
python app.py
```

## 🌐 Endpoints

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| `GET` | `/` | Documentação da API |
| `GET` | `/docs/` | Swagger UI |
| `GET` | `/health` | Status da API |
| `GET` | `/metas` | Listar todas as metas |
| `POST` | `/metas` | Criar nova meta |
| `GET` | `/metas/{id}` | Buscar meta específica |
| `PUT` | `/metas/{id}` | Atualizar meta |
| `DELETE` | `/metas/{id}` | Deletar meta |

## 📡 Acesso

- **API:** http://localhost:5000
- **Documentação Swagger:** http://localhost:5000/docs/
- **Health Check:** http://localhost:5000/health

## 🔧 Funcionalidades

- ✅ **CRUD completo** de metas
- ✅ **Sistema de submetas** com JSON
- ✅ **Auto-conclusão** baseada nas submetas
- ✅ **Categorias e prioridades**
- ✅ **Prazos e cores personalizadas**
- ✅ **Documentação automática** com Swagger
- ✅ **CORS habilitado** para frontend

## 📊 Estrutura do Banco

```sql
CREATE TABLE metas (
    id INTEGER PRIMARY KEY,
    titulo TEXT NOT NULL,
    descricao TEXT,
    categoria TEXT,
    prazo DATE,
    status TEXT DEFAULT 'pendente',
    prioridade INTEGER DEFAULT 1,
    cor_tema TEXT DEFAULT '#3498DB',
    submetas TEXT,
    data_criacao DATETIME,
    data_atualizacao DATETIME
);
```

## 🛠️ Desenvolvimento

### Executar em modo debug:
```bash
export FLASK_DEBUG=1  # Linux/Mac
set FLASK_DEBUG=1     # Windows
python app.py
```

### Logs:
- Logs da API são salvos em `metas_api.log`
- Debug habilitado por padrão

## 📋 Dependências

```
Flask==3.1.2
Flask-CORS==6.0.1
Flask-RESTX==1.3.0
```

## 🔗 Integração com Frontend

Este backend foi desenvolvido para funcionar com o frontend disponível em:
https://github.com/viniguislande/metas-frontend

## 👨‍💻 Autor

**Vinicius Guislande** - Desenvolvimento Full Stack Básico

---

⭐ Se este projeto te ajudou, considere dar uma estrela!
