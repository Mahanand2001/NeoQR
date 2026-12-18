import { create } from "zustand";
import { encodeQRPayload } from "@/lib/qr/encoders";
import { DEFAULT_CUSTOMIZATION } from "@/lib/qr/presets";
import type {
  QRCategoryId,
  QRCustomization,
  QRHistoryItem,
  QRSubTypeId,
} from "@/lib/qr/types";

export type PreviewMode = "standard" | "mobile" | "print";
export type PreviewBackdrop = "light" | "dark";

interface QRState {
  activeId: string | null;
  name: string;
  category: QRCategoryId;
  subType: QRSubTypeId;
  formData: Record<string, unknown>;
  payload: string;
  customization: QRCustomization;
  previewMode: PreviewMode;
  previewBackdrop: PreviewBackdrop;
  previewZoom: number;

  setCategory: (category: QRCategoryId, defaultSubType: QRSubTypeId) => void;
  setSubType: (subType: QRSubTypeId, initialData?: Record<string, unknown>) => void;
  setFormData: (data: Record<string, unknown>) => void;
  updateField: (key: string, value: unknown) => void;
  setName: (name: string) => void;
  updateCustomization: (partial: Partial<QRCustomization>) => void;
  resetCustomization: () => void;
  setPreviewMode: (mode: PreviewMode) => void;
  setPreviewBackdrop: (backdrop: PreviewBackdrop) => void;
  setPreviewZoom: (zoom: number) => void;
  loadFromHistory: (item: QRHistoryItem) => void;
  loadTemplate: (params: {
    name: string;
    category: QRCategoryId;
    subType: QRSubTypeId;
    formData: Record<string, unknown>;
    customization?: Partial<QRCustomization>;
  }) => void;
}

const INITIAL_FORM: Record<string, unknown> = {
  url: "https://qrstudio.app",
};

export const useQRStore = create<QRState>((set, get) => ({
  activeId: null,
  name: "QR Studio Website",
  category: "url",
  subType: "website",
  formData: INITIAL_FORM,
  payload: encodeQRPayload("website", INITIAL_FORM),
  customization: DEFAULT_CUSTOMIZATION,
  previewMode: "standard",
  previewBackdrop: "light",
  previewZoom: 1,

  setCategory: (category, defaultSubType) => {
    const emptyData: Record<string, unknown> = {};
    set({
      activeId: null,
      category,
      subType: defaultSubType,
      formData: emptyData,
      payload: encodeQRPayload(defaultSubType, emptyData),
    });
  },

  setSubType: (subType, initialData = {}) => {
    set({
      activeId: null,
      subType,
      formData: initialData,
      payload: encodeQRPayload(subType, initialData),
    });
  },

  setFormData: (data) => {
    const { subType } = get();
    set({
      formData: data,
      payload: encodeQRPayload(subType, data),
    });
  },

  updateField: (key, value) => {
    const { subType, formData } = get();
    const next = { ...formData, [key]: value };
    set({
      formData: next,
      payload: encodeQRPayload(subType, next),
    });
  },

  setName: (name) => set({ name }),

  updateCustomization: (partial) =>
    set((state) => {
      const next: QRCustomization = {
        ...state.customization,
        ...partial,
      };
      // Automatically boost error correction to Q when a logo is first added
      if (partial.logoDataUrl && !state.customization.logoDataUrl) {
        if (next.errorCorrectionLevel === "L" || next.errorCorrectionLevel === "M") {
          next.errorCorrectionLevel = "Q";
        }
      }
      return { customization: next };
    }),

  resetCustomization: () => set({ customization: DEFAULT_CUSTOMIZATION }),

  setPreviewMode: (previewMode) => set({ previewMode }),
  setPreviewBackdrop: (previewBackdrop) => set({ previewBackdrop }),
  setPreviewZoom: (previewZoom) => set({ previewZoom: Math.max(0.7, Math.min(1.5, previewZoom)) }),

  loadFromHistory: (item) =>
    set({
      activeId: item.id,
      name: item.name,
      category: item.category,
      subType: item.subType,
      formData: item.formData,
      payload: item.payload,
      customization: item.customization,
    }),

  loadTemplate: ({ name, category, subType, formData, customization }) =>
    set((state) => ({
      activeId: null,
      name,
      category,
      subType,
      formData,
      payload: encodeQRPayload(subType, formData),
      customization: customization
        ? { ...state.customization, ...customization }
        : state.customization,
    })),
}));
