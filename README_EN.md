# Order-to-Question Generator (Ask Anything Generator)

Automatically generates a list of questions that should be asked to patients from order texts, assisting in initial inquiries and ensuring completeness of medical record documentation.

## Features

- **Intelligent Order Parsing**: Extracts key information such as drug names, dosages, and administration methods
- **Condition Inference**: Infers possible diagnoses/symptoms from orders
- **AI-Generated Questions**: Uses LLM to automatically generate targeted patient interview questions
- **CLI Tool**: Supports single and batch order analysis
- **Web API**:Provides RESTful API interface
- **Web UI**: Simple graphical user interface

## Installation

```bash
cd ask-anything-generator
npm install
```

## Usage

### CLI Usage

```bash
# View help
node bin/cli.js --help

# Single order analysis (from file)
node bin/cli.js analyze --input examples/sample-orders.txt

# Single order analysis (from stdin)
echo "Penicillin 800,000 units im bid" | node bin/cli.js analyze

# Batch analysis
node bin/cli.js batch --input examples/test-cases.csv

# Specify model
node bin/cli.js analyze --input "Amoxicillin 0.5g po tid" --model gpt-4
```

### Web API Usage

```bash
# Start server
npm start

# Or specify port
npm run dev -- --port 3000

# Access Web UI
# http://localhost:3000

# API endpoint
POST /questions
{
  "orders": "Penicillin 800,000 units im bid"
}
```

### Environment Variables

```bash
# .env file
OPENAI_API_KEY=your_api_key_here
OPENAI_MODEL=gpt-4-mini
```

## Configuration

### CLI Configuration

```bash
# Specify input file
node bin/cli.js analyze --input <file>

# Specify output file
node bin/cli.js analyze --output result.json

# Specify model
node bin/cli.js analyze --model gpt-4

# Show detailed parsing information
node bin/cli.js analyze --verbose
```

### Web API Configuration

```bash
# Start server (default port 3000)
npm start

# Specify port
node src/api/index.js --port 8080

# Specify host
node src/api/index.js --host 0.0.0.0
```

## Project Structure

```
ask-anything-generator/
├── src/
│   ├── cli/          # CLI command implementations
│   ├── analyzer/     # Order parsing module
│   ├── llm/          # LLM integration
│   ├── api/          # Web API
│   └── utils/        # Utility functions
├── public/           # Web UI static files
├── prompts/          # LLM prompt templates
├── examples/         # Example data
├── data/             # Runtime data
├── bin/              # Executable files
└── package.json
```

## API Documentation

### POST /questions

Generate interview questions

**Request Body**

```json
{
  "orders": "Penicillin 800,000 units im bid",
  "options": {
    "model": "gpt-3.5-turbo",
    "verbose": false
  }
}
```

**Request Body Parameters**

| Parameter | Type | Description |
|-----------|------|-------------|
| orders | string/array | Order text or array |
| options | object | Options (optional) |
| options.model | string | Model name (default: gpt-3.5-turbo) |
| options.verbose | boolean | Whether to show detailed information (default: false) |

**Response Body**

```json
{
  "success": true,
  "data": {
    "results": [
      {
        "orders": "Penicillin 800,000 units im bid",
        "conditions": ["bacterial infection"],
        "questions": [
          {"category": "Allergy History", "text": "Is the patient allergic to penicillin?", "priority": "high"}
        ],
        "parsedOrders": [...]
      }
    ]
  }
}
```

**Error Response**

```json
{
  "success": false,
  "error": {
    "message": "Missing orders parameter",
    "code": "MISSING_ORDERS"
  }
}
```

**HTTP Status Codes**

| Status Code | Description |
|-------------|-------------|
| 200 | Success |
| 400 | Request parameter error |
| 500 | Server internal error |

## Examples

### Input Orders
```
Penicillin 800,000 units im bid
Acetaminophen 0.5g po tid
```

### Output Questions
```json
{
  "conditions": ["infection", "fever", "pain"],
  "questions": [
    {"category": "Allergy History", "text": "Is the patient allergic to penicillin-class antibiotics?", "priority": 1},
    {"category": "Current Medications", "text": "What medications is the patient currently taking?", "priority": 2}
  ]
}
```

## Development

```bash
# Run lint
npm run lint

# Format code
npm run format
```

## License

MIT License

---

*End of English README. The author support section is automatically maintained by the system.*

---

## Support the Author

If you find this project helpful, feel free to buy me a coffee! ☕

![Buy Me a Coffee](buymeacoffee.png)

**Buy me a coffee (crypto)**

| Chain | Address |
|-------|---------|
| BTC | `bc1qc0f5tv577z7yt59tw8sqaq3tey98xehy32frzd` |
| ETH / USDT | `0x3b7b6c47491e4778157f0756102f134d05070704` |
| SOL | `6Xuk373zc6x6XWcAAuqvbWW92zabJdCmN3CSwpsVM6sd` |
