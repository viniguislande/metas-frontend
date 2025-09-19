/**
 * Sistema de Metas - Aplicação Principal
 * Gerencia toda a interação do usuário com as metas
 */

class SistemaMetas {
    constructor() {
        this.metas = [];
        this.metaEditando = null;
        this.init();
    }

    /**
     * Initialize application
     */
    async init() {
        console.log('Inicializando Sistema de Metas...');
        
        this.setupEventListeners();
        await this.carregarMetas();
        this.atualizarDashboard();
        
        console.log('Sistema inicializado com sucesso');
    }

    /**
     * Configure event listeners
     */
    setupEventListeners() {
        // Botão Nova Meta
        document.getElementById('btn-nova-meta').addEventListener('click', () => {
            this.abrirModalNovaMeta();
        });

        // Botões do Modal
        document.getElementById('btn-fechar-modal').addEventListener('click', () => {
            this.fecharModal();
        });

        document.getElementById('btn-cancelar').addEventListener('click', () => {
            this.fecharModal();
        });

        // Formulário de Meta
        document.getElementById('form-meta').addEventListener('submit', (e) => {
            e.preventDefault();
            if (this.validarFormulario()) {
                this.salvarMeta();
            }
        });

        // Fechar modal clicando fora
        document.getElementById('modal-meta').addEventListener('click', (e) => {
            if (e.target === e.currentTarget) {
                this.fecharModal();
            }
        });

        // ESC para fechar modal
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.fecharModal();
            }
        });

        console.log('Event listeners configurados');
    }


    /**
     * Carregar metas da API
     */
    async carregarMetas() {
        try {
            this.mostrarLoading(true);
            
            console.log('Carregando metas da API...');
            const response = await metasAPI.listarMetas();
            
            this.metas = response.metas || [];
            console.log(`${this.metas.length} metas carregadas`);
            
            this.renderizarMetas();
            this.atualizarDashboard();
            
        } catch (error) {
            console.error('Erro ao carregar metas:', error);
            this.mostrarErro('Erro ao carregar metas: ' + error.message);
        } finally {
            this.mostrarLoading(false);
        }
    }

    /**
     * Renderizar metas na interface
     */
    renderizarMetas() {
        const container = document.getElementById('metas-container');
        
        if (this.metas.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <h3>Nenhuma meta cadastrada</h3>
                    <p>Que tal criar sua primeira meta?</p>
                    <button class="btn-primary" onclick="sistemaMetas.abrirModalNovaMeta()">
                        Criar Primeira Meta
                    </button>
                </div>
            `;
            return;
        }

        const cardsHTML = this.metas.map(meta => this.criarCardMeta(meta)).join('');
        container.innerHTML = cardsHTML;
        
        console.log(`${this.metas.length} cards renderizados`);
    }

    /**
     * Criar card HTML para uma meta
     */
    criarCardMeta(meta) {
        const statusClass = this.getStatusClass(meta.status);
        const statusText = this.getStatusText(meta.status);
        const corTema = meta.cor_tema || '#3498db';
        
        // Calcular dias restantes se tiver prazo
        let prazoInfo = '';
        if (meta.prazo) {
            const diasRestantes = this.calcularDiasRestantes(meta.prazo);
            const prazoFormatado = this.formatarData(meta.prazo);
            
            if (diasRestantes !== null) {
                if (diasRestantes < 0) {
                    prazoInfo = `<span class="meta-deadline urgente">⚠️ Atrasada ${Math.abs(diasRestantes)} dias</span>`;
                } else if (diasRestantes === 0) {
                    prazoInfo = `<span class="meta-deadline hoje">🎯 Prazo hoje!</span>`;
                } else if (diasRestantes <= 7) {
                    prazoInfo = `<span class="meta-deadline urgente">⏰ ${diasRestantes} dias restantes</span>`;
                } else {
                    prazoInfo = `<span class="meta-deadline">📅 ${prazoFormatado}</span>`;
                }
            }
        }

        // Submetas com checkboxes interativos
        let submetasHTML = '';
        if (meta.submetas) {
            try {
                const submetas = JSON.parse(meta.submetas);
                const concluidas = submetas.filter(s => s.concluida).length;
                const total = submetas.length;
                const progresso = total > 0 ? (concluidas / total) * 100 : 0;
                
                const submetasItems = submetas.map((submeta, index) => {
                    const isChecked = submeta.concluida;
                    const itemClass = isChecked ? 'concluida' : '';
                    
                    return `
                        <div class="submeta-item ${itemClass}">
                            <label class="submeta-checkbox-container">
                                <input type="checkbox" 
                                       class="submeta-checkbox-input" 
                                       ${isChecked ? 'checked' : ''}
                                       onchange="sistemaMetas.toggleSubmeta(${meta.id}, ${index}, this.checked)">
                                <span class="submeta-checkbox-custom"></span>
                            </label>
                            <span class="submeta-texto" onclick="sistemaMetas.toggleSubmeta(${meta.id}, ${index}, !${isChecked})">${submeta.texto}</span>
                        </div>
                    `;
                }).join('');
                
                submetasHTML = `
                    <div class="submetas-container" style="--meta-color: ${corTema}">
                        <div class="submetas-title">
                            📋 Submetas (${concluidas}/${total})
                        </div>
                        ${submetasItems}
                        <div class="progress-container">
                            <div class="progress-bar">
                                <div class="progress-fill" style="width: ${progresso}%"></div>
                            </div>
                        </div>
                    </div>
                `;
            } catch (e) {
                // Se não conseguir fazer parse, ignora
                console.warn('Erro ao parsear submetas:', e);
            }
        }

        return `
            <div class="meta-card" data-meta-id="${meta.id}" style="border-left-color: ${corTema}">
                <div class="meta-header">
                    <span class="meta-status ${statusClass}">${statusText}</span>
                    <h3 class="meta-title">${meta.titulo}</h3>
                </div>
                
                ${meta.descricao ? `<p class="meta-description">${meta.descricao}</p>` : ''}
                
                <div class="meta-info">
                    <span class="meta-category">${meta.categoria || 'geral'}</span>
                    ${prazoInfo}
                </div>
                
                ${submetasHTML}
                
                <div class="meta-actions">
                    ${meta.status !== 'concluida' ? 
                        `<button class="btn-small btn-complete" onclick="sistemaMetas.concluirMeta(${meta.id})">
                            Done
                        </button>` : ''
                    }
                    <button class="btn-small btn-edit" onclick="sistemaMetas.editarMeta(${meta.id})">
                        Edit    
                    </button>
                    <button class="btn-small btn-delete" onclick="sistemaMetas.confirmarExclusao(${meta.id})">
                        Delete
                    </button>
                </div>
            </div>
        `;
    }

    /**
     * Atualizar dashboard com estatísticas
     */
    atualizarDashboard() {
        const total = this.metas.length;
        const pendentes = this.metas.filter(m => m.status === 'pendente').length;
        const concluidas = this.metas.filter(m => m.status === 'concluida').length;

        document.getElementById('total-metas').textContent = total;
        document.getElementById('metas-pendentes').textContent = pendentes;
        document.getElementById('metas-concluidas').textContent = concluidas;
        
        console.log(`Dashboard atualizado: ${total} total, ${pendentes} pendentes, ${concluidas} concluídas`);
    }

    /**
     * ➕ Abrir modal para nova meta
     */
    abrirModalNovaMeta() {
        this.metaEditando = null;
        document.getElementById('modal-title').textContent = 'Nova Meta';
        document.getElementById('form-meta').reset();
        document.getElementById('submetas_input').value = '';
        document.getElementById('modal-meta').style.display = 'flex';
        document.getElementById('titulo').focus();
    }

    /**
     * Editar meta existente
     */
    async editarMeta(id) {
        try {
            console.log('Editando meta:', id);
            
            // Buscar meta específica
            const meta = await metasAPI.buscarMeta(id);
            this.metaEditando = meta;
            
            // Preencher formulário
            document.getElementById('modal-title').textContent = 'Editar Meta';
            document.getElementById('titulo').value = meta.titulo || '';
            document.getElementById('descricao').value = meta.descricao || '';
            document.getElementById('categoria').value = meta.categoria || 'geral';
            document.getElementById('prioridade').value = meta.prioridade || 1;
            document.getElementById('prazo').value = meta.prazo || '';
            document.getElementById('cor_tema').value = meta.cor_tema || '#3498db';
            
            // Preencher submetas para edição
            const submetasTextarea = document.getElementById('submetas_input');
            if (meta.submetas) {
                try {
                    const submetas = JSON.parse(meta.submetas);
                    const submetasTexto = submetas.map(s => s.texto).join('\n');
                    submetasTextarea.value = submetasTexto;
                } catch (e) {
                    submetasTextarea.value = '';
                }
            } else {
                submetasTextarea.value = '';
            }
            
            // Abrir modal
            document.getElementById('modal-meta').style.display = 'flex';
            
        } catch (error) {
            console.error('Erro ao carregar meta para edição:', error);
            this.mostrarErro('Erro ao carregar meta: ' + error.message);
        }
    }

    /**
     * Salvar meta (criar ou atualizar)
     */
    async salvarMeta() {
        try {
            // Desabilitar botão para evitar duplo clique
            const btnSalvar = document.querySelector('.btn-primary');
            if (btnSalvar) {
                btnSalvar.disabled = true;
                btnSalvar.textContent = 'Salvando...';
            }
            
            const formData = new FormData(document.getElementById('form-meta'));
            const dadosMeta = Object.fromEntries(formData.entries());
            
            // Processar submetas
            const submetasInput = dadosMeta.submetas_input;
            if (submetasInput && submetasInput.trim()) {
                const linhas = submetasInput.trim().split('\n');
                const submetas = linhas
                    .filter(linha => linha.trim())
                    .map(linha => ({
                        texto: linha.trim().replace(/^[-\*\+]\s*/, ''), // Remove marcadores
                        concluida: false
                    }));
                
                if (submetas.length > 0) {
                    dadosMeta.submetas = JSON.stringify(submetas);
                }
            }
            
            // Remover campo temporário
            delete dadosMeta.submetas_input;
            
            console.log('Salvando meta:', dadosMeta);
            
            if (this.metaEditando) {
                // Atualizar meta existente
                await metasAPI.atualizarMeta(this.metaEditando.id, dadosMeta);
                console.log('Meta atualizada com sucesso!');
                this.mostrarSucesso('Meta atualizada com sucesso!');
            } else {
                // Criar nova meta
                await metasAPI.criarMeta(dadosMeta);
                console.log('Meta criada com sucesso!');
                this.mostrarSucesso('Meta criada com sucesso!');
            }
            
            this.fecharModal();
            await this.carregarMetas(); // Recarregar lista
            
        } catch (error) {
            console.error('Erro ao salvar meta:', error);
            this.mostrarErro('Erro ao salvar meta: ' + error.message);
        } finally {
            // Reabilitar botão
            const btnSalvar = document.querySelector('.btn-primary');
            if (btnSalvar) {
                btnSalvar.disabled = false;
                btnSalvar.textContent = this.metaEditando ? 'Salvar Alterações' : 'Criar Meta';
            }
        }
    }

    /**
     * ✅ Marcar meta como concluída
     */
    async concluirMeta(id) {
        try {
            // Desabilitar botão para evitar duplo clique
            const btn = document.querySelector(`button[onclick="sistemaMetas.concluirMeta(${id})"]`);
            if (btn) {
                btn.disabled = true;
                btn.textContent = 'Concluindo...';
            }
            
            console.log('Concluindo meta:', id);
            
            const resultado = await metasAPI.concluirMeta(id);
            console.log('API respondeu:', resultado);
            
            await this.carregarMetas();
            console.log('Meta concluída com sucesso!');
            this.mostrarSucesso('Meta concluída com sucesso!');
            
        } catch (error) {
            console.error('Erro ao concluir meta:', error);
            this.mostrarErro('Erro ao concluir meta: ' + error.message);
            
            // Reabilitar botão em caso de erro
            const btn = document.querySelector(`button[onclick="sistemaMetas.concluirMeta(${id})"]`);
            if (btn) {
                btn.disabled = false;
                btn.textContent = 'Concluir';
            }
        }
    }

    /**
     * Confirmar exclusão de meta
     */
    confirmarExclusao(id) {
        const meta = this.metas.find(m => m.id === id);
        const titulo = meta ? meta.titulo : 'esta meta';
        
        if (confirm(`Tem certeza que deseja excluir "${titulo}"?\n\nEsta ação não pode ser desfeita.`)) {
            this.excluirMeta(id);
        }
    }

    /**
     * Excluir meta
     */
    async excluirMeta(id) {
        try {
            console.log('Excluindo meta:', id);
            await metasAPI.deletarMeta(id);
            await this.carregarMetas(); // Recarregar lista
            console.log('Meta excluída!');
            this.mostrarSucesso('Meta excluída com sucesso!');
            
        } catch (error) {
            console.error('Erro ao excluir meta:', error);
            this.mostrarErro('Erro ao excluir meta: ' + error.message);
        }
    }

    /**
     * Toggle submeta (marcar/desmarcar)
     */
    async toggleSubmeta(metaId, submetaIndex, isChecked) {
        try {
            console.log('Toggling submeta:', metaId, submetaIndex, isChecked);
            
            // Buscar meta atual
            const meta = await metasAPI.buscarMeta(metaId);
            if (!meta || !meta.submetas) return;
            
            // Parsear submetas
            const submetas = JSON.parse(meta.submetas);
            if (submetaIndex < 0 || submetaIndex >= submetas.length) return;
            
            // Toggle da submeta específica
            submetas[submetaIndex].concluida = isChecked;
            
            // Verificar se todas estão concluídas para auto-completar
            const todasConcluidas = submetas.every(s => s.concluida);
            const algumaConcluida = submetas.some(s => s.concluida);
            
            // Preparar dados de atualização
            const dadosUpdate = {
                submetas: JSON.stringify(submetas)
            };
            
            // Auto-conclusão: se todas submetas estão completas e a meta não está
            if (todasConcluidas && meta.status !== 'concluida') {
                dadosUpdate.status = 'concluida';
                console.log('Auto-concluindo meta - todas submetas completas!');
                
                // Feedback visual especial
                setTimeout(() => {
                    const card = document.querySelector(`[data-meta-id=\"${metaId}\"]`);
                    if (card) {
                        card.classList.add('auto-completa');
                        setTimeout(() => card.classList.remove('auto-completa'), 500);
                    }
                }, 100);
            }
            
            // Se estava completa mas agora nem todas estão, reativar
            else if (!todasConcluidas && meta.status === 'concluida' && algumaConcluida) {
                dadosUpdate.status = 'pendente';
                console.log('Reativando meta - nem todas submetas completas');
            }
            
            // Atualizar meta
            await metasAPI.atualizarMeta(metaId, dadosUpdate);
            
            // Recarregar para atualizar interface
            await this.carregarMetas();
            
            // Feedback de sucesso
            if (dadosUpdate.status === 'concluida') {
                this.mostrarSucesso('Meta concluída automaticamente! 🎉');
            } else if (dadosUpdate.status === 'pendente') {
                this.mostrarSucesso('Meta reativada!');
            }
            
        } catch (error) {
            console.error('Erro ao toggle submeta:', error);
            this.mostrarErro('Erro ao atualizar submeta: ' + error.message);
        }
    }

    /**
     * Validar formulário antes de salvar
     */
    validarFormulario() {
        const titulo = document.getElementById('titulo').value.trim();
        const prazo = document.getElementById('prazo').value;
        
        // Limpar mensagens de erro anteriores
        document.querySelectorAll('.error-message').forEach(el => el.remove());
        
        let valido = true;
        
        // Validar título
        if (!titulo) {
            this.mostrarErroLocal('titulo', 'Título é obrigatório');
            valido = false;
        } else if (titulo.length < 3) {
            this.mostrarErroLocal('titulo', 'Título deve ter pelo menos 3 caracteres');
            valido = false;
        }
        
        // Validar prazo se preenchido
        if (prazo) {
            const dataPrazo = new Date(prazo);
            const hoje = new Date();
            hoje.setHours(0, 0, 0, 0);
            
            if (dataPrazo < hoje) {
                this.mostrarErroLocal('prazo', 'Prazo não pode ser no passado');
                valido = false;
            }
        }
        
        return valido;
    }
    
    /**
     * Mostrar erro específico do campo
     */
    mostrarErroLocal(campoId, mensagem) {
        const campo = document.getElementById(campoId);
        const erro = document.createElement('div');
        erro.className = 'error-message';
        erro.textContent = mensagem;
        erro.style.color = '#f44336';
        erro.style.fontSize = '0.85rem';
        erro.style.marginTop = '5px';
        
        campo.parentNode.appendChild(erro);
        campo.style.borderColor = '#f44336';
        
        // Remover erro quando usuário começar a digitar
        campo.addEventListener('input', function removerErro() {
            erro.remove();
            campo.style.borderColor = '';
            campo.removeEventListener('input', removerErro);
        });
    }

    /**
     * Fechar modal
     */
    fecharModal() {
        document.getElementById('modal-meta').style.display = 'none';
        this.metaEditando = null;
        
        // Limpar mensagens de erro
        document.querySelectorAll('.error-message').forEach(el => el.remove());
        document.querySelectorAll('input, textarea, select').forEach(el => {
            el.style.borderColor = '';
        });
    }

    /**
     * Mostrar/ocultar loading
     */
    mostrarLoading(mostrar) {
        const loading = document.getElementById('loading');
        loading.style.display = mostrar ? 'block' : 'none';
    }

    /**
     * Mostrar mensagem de erro
     */
    mostrarErro(mensagem) {
        // Verificar se o body está disponível
        if (!document.body) {
            console.error('Body não está disponível para adicionar notificação');
            return;
        }
        
        // Criar notification mais elegante
        const notification = document.createElement('div');
        notification.className = 'notification error';
        notification.innerHTML = `
            <span class="notification-icon">❌</span>
            <span class="notification-message">${mensagem}</span>
            <button class="notification-close" onclick="this.parentElement.remove()">×</button>
        `;
        
        // Aplicar estilos essenciais de posicionamento e visuais
        notification.style.position = 'fixed';
        notification.style.top = '20px';
        notification.style.right = '20px';
        notification.style.zIndex = '10000';
        notification.style.display = 'flex';
        notification.style.background = 'rgba(244, 67, 54, 0.9)';
        notification.style.color = 'white';
        notification.style.borderLeft = '4px solid #f44336';
        notification.style.padding = '15px 20px';
        notification.style.borderRadius = '8px';
        notification.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)';
        notification.style.maxWidth = '400px';
        notification.style.alignItems = 'center';
        notification.style.gap = '10px';
        
        // Adicionar ao DOM
        document.body.appendChild(notification);
        
        // Auto-remover após 5 segundos
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 5000);
    }
    
    /**
     * Mostrar mensagem de sucesso
     */
    mostrarSucesso(mensagem) {
        // Verificar se o body está disponível
        if (!document.body) {
            console.error('Body não está disponível para adicionar notificação');
            return;
        }
        
        const notification = document.createElement('div');
        notification.className = 'notification success';
        notification.innerHTML = `
            <span class="notification-icon">✅</span>
            <span class="notification-message">${mensagem}</span>
            <button class="notification-close" onclick="this.parentElement.remove()">×</button>
        `;
        
        // Aplicar estilos essenciais de posicionamento e visuais
        notification.style.position = 'fixed';
        notification.style.top = '20px';
        notification.style.right = '20px';
        notification.style.zIndex = '10000';
        notification.style.display = 'flex';
        notification.style.background = 'rgba(76, 175, 80, 0.9)';
        notification.style.color = 'white';
        notification.style.borderLeft = '4px solid #4CAF50';
        notification.style.padding = '15px 20px';
        notification.style.borderRadius = '8px';
        notification.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)';
        notification.style.maxWidth = '400px';
        notification.style.alignItems = 'center';
        notification.style.gap = '10px';
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 3000);
    }

    /**
     * Funções auxiliares
     */
    getStatusClass(status) {
        const classes = {
            'pendente': 'status-pendente',
            'concluida': 'status-concluida',
            'atrasada': 'status-atrasada'
        };
        return classes[status] || 'status-pendente';
    }

    getStatusText(status) {
        const textos = {
            'pendente': 'Pendente',
            'concluida': 'Concluída',
            'atrasada': 'Atrasada'
        };
        return textos[status] || 'Pendente';
    }

    formatarData(dataISO) {
        if (!dataISO) return '';
        try {
            return new Date(dataISO + 'T00:00:00').toLocaleDateString('pt-BR');
        } catch (e) {
            return dataISO;
        }
    }

    calcularDiasRestantes(prazo) {
        if (!prazo) return null;
        try {
            const hoje = new Date();
            const dataPrazo = new Date(prazo + 'T00:00:00');
            const diffTime = dataPrazo - hoje;
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            return diffDays;
        } catch (e) {
            return null;
        }
    }
}

// Instância global
let sistemaMetas;

// Inicializar quando DOM carregar
document.addEventListener('DOMContentLoaded', () => {
    sistemaMetas = new SistemaMetas();
});