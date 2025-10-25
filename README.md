# Sistema de Pagamentos - Colmeia.io

API RESTful para gerenciamento de clientes e cobranças com suporte a múltiplos métodos de pagamento (PIX, Cartão de Crédito e Boleto).

## 🚀 Tecnologias

- **Node.js** - Runtime JavaScript
- **TypeScript** - Superset tipado do JavaScript
- **Fastify** - Framework web de alta performance
- **Drizzle ORM** - ORM TypeScript-first para PostgreSQL
- **Zod** - Validação de schemas com inferência de tipos
- **PostgreSQL** - Banco de dados relacional
- **Docker & Docker Compose** - Containerização

## 📋 Pré-requisitos

### Para rodar com Docker:

- Docker (versão 20.10+)
- Docker Compose (versão 2.0+)

### Para rodar sem Docker:

- Node.js (versão 18+)
- PostgreSQL (versão 15+)
- npm ou yarn

## 🔧 Configuração

### 1. Clone o repositório

```bash
git clone git@github.com:allancssio1/colmeia-io.git
cd colmeia-io
```

### 2. Configure as variáveis de ambiente

Copie o arquivo `.env.exemple` para `.env`:

```bash
cp .env.exemple .env
```

Edite o arquivo `.env` com suas configurações:

```env
# Database
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/colmeia_db"

# Para Docker, use o nome do serviço:
# DATABASE_URL="postgresql://postgres:postgres@colmeia_db:5432/colmeia_db"

# Variáveis do Docker Compose
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=colmeia_db

```

## 🐳 Executando com Docker

### 1. Construir e iniciar os containers

```bash
docker-compose up -d
```

Este comando irá:

- Criar e iniciar o container do PostgreSQL
- Criar e iniciar o container da aplicação
- Aplicar as migrações do banco de dados automaticamente

### 2. Verificar os logs

```bash
# Ver logs de todos os serviços
docker-compose logs -f

# Ver logs apenas da aplicação
docker-compose logs -f app

# Ver logs apenas do banco
docker-compose logs -f colmeia_db
```

### 3. Parar os containers

```bash
docker-compose down
```

### 4. Parar e remover volumes (apaga os dados do banco)

```bash
docker-compose down -v
```

A aplicação estará disponível em: **http://localhost:3333**

## 💻 Executando sem Docker

### 1. Instalar dependências

```bash
npm install
```

### 2. Configurar banco de dados PostgreSQL

Certifique-se de que o PostgreSQL está rodando e crie o banco de dados:

```sql
CREATE DATABASE colmeia_db;
```

### 3. Aplicar migrações

```bash
npm run db:migrate
```

### 4. Executar em modo de desenvolvimento

```bash
npm run dev
```

A aplicação estará disponível em: **http://localhost:3333**

### 5. Build para produção

```bash
# Compilar TypeScript
npm run build

# Executar versão compilada
npm start
```

## 📚 Scripts Disponíveis

```bash
npm run dev          # Inicia em modo desenvolvimento com hot reload
npm run build        # Compila TypeScript para JavaScript
npm start            # Executa versão de produção
npm run db:generate  # Gera novas migrações do Drizzle
npm run db:migrate   # Aplica migrações no banco de dados
npm run db:studio    # Abre Drizzle Studio (interface visual do banco)
npm run db:seed      # Popula banco com dados de exemplo
npm test             # Executa testes
```

## 🔗 Endpoints da API

### Health Check

#### GET `/health`

Verifica se a API está funcionando.

**Resposta:**

```json
{
  "status": "OK"
}
```

---

## 👥 Customers (Clientes)

### POST `/customers`

Cria um novo cliente.

**Request Body:**

```json
{
  "name": "João Silva",
  "email": "joao@example.com",
  "document": "12345678901",
  "phone": "+5511999999999"
}
```

**Validações:**

- `name`: mínimo 3, máximo 200 caracteres
- `email`: formato válido, será convertido para lowercase, deve ser único
- `document`: CPF (11 dígitos) ou CNPJ (14 dígitos), deve ser único
- `phone`: formato brasileiro `+55XXXXXXXXXXX` (10 ou 11 dígitos)

**Resposta (201 Created):**

```json
{
  "id": "123e4567-e89b-12d3-a456-426614174000",
  "name": "João Silva",
  "email": "joao@example.com",
  "document": "12345678901",
  "phone": "+5511999999999",
  "address": "",
  "city": "",
  "state": "",
  "zip": "",
  "createdAt": "2025-10-23T10:00:00.000Z",
  "updatedAt": "2025-10-23T10:00:00.000Z"
}
```

**Erros Possíveis:**

- `400` - Erro de validação
- `409` - Cliente já existe com este email ou document

---

### GET `/customers`

Lista todos os clientes.

**Resposta (200 OK):**

```json
[
  {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "name": "João Silva",
    "email": "joao@example.com",
    "document": "12345678901",
    "phone": "+5511999999999",
    "createdAt": "2025-10-23T10:00:00.000Z",
    "updatedAt": "2025-10-23T10:00:00.000Z"
  }
]
```

---

### GET `/customers/:id`

Busca um cliente por ID.

**Parâmetros:**

- `id` (UUID): ID do cliente

**Resposta (200 OK):**

```json
{
  "id": "123e4567-e89b-12d3-a456-426614174000",
  "name": "João Silva",
  "email": "joao@example.com",
  "document": "12345678901",
  "phone": "+5511999999999",
  "createdAt": "2025-10-23T10:00:00.000Z",
  "updatedAt": "2025-10-23T10:00:00.000Z"
}
```

**Erros Possíveis:**

- `404` - Cliente não encontrado

---

### PATCH `/customers/:id`

Atualiza um cliente existente.

**Parâmetros:**

- `id` (UUID): ID do cliente

**Request Body (todos os campos são opcionais):**

```json
{
  "name": "João Silva Santos",
  "email": "joao.novo@example.com",
  "phone": "+5511988888888"
}
```

**Nota:** Não é permitido alterar o campo `document`.

**Resposta (200 OK):**

```json
{
  "id": "123e4567-e89b-12d3-a456-426614174000",
  "name": "João Silva Santos",
  "email": "joao.novo@example.com",
  "phone": "+5511988888888",
  "document": "12345678901",
  "createdAt": "2025-10-23T10:00:00.000Z",
  "updatedAt": "2025-10-23T10:30:00.000Z"
}
```

**Erros Possíveis:**

- `400` - Erro de validação
- `404` - Cliente não encontrado
- `409` - Email já está em uso por outro cliente

---

### DELETE `/customers/:id`

Remove um cliente.

**Parâmetros:**

- `id` (UUID): ID do cliente

**Resposta (204 No Content)**

**Erros Possíveis:**

- `404` - Cliente não encontrado

---

## 💳 Charges (Cobranças)

### POST `/charges`

Cria uma nova cobrança.

**Headers:**

- `Idempotency-Key` (opcional): Chave única para evitar cobranças duplicadas

**Request Body - PIX:**

```json
{
  "customerId": "123e4567-e89b-12d3-a456-426614174000",
  "amount": 100.5,
  "currency": "BRL",
  "paymentMethod": "PIX",
  "pixData": {
    "expiresInMinutes": 30
  }
}
```

**Request Body - Cartão de Crédito:**

```json
{
  "customerId": "123e4567-e89b-12d3-a456-426614174000",
  "amount": 500.0,
  "currency": "BRL",
  "paymentMethod": "CREDIT_CARD",
  "creditCardData": {
    "installments": 3,
    "cardBrand": "Visa",
    "lastFourDigits": "1234"
  }
}
```

**Request Body - Boleto:**

```json
{
  "customerId": "123e4567-e89b-12d3-a456-426614174000",
  "amount": 250.0,
  "currency": "BRL",
  "paymentMethod": "BOLETO",
  "boletoData": {
    "dueDate": "2025-11-30"
  }
}
```

**Validações:**

- `customerId`: deve ser um UUID válido de cliente existente
- `amount`: deve ser positivo, máximo 999999.99
- `currency`: padrão "BRL"
- `paymentMethod`: PIX, CREDIT_CARD ou BOLETO
- **PIX:**
  - `expiresInMinutes`: 1-1440 (padrão: 30)
- **CREDIT_CARD:**
  - `installments`: 1-12
  - `lastFourDigits`: exatamente 4 dígitos
  - `cardBrand`: obrigatório
- **BOLETO:**
  - `dueDate`: deve ser futura e no máximo 60 dias

**Resposta PIX (201 Created):**

```json
{
  "id": "789e4567-e89b-12d3-a456-426614174000",
  "customerId": "123e4567-e89b-12d3-a456-426614174000",
  "amount": "100.50",
  "currency": "BRL",
  "paymentMethod": "PIX",
  "status": "PENDING",
  "idempotencyKey": "unique-key-123",
  "createdAt": "2025-10-23T10:00:00.000Z",
  "updatedAt": "2025-10-23T10:00:00.000Z",
  "pixData": {
    "qrCode": "00020126580014BR.GOV.BCB.PIX0136...",
    "pixKey": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "expiresAt": "2025-10-23T10:30:00.000Z"
  }
}
```

**Erros Possíveis:**

- `400` - Erro de validação
- `404` - Cliente não encontrado
- `409` - Cobrança duplicada (idempotency key já usada)

---

### GET `/charges`

Lista cobranças com filtros opcionais.

**Query Parameters (todos opcionais):**

- `customerId` (UUID): Filtrar por cliente
- `status`: PENDING, PAID, FAILED, EXPIRED
- `paymentMethod`: PIX, CREDIT_CARD, BOLETO
- `page` (number): Página (padrão: 1)
- `limit` (number): Itens por página (padrão: 10, máximo: 100)

**Exemplo:**

```
GET /charges?customerId=123e4567-e89b-12d3-a456-426614174000&status=PENDING&page=1&limit=20
```

**Resposta (200 OK):**

```json
[
  {
    "id": "789e4567-e89b-12d3-a456-426614174000",
    "customerId": "123e4567-e89b-12d3-a456-426614174000",
    "amount": "100.50",
    "currency": "BRL",
    "paymentMethod": "PIX",
    "status": "PENDING",
    "createdAt": "2025-10-23T10:00:00.000Z",
    "updatedAt": "2025-10-23T10:00:00.000Z"
  }
]
```

---

### GET `/charges/:id`

Busca uma cobrança por ID (inclui dados específicos do método de pagamento).

**Parâmetros:**

- `id` (UUID): ID da cobrança

**Resposta PIX (200 OK):**

```json
{
  "id": "789e4567-e89b-12d3-a456-426614174000",
  "customerId": "123e4567-e89b-12d3-a456-426614174000",
  "amount": "100.50",
  "currency": "BRL",
  "paymentMethod": "PIX",
  "status": "PENDING",
  "createdAt": "2025-10-23T10:00:00.000Z",
  "updatedAt": "2025-10-23T10:00:00.000Z",
  "pixData": {
    "id": "abc-123",
    "chargeId": "789e4567-e89b-12d3-a456-426614174000",
    "qrCode": "00020126580014BR.GOV.BCB.PIX0136...",
    "pixKey": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "expiresAt": "2025-10-23T10:30:00.000Z"
  }
}
```

**Resposta Cartão de Crédito (200 OK):**

```json
{
  "id": "789e4567-e89b-12d3-a456-426614174000",
  "customerId": "123e4567-e89b-12d3-a456-426614174000",
  "amount": "500.00",
  "currency": "BRL",
  "paymentMethod": "CREDIT_CARD",
  "status": "PENDING",
  "createdAt": "2025-10-23T10:00:00.000Z",
  "updatedAt": "2025-10-23T10:00:00.000Z",
  "creditCardData": {
    "id": "def-456",
    "chargeId": "789e4567-e89b-12d3-a456-426614174000",
    "installments": 3,
    "lastFourDigits": "1234",
    "cardBrand": "Visa"
  }
}
```

**Erros Possíveis:**

- `404` - Cobrança não encontrada

---

### PATCH `/charges/:id/status`

Atualiza o status de uma cobrança.

**Parâmetros:**

- `id` (UUID): ID da cobrança

**Request Body:**

```json
{
  "status": "PAID"
}
```

**Status permitidos:**

- `PAID` - Pago
- `FAILED` - Falhou
- `EXPIRED` - Expirado

**Transições válidas:**

- De `PENDING` para: `PAID`, `FAILED`, `EXPIRED`
- De `PAID`, `FAILED`, `EXPIRED`: Nenhuma transição permitida

**Resposta (200 OK):**

```json
{
  "id": "789e4567-e89b-12d3-a456-426614174000",
  "customerId": "123e4567-e89b-12d3-a456-426614174000",
  "amount": "100.50",
  "currency": "BRL",
  "paymentMethod": "PIX",
  "status": "PAID",
  "createdAt": "2025-10-23T10:00:00.000Z",
  "updatedAt": "2025-10-23T10:15:00.000Z"
}
```

**Erros Possíveis:**

- `400` - Transição de status inválida
- `404` - Cobrança não encontrada

---

## 📊 Estrutura do Banco de Dados

### Tabelas Principais

**customers:**

- `id` (UUID, PK)
- `name` (TEXT)
- `email` (TEXT, UNIQUE)
- `document` (TEXT, UNIQUE)
- `phone` (TEXT)
- `address`, `city`, `state`, `zip` (TEXT)
- `created_at`, `updated_at` (TIMESTAMP)

**charges:**

- `id` (UUID, PK)
- `customer_id` (UUID, FK → customers.id)
- `amount` (DECIMAL)
- `currency` (TEXT)
- `payment_method` (ENUM: PIX, CREDIT_CARD, BOLETO)
- `status` (ENUM: PENDING, PAID, FAILED, EXPIRED)
- `idempotency_key` (TEXT, UNIQUE)
- `created_at`, `updated_at` (TIMESTAMP)

**pix_charges:**

- `id` (UUID, PK)
- `charge_id` (UUID, FK → charges.id)
- `qr_code` (TEXT)
- `pix_key` (TEXT)
- `expires_at` (TIMESTAMP)

**credit_card_charges:**

- `id` (UUID, PK)
- `charge_id` (UUID, FK → charges.id)
- `installments` (INTEGER)
- `last_four_digits` (TEXT)
- `card_brand` (TEXT)

**boleto_charges:**

- `id` (UUID, PK)
- `charge_id` (UUID, FK → charges.id)
- `barcode` (TEXT)
- `due_date` (TIMESTAMP)
- `boleto_url` (TEXT)

---

## 🧪 Testando a API

### Exemplo com cURL

```bash
# Criar um cliente
curl -X POST http://localhost:3333/customers \
  -H "Content-Type: application/json" \
  -d '{
    "name": "João Silva",
    "email": "joao@example.com",
    "document": "12345678901",
    "phone": "+5511999999999"
  }'

# Criar cobrança PIX
curl -X POST http://localhost:3333/charges \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: unique-key-123" \
  -d '{
    "customerId": "123e4567-e89b-12d3-a456-426614174000",
    "amount": 100.50,
    "currency": "BRL",
    "paymentMethod": "PIX",
    "pixData": {
      "expiresInMinutes": 30
    }
  }'

# Listar cobranças
curl http://localhost:3333/charges?status=PENDING&page=1&limit=10

# Atualizar status da cobrança
curl -X PATCH http://localhost:3333/charges/789e4567-e89b-12d3-a456-426614174000/status \
  -H "Content-Type: application/json" \
  -d '{
    "status": "PAID"
  }'
```

---

## 🛠️ Ferramentas Úteis

### Drizzle Studio

Interface visual para explorar o banco de dados:

```bash
npm run db:studio
```

Acesse em: http://localhost:4983

### Logs do Docker

```bash
# Todos os logs
docker-compose logs -f

# Apenas aplicação
docker-compose logs -f app

# Apenas banco de dados
docker-compose logs -f colmeia_db
```

---

## 🏗️ Estrutura do Projeto

```
src/
├── database/
│   ├── schemas/          # Schemas Drizzle do banco
│   ├── relations/        # Relacionamentos entre tabelas
│   ├── enums/            # Enums do PostgreSQL
│   ├── connection.ts     # Configuração do Drizzle
│   └── schema.ts         # Exports centralizados
├── http/
│   ├── controllers/      # Controllers (handlers de requisições)
│   ├── services/         # Services (lógica de negócio)
│   ├── routes/           # Definição de rotas Fastify
│   ├── validations/      # Schemas Zod de validação
│   ├── types/            # Types TypeScript inferidos
│   ├── errors/           # Classes de erro customizadas
│   └── middlewares/      # Middlewares (se necessário)
├── env/                  # Configuração e validação de variáveis de ambiente
├── app.ts                # Configuração do Fastify
└── server.ts             # Entry point da aplicação
```

---

## 📝 Notas Importantes

1. **Idempotência:** Use o header `Idempotency-Key` ao criar cobranças para evitar duplicatas em caso de retry.

2. **Validação de CPF/CNPJ:** O sistema valida apenas o formato (11 ou 14 dígitos). Para produção, implemente validação de dígitos verificadores.

3. **Geração de Dados de Pagamento:** PIX QR Code, códigos de barras de boleto e URLs são gerados de forma simulada. Em produção, integre com um gateway de pagamento real.

4. **Transições de Status:** Uma vez que uma cobrança está PAID, FAILED ou EXPIRED, não é possível alterar o status.

5. **Soft Delete:** Atualmente o DELETE remove permanentemente. Para produção, considere implementar soft delete.

---

## 📄 Licença

ISC

---

## 👤 Autor

Desenvolvido para o desafio Colmeia.io
