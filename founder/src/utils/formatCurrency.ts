/**
 * Formats a given value as a USD currency string with commas.
 * Handles string or number inputs, and gracefully strips existing $ or commas.
 */
export const formatCurrency = (value: string | number | undefined | null): string => {
    if (value === undefined || value === null || value === '') return 'N/A';

    // Convert to string to safely strip
    let strValue = String(value);

    // Provide pass-through for exact matches like "N/A"
    if (strValue.toUpperCase() === 'N/A') return 'N/A';

    // Remove any existing USD, $, commas, or spaces
    strValue = strValue.replace(/USD/g, '').replace(/\$/g, '').replace(/,/g, '').trim();

    // Parse to a float
    const numValue = parseFloat(strValue);

    if (isNaN(numValue)) {
        return String(value); // If it can't be parsed (e.g. ranges like "10k - 50k" or text block), return original
    }

    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(numValue);
};
