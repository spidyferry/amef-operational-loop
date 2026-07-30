export const moduleDomain = "producers" as const;

export interface ProducerRecord {
  id: string;
  tenantId: string;
  name: string;
  producerType: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProducerRepository {
  findById(id: string): Promise<ProducerRecord | null>;
  list(): Promise<ProducerRecord[]>;
  listByTenant(tenantId: string): Promise<ProducerRecord[]>;
}
