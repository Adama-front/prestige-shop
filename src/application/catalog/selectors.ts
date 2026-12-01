import type { RootState } from "@/application/store/hooks";
import { createSelector } from "@reduxjs/toolkit";

const selectProducts = (state: RootState) => state.products.items;

export const selectPromotions = createSelector([selectProducts], (products) =>
  products.filter(
    (product) => product.discount !== undefined && product.discount > 0
  )
);

export const selectNewArrivals = createSelector([selectProducts], (products) =>
  products
    .filter((product) => product.isNew === true)
    .sort(
      (first, second) =>
        new Date(second.createdAt ?? 0).getTime() -
        new Date(first.createdAt ?? 0).getTime()
    )
);
