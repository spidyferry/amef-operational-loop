# Evidence Repository

The repository is read-oriented and immutable. Creation remains internal to the Qualification transaction. Semantic columns are protected by a PostgreSQL trigger. Ordinary POST, PATCH, PUT and DELETE Evidence APIs return 405. Controlled lifecycle records preserve supersession and redaction lineage. Pagination is deterministic by `established_at DESC, id DESC`.
