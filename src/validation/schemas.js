// Schemas de validação para as APIs
// Documenta campos obrigatórios e formatos esperados

const USER_SCHEMAS = {
  // Registro de usuário
  REGISTER: {
    required: ['name', 'email', 'password'],
    optional: ['role', 'ong_id'],
    fields: {
      name: {
        type: 'string',
        minLength: 2,
        maxLength: 255,
        description: 'Nome completo do usuário'
      },
      email: {
        type: 'string',
        format: 'email',
        description: 'Email único do usuário'
      },
      password: {
        type: 'string',
        minLength: 6,
        description: 'Senha (mínimo 6 caracteres)'
      },
      role: {
        type: 'string',
        enum: ['super_admin', 'admin', 'ong_admin'],
        default: 'admin',
        description: 'Função do usuário no sistema'
      },
      ong_id: {
        type: 'integer',
        requiredIf: ['role', ['admin', 'ong_admin']],
        description: 'ID da ONG (obrigatório para admin e ong_admin)'
      }
    },
    examples: {
      super_admin: {
        name: 'Admin Master',
        email: 'admin@voluntariado.com',
        password: 'admin123',
        role: 'super_admin'
      },
      admin: {
        name: 'Admin ONG',
        email: 'admin@ong.com',
        password: 'admin123',
        role: 'admin',
        ong_id: 1
      },
      ong_admin: {
        name: 'Responsável ONG',
        email: 'responsavel@ong.com',
        password: 'ong123',
        role: 'ong_admin',
        ong_id: 1
      }
    }
  },

  // Login de usuário
  LOGIN: {
    required: ['email', 'password'],
    fields: {
      email: {
        type: 'string',
        format: 'email',
        description: 'Email do usuário'
      },
      password: {
        type: 'string',
        description: 'Senha do usuário'
      }
    },
    example: {
      email: 'admin@voluntariado.com',
      password: 'admin123'
    }
  }
};

const VOLUNTEER_SCHEMAS = {
  CREATE: {
    required: ['name', 'email', 'ong_id'],
    optional: ['phone', 'birth_date', 'skills', 'interests'],
    fields: {
      name: {
        type: 'string',
        minLength: 2,
        maxLength: 255,
        description: 'Nome completo do voluntário'
      },
      email: {
        type: 'string',
        format: 'email',
        description: 'Email do voluntário'
      },
      phone: {
        type: 'string',
        maxLength: 20,
        description: 'Telefone (opcional)'
      },
      birth_date: {
        type: 'date',
        description: 'Data de nascimento (YYYY-MM-DD)'
      },
      skills: {
        type: 'array',
        items: 'string',
        description: 'Lista de habilidades do voluntário'
      },
      interests: {
        type: 'array',
        items: 'string',
        description: 'Áreas de interesse'
      },
      ong_id: {
        type: 'integer',
        description: 'ID da ONG vinculada'
      }
    },
    example: {
      name: 'João Voluntário',
      email: 'joao@email.com',
      phone: '11999999999',
      birth_date: '1990-01-01',
      skills: ['marketing', 'eventos'],
      interests: ['educação', 'meio ambiente'],
      ong_id: 1
    }
  }
};

const ONG_SCHEMAS = {
  CREATE: {
    required: ['name', 'email', 'cnpj'],
    optional: ['phone', 'address', 'description', 'responsible_name'],
    fields: {
      name: {
        type: 'string',
        minLength: 2,
        maxLength: 255,
        description: 'Nome da ONG'
      },
      email: {
        type: 'string',
        format: 'email',
        description: 'Email da ONG'
      },
      phone: {
        type: 'string',
        maxLength: 20,
        description: 'Telefone da ONG'
      },
      address: {
        type: 'text',
        description: 'Endereço completo'
      },
      description: {
        type: 'text',
        description: 'Descrição da ONG'
      },
      cnpj: {
        type: 'string',
        minLength: 14,
        maxLength: 20,
        description: 'CNPJ da ONG'
      },
      responsible_name: {
        type: 'string',
        maxLength: 255,
        description: 'Nome do responsável'
      }
    },
    example: {
      name: 'ONG Exemplo',
      email: 'contato@ong.com',
      phone: '11999999999',
      address: 'Rua das Flores, 123',
      description: 'ONG dedicada à educação',
      cnpj: '12345678901234',
      responsible_name: 'Maria Silva'
    }
  }
};

const EVENT_SCHEMAS = {
  CREATE: {
    required: ['title', 'date', 'ong_id'],
    optional: ['description', 'location', 'max_volunteers', 'skills_required'],
    fields: {
      title: {
        type: 'string',
        minLength: 2,
        maxLength: 255,
        description: 'Título do evento'
      },
      description: {
        type: 'text',
        description: 'Descrição detalhada do evento'
      },
      date: {
        type: 'datetime',
        description: 'Data e hora do evento (YYYY-MM-DD HH:MM:SS)'
      },
      location: {
        type: 'string',
        maxLength: 255,
        description: 'Local do evento'
      },
      max_volunteers: {
        type: 'integer',
        minimum: 1,
        description: 'Número máximo de voluntários'
      },
      skills_required: {
        type: 'array',
        items: 'string',
        description: 'Habilidades requeridas'
      },
      ong_id: {
        type: 'integer',
        description: 'ID da ONG organizadora'
      }
    },
    example: {
      title: 'Dia de Limpeza na Praia',
      description: 'Evento para limpar a praia e conscientizar sobre meio ambiente',
      date: '2024-02-15 09:00:00',
      location: 'Praia do Centro',
      max_volunteers: 50,
      skills_required: ['organização', 'comunicação'],
      ong_id: 1
    }
  }
};

// Helper function para validação
const validateSchema = (data, schema) => {
  const errors = [];
  
  // Verificar campos obrigatórios
  schema.required.forEach(field => {
    if (!data[field]) {
      errors.push(`${field} is required`);
    }
  });
  
  // Verificar campos condicionais
  if (schema.fields) {
    Object.entries(schema.fields).forEach(([field, rules]) => {
      if (rules.requiredIf && rules.requiredIf[1].includes(data[rules.requiredIf[0]])) {
        if (!data[field]) {
          errors.push(`${field} is required when ${rules.requiredIf[0]} is ${rules.requiredIf[1].join(' or ')}`);
        }
      }
    });
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

module.exports = {
  USER_SCHEMAS,
  VOLUNTEER_SCHEMAS,
  ONG_SCHEMAS,
  EVENT_SCHEMAS,
  validateSchema
};
