const express = require('express');
const app = express();

app.use(express.json());

// ============================================================================
// "BANCO DE DADOS" EM MEMÓRIA
// ============================================================================
const filmes = [
    { id: 1, titulo: "Vingadores", classificacao: 12 },
    { id: 2, titulo: "Coringa", classificacao: 18 }
];

const assentosOcupados = [10, 15, 20];

// ============================================================================
// EXCEÇÕES PERSONALIZADAS
// ============================================================================
class IdadeInsuficienteException extends Error {
    constructor(mensagem) {
        super(mensagem);
        this.name = "IdadeInsuficienteException";
    }
}

class AssentoOcupadoException extends Error {
    constructor(mensagem) {
        super(mensagem);
        this.name = "AssentoOcupadoException";
    }
}

class NegocioException extends Error {
    constructor(mensagem) {
        super(mensagem);
        this.name = "NegocioException";
    }
}

// ============================================================================
// ROTA DE RESERVA (DTO + VALIDAÇÕES + REGRAS)
// ============================================================================
app.post('/reservas', (req, res, next) => {
    try {
        // DTO → Extração de dados da requisição
        const { filmeId, assento, idadeEspectador } = req.body;

        // VALIDAÇÃO SINTÁTICA
        if (filmeId === undefined || assento === undefined || idadeEspectador === undefined) {
            throw new NegocioException("Campos obrigatórios: filmeId, assento e idadeEspectador.");
        }

        // VALIDAÇÃO SEMÂNTICA
        if (typeof idadeEspectador !== 'number' || idadeEspectador <= 0) {
            throw new NegocioException("Idade deve ser um número válido.");
        }

        // REGRA: Filme existe?
        const filme = filmes.find(f => f.id === filmeId);
        if (!filme) {
            throw new NegocioException("Filme não encontrado.");
        }

        // REGRA: Classificação indicativa (CORRIGIDO: Uso de crases)
        if (idadeEspectador < filme.classificacao) {
            throw new IdadeInsuficienteException(
                `Idade insuficiente. Permitido apenas para maiores de ${filme.classificacao} anos.`
            );
        }

        // REGRA: Assento disponível (CORRIGIDO: Uso de crases)
        if (assentosOcupados.includes(assento)) {
            throw new AssentoOcupadoException(
                `O assento ${assento} já está ocupado.`
            );
        }

        // SUCESSO → reserva
        assentosOcupados.push(assento);

        res.status(201).json({
            mensagem: "Reserva realizada com sucesso!",
            dados: {
                filme: filme.titulo,
                assento: assento
            }
        });

    } catch (erro) {
        next(erro);
    }
});

// ============================================================================
// HANDLER GLOBAL DE ERROS
// ============================================================================
app.use((err, req, res, next) => {

    if (
        err instanceof IdadeInsuficienteException ||
        err instanceof AssentoOcupadoException ||
        err instanceof NegocioException
    ) {
        return res.status(400).json({
            erro: "Falha na reserva",
            tipo: err.name,
            mensagem: err.message
        });
    }

    console.error("Erro interno:", err.stack);

    return res.status(500).json({
        erro: "Erro interno",
        mensagem: "Algo deu errado no servidor."
    });
});

// ============================================================================
// SERVIDOR
// ============================================================================
const PORT = 3000;

app.listen(PORT, () => {
    // CORRIGIDO: Uso de crases no log
    console.log(`Servidor rodando na porta ${PORT}`);
});