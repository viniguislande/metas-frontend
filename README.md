# 🎯 Sistema de Metas PUC

Sistema completo de gerenciamento de metas com backend Flask e frontend HTML/CSS/JavaScript.

## ✨ Funcionalidades

- **Gestão de Metas**: Criar, editar, excluir e marcar metas como concluídas
- **Sistema de Submetas**: Metas podem ter submetas com checkboxes interativos
- **Barra de Progresso**: Visualização automática do progresso baseado nas submetas
- **Auto-conclusão**: Meta é marcada como concluída automaticamente quando todas as submetas são completadas
- **Dashboard**: Visão geral das metas com estatísticas
- **Responsivo**: Funciona perfeitamente em desktop e mobile

## 🚀 Tecnologias

### Backend
- **Python 3.13**
- **Flask** - Framework web
- **SQLAlchemy** - ORM para banco de dados
- **SQLite** - Banco de dados

### Frontend
- **HTML5** - Estrutura
- **CSS3** - Estilização responsiva
- **JavaScript ES6+** - Funcionalidades interativas
- **Vanilla JS** - Sem frameworks externos

## 📁 Estrutura do Projeto

```
sistema-metas-puc/
├── metas-backend/          # Backend Flask
│   ├── app.py             # Aplicação principal
│   ├── database.py        # Configuração do banco
│   ├── models/            # Modelos de dados
│   ├── routes/            # Rotas da API
│   └── requirements.txt   # Dependências Python
├── metas-frontend/         # Frontend
│   ├── index.html         # Página principal
│   ├── css/               # Estilos
│   ├── js/                # JavaScript
│   └── assets/            # Recursos estáticos
└── README.md              # Este arquivo
```

## 🛠️ Instalação e Uso

### Pré-requisitos
- Python 3.13+
- Git

### 1. Clone o repositório
```bash
git clone <URL_DO_SEU_REPOSITORIO>
cd sistema-metas-puc
```

### 2. Configure o Backend
```bash
cd metas-backend
python -m venv venv
source venv/Scripts/activate  # Windows
pip install -r requirements.txt
python app.py
```

### 3. Configure o Frontend
```bash
cd metas-frontend
python -m http.server 8000
```

### 4. Acesse a aplicação
- **Backend API**: http://localhost:5000
- **Frontend**: http://localhost:8000

## 📱 Funcionalidades Principais

### Sistema de Submetas
- ✅ Checkboxes interativos para cada submeta
- 📊 Barra de progresso visual
- 🎯 Auto-conclusão da meta principal
- 🎨 Interface responsiva para mobile e desktop

### Gestão de Metas
- ➕ Criar novas metas
- ✏️ Editar metas existentes
- 🗑️ Excluir metas
- ✅ Marcar como concluída
- 📅 Definir prazos e prioridades

## 🔧 API Endpoints

- `GET /metas` - Listar todas as metas
- `POST /metas` - Criar nova meta
- `GET /metas/<id>` - Buscar meta específica
- `PUT /metas/<id>` - Atualizar meta
- `DELETE /metas/<id>` - Excluir meta
- `GET /health` - Status da API

## 🎨 Design

- **Cores**: Paleta baseada na marca (#a71c1c)
- **Tipografia**: Fontes Inter e Anton
- **Layout**: Grid responsivo com cards
- **Animações**: Transições suaves e feedback visual

## 📱 Responsividade

- **Desktop**: Layout em grid com múltiplas colunas
- **Mobile**: Layout em coluna única otimizado para toque
- **Breakpoints**: 768px e 480px

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes.

## 👨‍💻 Autor

**Vinicius** - Desenvolvimento Full Stack Básico

---

⭐ Se este projeto te ajudou, considere dar uma estrela!
