/**
 * 🌐 API Communication Layer
 * Responsável por toda comunicação com o backend Flask
 */

const API_BASE_URL = 'http://localhost:5000';

class MetasAPI {
    constructor() {
        this.requestsInProgress = new Set();
    }
    
    /**
     * 🛠️ Método auxiliar para fazer requisições HTTP
     */
    async makeRequest(url, options = {}) {
        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout

            const response = await fetch(url, {
                ...options,
                headers: {
                    'Content-Type': 'application/json',
                    ...options.headers
                },
                signal: controller.signal
            });

            clearTimeout(timeoutId);

            // Verificar se resposta foi bem-sucedida
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.erro || `HTTP ${response.status}: ${response.statusText}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Erro na requisição:', error);
            
            // Melhor tratamento de erros específicos
            if (error.name === 'AbortError') {
                throw new Error('Requisição expirou. Verifique sua conexão.');
            } else if (error.name === 'TypeError' && error.message.includes('fetch')) {
                throw new Error('Não foi possível conectar com o servidor. Verifique se a API está rodando.');
            }
            
            throw error;
        }
    }

    /**
     * 📋 Listar todas as metas - GET /metas
     */
    async listarMetas() {
        const url = `${API_BASE_URL}/metas`;
        console.log('Buscando metas:', url);
        return await this.makeRequest(url);
    }

    /**
     * 🔍 Buscar meta específica - GET /metas/{id}
     */
    async buscarMeta(id) {
        const url = `${API_BASE_URL}/metas/${id}`;
        console.log('Buscando meta:', id);
        return await this.makeRequest(url);
    }

    /**
     * ➕ Criar nova meta - POST /metas
     */
    async criarMeta(dadosMeta) {
        const requestKey = `CREATE_${JSON.stringify(dadosMeta)}`;
        
        // Prevenir requisições duplicadas
        if (this.requestsInProgress.has(requestKey)) {
            throw new Error('Já existe uma requisição idêntica em andamento');
        }
        
        try {
            this.requestsInProgress.add(requestKey);
            
            const url = `${API_BASE_URL}/metas`;
            console.log('Criando meta:', dadosMeta);
            
            return await this.makeRequest(url, {
                method: 'POST',
                body: JSON.stringify(dadosMeta)
            });
        } finally {
            this.requestsInProgress.delete(requestKey);
        }
    }

    /**
     * ✏️ Atualizar meta existente - PUT /metas/{id}
     */
    async atualizarMeta(id, dadosMeta) {
        const url = `${API_BASE_URL}/metas/${id}`;
        console.log('Atualizando meta:', id, dadosMeta);
        
        return await this.makeRequest(url, {
            method: 'PUT',
            body: JSON.stringify(dadosMeta)
        });
    }

    /**
     * Deletar meta - DELETE /metas/{id}
     */
    async deletarMeta(id) {
        const url = `${API_BASE_URL}/metas/${id}`;
        console.log('Deletando meta:', id);
        
        return await this.makeRequest(url, {
            method: 'DELETE'
        });
    }

    /**
     * Marcar meta como concluída (atalho para update)
     */
    async concluirMeta(id) {
        const requestKey = `COMPLETE_${id}`;
        
        // Prevenir requisições duplicadas
        if (this.requestsInProgress.has(requestKey)) {
            throw new Error('Já existe uma requisição de conclusão para esta meta');
        }
        
        try {
            this.requestsInProgress.add(requestKey);
            console.log('Marcando meta como concluída:', id);
            return await this.atualizarMeta(id, { status: 'concluida' });
        } finally {
            this.requestsInProgress.delete(requestKey);
        }
    }

    /**
     * 🔄 Verificar se API está funcionando - GET /health
     */
    async verificarConexao() {
        try {
            const url = `${API_BASE_URL}/health`;
            const response = await this.makeRequest(url);
            console.log('API conectada:', response);
            return true;
        } catch (error) {
            console.error('API desconectada:', error);
            return false;
        }
    }
}

// Instância global da API
const metasAPI = new MetasAPI();

// Teste de conexão quando carregar
document.addEventListener('DOMContentLoaded', async () => {
    console.log('Testando conexão com API...');
    const conectado = await metasAPI.verificarConexao();
    
    if (!conectado) {
        console.warn('API não está respondendo. Verifique se o backend está rodando!');
        
        // Mostrar aviso na interface
        const aviso = document.createElement('div');
        aviso.className = 'notification error';
        aviso.innerHTML = `
            <span class="notification-message">
                Não foi possível conectar com o servidor. 
                Verifique se o backend está rodando em http://localhost:5000
            </span>
            <button class="notification-close" onclick="this.parentElement.remove()">×</button>
        `;
        document.body.appendChild(aviso);
    } else {
        console.log('Conexão com API estabelecida com sucesso!');
    }
});