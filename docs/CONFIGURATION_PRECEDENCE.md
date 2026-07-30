# Configuration Precedence

Resolution is deterministic and effective-time aware. Applicable ACTIVE versions are ranked from least to most specific:

1. GLOBAL
2. TENANT
3. ENVIRONMENT
4. FACILITY
5. ZONE
6. PROCESS
7. PURPOSE
8. SOURCE_CLASS, only where explicitly supported

The highest applicable rank wins for each Configuration Item. A resolved entry records its source item, version, scope, numeric precedence, effective interval, and resolution reason. Database query order is never used as precedence.

Required items without an applicable version produce a structured resolution failure. Cache data is never authoritative.
