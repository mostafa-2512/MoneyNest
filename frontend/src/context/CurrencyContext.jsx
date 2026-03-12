import React, { createContext, useState, useEffect } from 'react';

export const CurrencyContext = createContext();

export const CurrencyProvider = ({ children }) => {
    // Base currency in the database is EGP.
    const [currency, setCurrency] = useState(() => {
        return localStorage.getItem('currency') || 'EGP';
    });

    // Mock exchange rates relative to EGP base. 
    // 1 EGP = ? target currency
    const rates = {
        EGP: 1,
        USD: 0.02,        // e.g., 1 EGP = $0.02 USD (50 EGP = $1 USD)
        EUR: 0.019,
        GBP: 0.016,
        SAR: 0.075,
        AED: 0.073,
        KWD: 0.0062,
        QAR: 0.073,
    };

    useEffect(() => {
        localStorage.setItem('currency', currency);
    }, [currency]);

    // Helper function to format displays across the entire app
    const formatAmount = (baseEgpValue) => {
        if (baseEgpValue === null || baseEgpValue === undefined) return '0.00';

        // Always calculate relative to the active target
        const rate = rates[currency] || 1;
        const converted = baseEgpValue * rate;

        // Use Intl API for beautiful localized string spacing + correct fractional digits
        return new Intl.NumberFormat('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }).format(converted);
    };

    return (
        <CurrencyContext.Provider value={{ currency, setCurrency, formatAmount }}>
            {children}
        </CurrencyContext.Provider>
    );
};
