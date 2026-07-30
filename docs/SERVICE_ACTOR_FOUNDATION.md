# Service Actor Foundation — ParkEase AMEF Reference Implementation

## Overview

The `SYSTEM_SERVICE` role and `ServiceActor` model provide a foundation for automated processes that need to interact with the system without human credentials.

## Service Actor Model

```sql
CREATE TABLE service_actor (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL,
  status TEXT DEFAULT 'active',
  api_key_hash TEXT,  -- HMAC hash of API key, never raw key
  scopes TEXT[],       -- array of scope strings
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
);
```

## Key Principles

1. **Raw API keys are never stored** — only the hash is stored in `api_key_hash`
2. **Service actors have the SYSTEM_SERVICE role** — with limited permissions
3. **Scopes limit what a service can do** — finer-grained than role permissions
4. **Audit context includes actor type** — `system` for service actors

## SYSTEM_SERVICE Role Permissions

The SYSTEM_SERVICE role has read access to observations, configuration, producers, artifacts, traces, and audit events. It can also execute learning episodes. It cannot manage users, facilities, or configuration.

## Current State

- The `ServiceActor` table exists and is seeded with a `parkease-system` actor
- No API key has been assigned yet (api_key_hash is null)
- No service authentication middleware is implemented yet
- Future prompts will add API key authentication for service endpoints

## Future: API Key Authentication

```mermaid
sequenceDiagram
  participant Service
  participant API
  participant DB
  Service->>API: Request with X-API-Key header
  API->>DB: Hash key, find matching ServiceActor
  alt Found and active
    API->>DB: Execute operation with SYSTEM_SERVICE context
    API-->>Service: Response
  else Not found or inactive
    API-->>Service: 401 Unauthorized
  end
```
