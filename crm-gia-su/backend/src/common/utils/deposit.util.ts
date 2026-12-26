export const DEPOSIT_MONTHLY_RATE = 0.4; // 40% học phí dự tính của tháng (4 tuần)

/**
 * Tính tiền cọc cam kết phía gia sư = 40% × (học phí/buổi × số buổi/tuần × 4 tuần).
 * Không làm tròn lên/xuống theo bội 10.000đ (chỉ khử sai số dấu phẩy động nếu có).
 */
export function calculateDepositAmount(
  budgetPerSession: number | string | { toString(): string } | null | undefined,
  sessionsPerWeek: number | string | null | undefined,
): number {
  const rate = budgetPerSession == null ? 0 : Number(budgetPerSession);
  const sessions = Number(sessionsPerWeek || 0);
  if (!Number.isFinite(rate) || !Number.isFinite(sessions) || rate <= 0 || sessions <= 0) {
    return 0;
  }
  return Math.round(rate * sessions * 4 * DEPOSIT_MONTHLY_RATE);
}
