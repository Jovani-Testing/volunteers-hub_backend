// Mensagens de erro centralizadas
// Padroniza todas as respostas de erro da API

const ERROR_MESSAGES = {
  // Autenticação
  AUTH: {
    INVALID_CREDENTIALS: 'Email ou senha inválidos',
    TOKEN_NOT_PROVIDED: 'Token não fornecido',
    INVALID_TOKEN: 'Token inválido ou expirado',
    USER_NOT_FOUND: 'Usuário não encontrado',
    USER_ALREADY_EXISTS: 'Usuário já existe',
    ACCESS_DENIED: 'Acesso negado',
    INSUFFICIENT_PERMISSIONS: 'Permissões insuficientes',
    UNAUTHENTICATED: 'Usuário não autenticado'
  },

  // Validação
  VALIDATION: {
    REQUIRED_FIELD: (field) => `O campo ${field} é obrigatório`,
    INVALID_EMAIL: 'Email inválido',
    INVALID_FORMAT: (field) => `Formato inválido para o campo ${field}`,
    MIN_LENGTH: (field, min) => `${field} deve ter no mínimo ${min} caracteres`,
    MAX_LENGTH: (field, max) => `${field} deve ter no máximo ${max} caracteres`,
    INVALID_ENUM: (field, values) => `${field} deve ser um dos seguintes valores: ${values.join(', ')}`,
    CONDITIONAL_REQUIRED: (field, condition) => `${field} é obrigatório quando ${condition}`
  },

  // Usuários
  USER: {
    ONG_ID_REQUIRED: 'ONG ID é obrigatório para admin e ong_admin',
    CREATION_FAILED: 'Falha ao criar usuário',
    UPDATE_FAILED: 'Falha ao atualizar usuário',
    DELETE_FAILED: 'Falha ao excluir usuário'
  },

  // ONGs
  ONG: {
    NOT_FOUND: 'ONG não encontrada',
    CNPJ_ALREADY_EXISTS: 'CNPJ já cadastrado',
    EMAIL_ALREADY_EXISTS: 'Email da ONG já cadastrado',
    CREATION_FAILED: 'Falha ao criar ONG',
    UPDATE_FAILED: 'Falha ao atualizar ONG',
    DELETE_FAILED: 'Falha ao excluir ONG'
  },

  // Voluntários
  VOLUNTEER: {
    NOT_FOUND: 'Voluntário não encontrado',
    EMAIL_ALREADY_EXISTS: 'Email do voluntário já cadastrado',
    CREATION_FAILED: 'Falha ao criar voluntário',
    UPDATE_FAILED: 'Falha ao atualizar voluntário',
    DELETE_FAILED: 'Falha ao excluir voluntário',
    INVALID_STATUS: 'Status inválido para voluntário'
  },

  // Eventos
  EVENT: {
    NOT_FOUND: 'Evento não encontrado',
    PAST_DATE: 'Data do evento não pode ser no passado',
    INVALID_STATUS: 'Status inválido para evento',
    CREATION_FAILED: 'Falha ao criar evento',
    UPDATE_FAILED: 'Falha ao atualizar evento',
    DELETE_FAILED: 'Falha ao excluir evento',
    ALREADY_FULL: 'Evento já atingiu o número máximo de voluntários',
    REGISTRATION_CLOSED: 'Inscrições para este evento estão encerradas'
  },

  // Registros em Eventos
  REGISTRATION: {
    ALREADY_REGISTERED: 'Voluntário já está inscrito neste evento',
    NOT_FOUND: 'Inscrição não encontrada',
    INVALID_STATUS: 'Status inválido para inscrição',
    CREATION_FAILED: 'Falha ao realizar inscrição',
    UPDATE_FAILED: 'Falha ao atualizar inscrição',
    CANCEL_FAILED: 'Falha ao cancelar inscrição'
  },

  // Relatórios
  REPORT: {
    GENERATION_FAILED: 'Falha ao gerar relatório',
    INVALID_DATE_RANGE: 'Período de datas inválido',
    INVALID_FILTERS: 'Filtros inválidos'
  },

  // Banco de Dados
  DATABASE: {
    CONNECTION_FAILED: 'Falha na conexão com o banco de dados',
    QUERY_FAILED: 'Erro ao executar consulta no banco de dados',
    TRANSACTION_FAILED: 'Falha na transação do banco de dados',
    FOREIGN_KEY_VIOLATION: 'Referência inválida - ONG não encontrada',
    UNIQUE_VIOLATION: 'Registro já existe',
    NOT_NULL_VIOLATION: 'Campo obrigatório não informado',
    CHECK_VIOLATION: 'Valor inválido para o campo'
  },

  // Servidor
  SERVER: {
    INTERNAL_ERROR: 'Erro interno do servidor',
    NOT_FOUND: 'Recurso não encontrado',
    METHOD_NOT_ALLOWED: 'Método não permitido',
    RATE_LIMIT_EXCEEDED: 'Limite de requisições excedido',
    MAINTENANCE: 'Sistema em manutenção'
  }
};

// Helper para formatar mensagens de erro
const formatErrorMessage = (key, params = {}) => {
  const message = getErrorMessage(key);
  
  if (typeof message === 'function') {
    return message(params);
  }
  
  return message;
};

// Função para obter mensagem de erro
const getErrorMessage = (key) => {
  const keys = key.split('.');
  let message = ERROR_MESSAGES;
  
  for (const k of keys) {
    message = message?.[k];
  }
  
  return message || ERROR_MESSAGES.SERVER.INTERNAL_ERROR;
};

// Resposta de erro padrão
const createErrorResponse = (res, errorKey, statusCode = 400, details = null, data = null) => {
  const response = {
    error: formatErrorMessage(errorKey),
    errorKey,
    timestamp: new Date().toISOString()
  };
  
  if (details) {
    response.details = details;
  }
  
  if (data) {
    response.data = data;
  }
  
  return res.status(statusCode).json(response);
};

// Helper function para validação
const createValidationResponse = (res, errors, schema = null) => {
  return createErrorResponse(res, 'VALIDATION.FAILED', 400, {
    validationErrors: errors
  }, { schema });
};

// Helper para tratar erros de banco de dados
const handleDatabaseError = (error) => {
  if (error.code) {
    switch (error.code) {
      case '23503': // Foreign key violation
        return 'DATABASE.FOREIGN_KEY_VIOLATION';
      case '23505': // Unique violation
        return 'DATABASE.UNIQUE_VIOLATION';
      case '23502': // Not null violation
        return 'DATABASE.NOT_NULL_VIOLATION';
      case '23514': // Check violation
        return 'DATABASE.CHECK_VIOLATION';
      default:
        return 'DATABASE.QUERY_FAILED';
    }
  }
  return 'SERVER.INTERNAL_ERROR';
};

module.exports = {
  ERROR_MESSAGES,
  formatErrorMessage,
  createErrorResponse,
  createValidationResponse,
  handleDatabaseError
};
