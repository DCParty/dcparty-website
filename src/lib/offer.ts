/**
 * 活動頁「案例合作價」：以優惠價換取公開作品與成效，補足真實案例。
 * 每成交一家就把 slotsLeft 減 1；改成 0，全站（首頁卡片、服務頁、評估表單）自動下架並恢復原價，
 * 舊連結 /assess?type=pilot_case 也會改為一般體驗方案。
 */
export const CASE_OFFER: { price: string; listPrice: string; total: number; slotsLeft: number } = {
  price: "NT$12,800",
  listPrice: "NT$18,800",
  total: 3,
  slotsLeft: 3,
};

export const CASE_OFFER_ON = CASE_OFFER.slotsLeft > 0;

/** 「限前 3 家」；有人成交後改顯示剩餘名額 */
export const CASE_OFFER_LIMIT = `限前 ${CASE_OFFER.total} 家${CASE_OFFER.slotsLeft < CASE_OFFER.total ? `，剩 ${CASE_OFFER.slotsLeft} 個名額` : ""}`;
