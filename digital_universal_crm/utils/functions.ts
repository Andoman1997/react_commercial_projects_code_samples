import { format } from "date-fns";

/**
 * Utility Functions
 * 
 * Common helper functions for formatting and data manipulation
 */

type TDateOption = "date" | "onlyTime" | "dateTime";

/**
 * Formats date with multiple output options
 * Uses date-fns for consistent date formatting
 */
export const formatDate = (date: Date | number, option: TDateOption) => {
  if (!date) return "";
  return format(
    new Date(date),
    (option === "date" && `dd.MM.yyyy`) ||
      (option === "onlyTime" && "HH:mm") ||
      ((option === "dateTime" && "dd.MM.yyyy HH:mm") as any)
  );
};

/**
 * Extracts only numeric characters from input
 * Useful for phone numbers, IDs, etc.
 */
export const onlyNumberValue = (value: string | undefined): number => {
  if (!value) return 0;
  return Number(value.replace(/\D+/g, ""));
};

/**
 * Currency formatter with configurable decimal places
 * Uses Intl.NumberFormat for locale-aware formatting
 * 
 * @param amount - Amount to format
 * @param minorUnit - Number of decimal places (default: 0)
 */
export const currencyFormatter = (amount: number, minorUnit?: number): string => {
  const formatted = new Intl.NumberFormat("ru-RU", {
    style: "decimal",
    minimumFractionDigits: minorUnit || 0,
  });

  return formatted.format(amount);
};

