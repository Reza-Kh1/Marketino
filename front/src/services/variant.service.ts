import { apiClient } from "@/lib/api-client";
import type { ColorEntity } from "./color.service";
import type { OfferEntity } from "./offer.service";

const BASE_URL = "/variants";

// ─── AttributeDefinition ──────────────────────────────────
export interface AttributeDefinition {
  id: string;
  key: string;
  label: string;
  category: { name: string; id: string }[];
}

export interface AllAttributeDefinition {
  data: AttributeDefinition[];
}

// ─── Variant ──────────────────────────────────────────────
export interface VariantAttribute {
  id: string;
  value: string;
  variantId: string;
  attributeId: string;
}

export interface VariantEntity {
  id: string;
  name: string;
  colorId: string;
  image: string | null;
  discountId: string | null;
  color: ColorEntity;
  variantKey: string;
  attributes: {
    attribute: { id: string; key: string; label: string };
    attributeId: string;
    id: string;
    value: string;
  }[];
  offers: OfferEntity[];
  createdAt: string;
  updatedAt: string;
}

// ─── DTOها ────────────────────────────────────────────────
export interface CreateAttributeDefinitionDTO {
  key: string;
  label: string;
  categoryIds: string[];
}

export interface CreateVariantAttributeDTO {
  value: string;
  variantId: string;
  attributeId: string;
}

export interface VariantAttributeInput {
  attributeId: string;
  value: string;
}

export interface CreateVariantDTO {
  name: string;
  colorId?: string | null;
  image?: string;
  productId: string;
  attributes?: VariantAttributeInput[];
}

export interface UpdateVariantDTO {
  name?: string;
  colorId?: string | null;
  image?: string;
  attributes?: VariantAttributeInput[] | null;
}

// ─── Service ──────────────────────────────────────────────
export const variantService = {
  // ─── AttributeDefinition ───────────────────────────────
  getAttributeDefinitions: (filter: any) => {
    const cleanFilters = Object.fromEntries(
      Object.entries(filter || {})
        .filter(([_, value]) => value !== undefined && value !== null)
        .map(([key, value]) => [key, String(value)])
    );
    const queryString = new URLSearchParams(cleanFilters).toString();
    return apiClient.get<AllAttributeDefinition>(
      `${BASE_URL}/attribute-definition?${queryString}`
    );
  },
  create: (data: CreateVariantDTO) =>
    apiClient.post<{ variant: VariantEntity; created: boolean }>(BASE_URL, data),
  createAttributeDefinition: (data: CreateAttributeDefinitionDTO) =>
    apiClient.post<AttributeDefinition>(
      `${BASE_URL}/attribute-definition`,
      data
    ),

  updateAttributeDefinition: ({
    id,
    data,
  }: {
    data: CreateAttributeDefinitionDTO;
    id: string;
  }) =>
    apiClient.put<AttributeDefinition>(
      `${BASE_URL}/attribute-definition/${id}`,
      data
    ),

  deleteAttributeDefinition: (id: string) =>
    apiClient.delete<{ message: string }>(
      `${BASE_URL}/attribute-definition/${id}`
    ),

  // ─── Variant ───────────────────────────────────────────
  getByProduct: (productId?: string) =>
    apiClient.get<VariantEntity[]>(`${BASE_URL}/${productId}`),

  update: (id: string, data: UpdateVariantDTO) =>
    apiClient.put<VariantEntity>(`${BASE_URL}/${id}`, data),

  delete: (id: string) =>
    apiClient.delete<{ message: string }>(`${BASE_URL}/${id}`),
};