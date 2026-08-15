# Dependency Handling Rules

This is the authoritative reference for how every category of dependency should be treated in
generated Jest test files. The guiding principle: **real dependencies catch real breakages.**
Only mock when a real call would produce uncontrollable side effects (network, disk, email, etc.).

---

## Classification Table

| Category | Examples | Strategy | Rationale |
|----------|----------|----------|-----------|
| **Utility / transform** | lodash, ramda, underscore, moment, dayjs, date-fns, uuid, validator, slugify, he, sanitize-html, marked | **Use real** | Pure functions — no side effects. A breaking change here should fail your tests immediately. |
| **Validation / schema** | joi, yup, zod, ajv, express-validator | **Use real** | Schema changes are a top source of silent regressions. Real validation catches them. |
| **Crypto / auth** | bcrypt, bcryptjs, crypto-js, jsonwebtoken, argon2, passport (strategies) | **Use real** | Sign/verify/hash must work end-to-end. Mocking hides algorithm mismatches. |
| **Internal modules** | ./utils, ../services/emailService, ../../helpers/format | **Use real** | These are YOUR code. If they break, you want to know. Never mock your own codebase. |
| **Data transformation** | csv-parse, csv-stringify, xml2js, fast-xml-parser, json5, yaml, papaparse | **Use real** | Parsing logic is the contract — mock it and you test nothing. |
| **Math / science** | mathjs, decimal.js, big.js, currency.js | **Use real** | Precision matters. A version bump that changes rounding should be caught. |
| **String / template** | handlebars, ejs, pug, mustache (compile + render) | **Use real** | Template output is a contract with the consumer. |
| **MongoDB / Mongoose** | mongoose, mongodb (driver) | **mongodb-memory-server** | Real queries against a real (in-memory) engine. No mocking of `Model.find()` etc. |
| **SQL databases** | pg, mysql2, knex, sequelize, typeorm | **Mock the client/pool** | In-memory SQL is impractical in most CI setups. Mock `query()` / model methods. |
| **Redis** | ioredis, redis | **Mock** | Use `ioredis-mock` or `jest.mock('ioredis')`. |
| **Node.js I/O built-ins** | fs, fs/promises, child_process, http, https, net, dgram | **Mock** | Side effects on the host filesystem and network. Use `jest.mock('fs')` with manual implementations where needed. |
| **HTTP clients** | axios, node-fetch, got, superagent, request | **Mock** | No real network calls in tests. Use `jest.mock('axios')` or similar. If the source uses `axios.create()`, mock the instance methods. |
| **Loggers** | winston, pino, bunyan, log4js, debug, console | **Mock / spy** | Avoid noisy test output. `jest.spyOn(console, 'error').mockImplementation(() => {})`. |
| **Email / SMS** | nodemailer, @sendgrid/mail, twilio, aws-sdk (SES/SNS) | **Mock** | Never send real emails or texts from tests. |
| **Cloud SDKs** | aws-sdk, @aws-sdk/*, @google-cloud/*, azure-* | **Mock** | External cloud calls are slow, costly, and non-deterministic. |
| **Message queues** | amqplib, bull, bullmq, kafkajs, sqs-consumer | **Mock** | Queue infrastructure is not available in test environments. |
| **Caching** | node-cache, lru-cache, memory-cache | **Use real** | In-memory caches are side-effect-free and fast. |
| **process.env** | Environment variables | **Set in beforeEach, restore in afterEach** | Use `const originalEnv = process.env; beforeEach(() => { process.env = { ...originalEnv }; }); afterAll(() => { process.env = originalEnv; });` |
| **Timers / dates** | setTimeout, setInterval, Date.now | **jest.useFakeTimers()** | Deterministic time control without mocking the library. |
| **Random / ID generation** | Math.random, crypto.randomUUID | **jest.spyOn with fixed return** | Deterministic test output. |

---

## MongoDB Memory Server Setup Pattern

This pattern should be used whenever the source file interacts with Mongoose models or the
MongoDB driver directly.

```javascript
const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

afterEach(async () => {
  // Clean all collections between tests for isolation
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
});
```

Key points:
- One `MongoMemoryServer` instance per test file (created in `beforeAll`).
- Clean collections in `afterEach`, not `beforeEach` — this way the last test's data is
  available for debugging if you need to inspect it.
- Always `disconnect` and `stop` in `afterAll` to prevent open handle warnings.

---

## Mocking Patterns

### axios

```javascript
jest.mock('axios');
const axios = require('axios');

// For default instance
axios.get.mockResolvedValue({ data: { id: 1 }, status: 200 });

// For axios.create() instances — mock the factory
axios.create.mockReturnValue({
  get: jest.fn().mockResolvedValue({ data: { id: 1 }, status: 200 }),
  post: jest.fn().mockResolvedValue({ data: { id: 1 }, status: 201 }),
  interceptors: {
    request: { use: jest.fn() },
    response: { use: jest.fn() },
  },
});
```

### fs / fs-promises

```javascript
jest.mock('fs');
const fs = require('fs');

fs.readFileSync.mockReturnValue('file contents');
fs.existsSync.mockReturnValue(true);

// For fs/promises
jest.mock('fs/promises');
const fsPromises = require('fs/promises');
fsPromises.readFile.mockResolvedValue('file contents');
```

### nodemailer

```javascript
jest.mock('nodemailer');
const nodemailer = require('nodemailer');

const sendMailMock = jest.fn().mockResolvedValue({ messageId: 'test-id' });
nodemailer.createTransport.mockReturnValue({ sendMail: sendMailMock });
```

### Environment variables

```javascript
const ORIGINAL_ENV = process.env;

beforeEach(() => {
  jest.resetModules();
  process.env = { ...ORIGINAL_ENV, NODE_ENV: 'test', DB_HOST: 'localhost' };
});

afterAll(() => {
  process.env = ORIGINAL_ENV;
});
```

### console (suppress noise)

```javascript
beforeAll(() => {
  jest.spyOn(console, 'log').mockImplementation(() => {});
  jest.spyOn(console, 'error').mockImplementation(() => {});
  jest.spyOn(console, 'warn').mockImplementation(() => {});
});

afterAll(() => {
  jest.restoreAllMocks();
});
```

---

## Decision Flowchart

When you encounter a `require('xyz')` in the source file, walk this tree:

1. **Is it a Node.js built-in with I/O?** (`fs`, `http`, `child_process`, etc.)
   → **Mock it.**

2. **Is it an HTTP client?** (`axios`, `node-fetch`, `got`)
   → **Mock it.**

3. **Is it a database driver or ORM?**
   - MongoDB/Mongoose → **mongodb-memory-server**
   - SQL/Redis/Queues → **Mock the client**

4. **Is it a cloud SDK or external service?** (AWS, GCP, email, SMS)
   → **Mock it.**

5. **Is it a logger?**
   → **Mock/spy to suppress output.**

6. **Everything else** (utilities, validators, crypto, your own modules, parsers)
   → **Use the real thing. Do not mock.**

When in doubt, lean toward using the real dependency. The cost of an unnecessary mock is hidden
regressions. The cost of a real call is (usually) just a few extra milliseconds.