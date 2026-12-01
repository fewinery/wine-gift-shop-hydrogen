import { create } from "zustand";

type CartDrawerStore = {
  isOpen: boolean;
  /** Set when the last add to cart did not go through, so the drawer it
   * opens can say so instead of looking empty. Cleared when it closes. */
  addFailed: boolean;
  open: () => void;
  close: () => void;
  toggle: (open?: boolean) => void;
  setAddFailed: (failed: boolean) => void;
};

export const useCartDrawerStore = create<CartDrawerStore>()((set) => ({
  isOpen: false,
  addFailed: false,
  open: () => set({ isOpen: true }),
  close: () => set({ isOpen: false, addFailed: false }),
  toggle: (open) =>
    set((state) => {
      const isOpen = open !== undefined ? open : !state.isOpen;
      return { isOpen, addFailed: isOpen ? state.addFailed : false };
    }),
  setAddFailed: (failed) => set({ addFailed: failed }),
}));
