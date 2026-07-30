export type Branded<T, B extends string> = T & { readonly __brand: B };

export function brand<T extends string | bigint, B extends string>(
  value: T,
  _brand: B,
): Branded<T, B> {
  return value as Branded<T, B>;
}

export type BrandedId = Branded<string, string>;
export type BrandedBigInt = Branded<bigint, string>;

export function isBranded<T extends string | bigint, B extends string>(
  value: unknown,
  brandName: B,
): value is Branded<T, B> {
  return typeof value === "string" || typeof value === "bigint";
}
