# QLP Scout Demo Projects

This directory contains sample projects for demonstrating QLP Scout's capabilities.

## Overview

QLP Scout is an AI-powered codebase analysis platform that generates validated tests, security reports, and documentation. These demo projects showcase the platform's features across multiple languages.

## Demo Projects

### 1. Go Calculator API (`go-calculator/`)

A simple HTTP calculator API demonstrating:
- **Language**: Go
- **Features**: REST API, arithmetic operations, calculation history
- **Intentional Issues**:
  - No zero-division check in `Divide()` function
  - Missing input validation for negative powers

**Analyze with QLP Scout:**
```bash
# From the QLP Scout root directory
./bin/qlp-scout analyze ./demo/go-calculator

# Or via the web UI at http://localhost:3005
# Enter: demo/go-calculator (local path)
```

**Expected Results:**
- Unit tests for Calculator methods
- Integration tests for HTTP endpoints
- Security finding: potential division by zero
- Documentation generation

---

### 2. Python Utilities (`python-utils/`)

A utility module with string, data, and math functions demonstrating:
- **Language**: Python
- **Features**: String manipulation, validation, data utilities, math functions
- **Intentional Security Issues**:
  - MD5 password hashing (weak)
  - Hardcoded credentials in `Config` class
  - Predictable token generation
  - Debug mode enabled

**Analyze with QLP Scout:**
```bash
./bin/qlp-scout analyze ./demo/python-utils

# Via web UI: demo/python-utils
```

**Expected Results:**
- pytest unit tests for all utility functions
- 4+ security findings (secrets, weak crypto)
- Bug detection: `is_valid_phone()` returns string instead of bool

---

### 3. Node.js Task API (`node-api/`)

A TypeScript Express API for task management demonstrating:
- **Language**: TypeScript/Node.js
- **Features**: CRUD operations, filtering, sorting, statistics
- **Includes**: OpenAPI 3.0 specification

**Analyze with QLP Scout (Repository Mode):**
```bash
./bin/qlp-scout analyze ./demo/node-api
```

**Analyze with QLP Scout (API Mode):**
```bash
# First, start the API server
cd demo/node-api
npm install
npm run dev

# Then analyze via web UI:
# Select "API Spec" mode
# Enter: file://./demo/node-api/openapi.yaml
# API Base URL: http://localhost:3000
```

**Expected Results:**
- Jest unit tests for utility functions
- Integration tests for Express routes
- API contract tests from OpenAPI spec
- Complete API documentation

---

## Running the Demos

### Prerequisites

1. QLP Scout running (API + Workers):
   ```bash
   docker compose up -d
   ```

2. Web UI running:
   ```bash
   cd web && npm run dev -- -p 3005
   ```

### Demo Scenarios

#### Scenario 1: Multi-Language Repository Analysis

Analyze all demo projects to show language detection:
```bash
./bin/qlp-scout analyze ./demo
```

Shows:
- Automatic language detection (Go, Python, TypeScript)
- Framework identification
- Multi-project handling

#### Scenario 2: Security-Focused Analysis

Analyze Python utilities to demonstrate security scanning:
```bash
./bin/qlp-scout analyze ./demo/python-utils
```

Highlights:
- Hardcoded secrets detection
- Weak cryptography warnings
- Configuration issues

#### Scenario 3: API Contract Testing

Use the OpenAPI spec for API mode analysis:

1. Start the Task API:
   ```bash
   cd demo/node-api && npm install && npm run dev
   ```

2. In QLP Scout web UI:
   - Select "API Spec" mode
   - Spec URL: `http://localhost:3000/openapi.yaml` (or local file)
   - Base URL: `http://localhost:3000`
   - Click "Start Analysis"

Shows:
- OpenAPI parsing
- Contract test generation
- Live API testing
- Self-healing for failed tests

#### Scenario 4: Self-Healing Tests

Watch the test generation heal itself:

1. Analyze Go calculator
2. Observe worker logs:
   ```bash
   docker compose logs -f worker
   ```
3. Watch for:
   - `Agentic test loop iteration`
   - `Test has compile error, will retry`
   - `Test passed on attempt`

---

## Platform Capabilities Demonstrated

| Capability | Go Demo | Python Demo | Node Demo |
|------------|---------|-------------|-----------|
| Test Generation | ✅ | ✅ | ✅ |
| Security Scan | ✅ | ✅✅ | ✅ |
| Documentation | ✅ | ✅ | ✅ |
| Validation | ✅ | ✅ | ✅ |
| Self-Healing | ✅ | ✅ | ✅ |
| API Mode | - | - | ✅ |

---

## Expected Output

After analysis, check `.scout-output/` for:

```
.scout-output/{project}-{timestamp}/
├── report.md           # Comprehensive analysis report
├── metadata.json       # Machine-readable metadata
├── baseline.json       # Initial state assessment
├── README.md           # Generated documentation
├── security.json       # Security findings
├── validation.json     # Test validation results
└── tests/              # Generated test files
    ├── calculator_test.go
    ├── test_utils.py
    └── index.test.ts
```

---

## Troubleshooting

**Analysis fails to start:**
- Ensure Docker containers are running: `docker compose ps`
- Check API health: `curl http://localhost:8085/health`

**No tests generated:**
- Check worker logs: `docker compose logs worker`
- Ensure LLM provider is configured (check `.env`)

**Security issues not found:**
- Python demo has intentional issues - they should be detected
- Check that security scanning is not skipped (`--skip-security` flag)

---

## Learn More

- [QLP Scout Documentation](../docs/)
- [Architecture Guide](../ARCHITECTURE.md)
- [API Reference](../API.md)
