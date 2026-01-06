document.addEventListener('DOMContentLoaded', () => {
    const itemsContainer = document.getElementById('items-container');
    const remainingBudgetElement = document.getElementById('remaining-budget');
    const totalSpentElement = document.getElementById('total-spent');
    const resetButton = document.getElementById('reset-button');
    const languageSelector = document.getElementById('language');

    let remainingBudget = 100000000000;
    let totalSpent = 0;
    let items = [];
    let currentLanguage = 'en';
    let translations = {};
    let exchangeRates = {
        'USD': 1,
        'EUR': 0.85,
        'JPY': 110,
        'SAR': 3.75,
        'VND': 23000,
        'BRL': 5.25,
        'GBP': 0.75
    };

    // Sample items data with unique IDs for translation keys
    const sampleItems = [
        { id: 1, translationKey: 'item_1', name: 'Big Mac', price: 5, quantity: 0 },
        { id: 2, translationKey: 'item_2', name: 'Movie Ticket', price: 12, quantity: 0 },
        { id: 3, translationKey: 'item_3', name: 'Book', price: 15, quantity: 0 },
        { id: 4, translationKey: 'item_4', name: 'Video Game', price: 60, quantity: 0 },
        { id: 5, translationKey: 'item_5', name: 'Headphones', price: 100, quantity: 0 },
        { id: 6, translationKey: 'item_6', name: 'Smartphone', price: 800, quantity: 0 },
        { id: 7, translationKey: 'item_7', name: 'Bicycle', price: 300, quantity: 0 },
        { id: 8, translationKey: 'item_8', name: 'Laptop', price: 1200, quantity: 0 },
        { id: 9, translationKey: 'item_9', name: 'Car', price: 25000, quantity: 0 },
        { id: 10, translationKey: 'item_10', name: 'House', price: 300000, quantity: 0 },
        { id: 11, translationKey: 'item_11', name: 'Yacht', price: 5000000, quantity: 0 },
        { id: 12, translationKey: 'item_12', name: 'Private Jet', price: 50000000, quantity: 0 }
    ];

    // Load translations

    
    async function loadTranslations(language) {
  const path = `locales/${language}.json`;

  console.log('About to fetch:', path);

  try {
    const response = await fetch(path, { cache: 'no-store' });
    console.log('Fetch status:', response.status, path);

    if (!response.ok) throw new Error(`HTTP ${response.status} for ${path}`);

    translations = await response.json();
    currentLanguage = language;

    console.log('Loaded ui.quantity:', translations?.ui?.quantity);

    updateUI();
  } catch (error) {
    console.error('Error loading translations:', error);
    alert(error.message);
  }
}


    // Fetch exchange rates from ExchangeRate API
    async function fetchExchangeRates() {
        try {
            const response = await fetch('https://api.exchangerate-api.com/v4/latest/USD');
            const data = await response.json();
            exchangeRates = data.rates;
            console.log('Exchange rates updated:', exchangeRates);
        } catch (error) {
            console.error('Error fetching exchange rates:', error);
        }
    }

    // Initialize the app
    function init() {
        items = [...sampleItems];
        renderItems();
        updateBudget();
        loadTranslations(currentLanguage);
        fetchExchangeRates();
    }

    // Helper function to format currency based on locale
    function formatCurrency(amount, locale, currency) {
        const exchangeRate = exchangeRates[currency] || 1;
        const convertedAmount = amount * exchangeRate;
        
        return new Intl.NumberFormat(locale, {
            style: 'currency',
            currency: currency
        }).format(convertedAmount);
    }

    // Helper function to get locale and currency based on language
    function getLocaleAndCurrency(language) {
        switch (language) {
            case 'fr_1':
                return { locale: 'en-US', currency: 'USD' };
            case 'fr_2':
                return { locale: 'fr-FR', currency: 'EUR' };
            case 'de_1':
                return { locale: 'de-DE', currency: 'EUR' };
            case 'de_2':
                return { locale: 'de-DE', currency: 'EUR' };
            case 'ja':
                return { locale: 'ja-JP', currency: 'JPY' };
            case 'ar_1':
                return { locale: 'en-US', currency: 'USD' };
            case 'ar_2':
                return { locale: 'ar-SA', currency: 'SAR' };
            case 'vi':
                return { locale: 'vi-VN', currency: 'VND' };
            case 'pseudo':
                return { locale: 'en-US', currency: 'USD' };
            case 'pt-br':
                return { locale: 'pt-BR', currency: 'BRL' };
            default:
                return { locale: 'en-US', currency: 'USD' };
        }
    }

    // Render items to the DOM
    function renderItems() {
        const { locale, currency } = getLocaleAndCurrency(currentLanguage);
        
        itemsContainer.innerHTML = '';
        items.forEach(item => {
            const itemElement = document.createElement('div');
            itemElement.className = 'item';
            
            const ownedText = translations.ui?.owned || 'Owned: {count}';
            const buyText = translations.ui?.buy || 'Buy';
            const sellText = translations.ui?.sell || 'Sell';
            const quantityText = translations.ui?.quantity || 'Quantity';
            
            const formattedPrice = formatCurrency(item.price, locale, currency);
            
            itemElement.innerHTML = `
                <h3>${item.name}</h3>
                <p class="item-price">${formattedPrice}</p>
                <p>${ownedText.replace('{count}', item.quantity)}</p>
                <div class="quantity-input">
                    <label for="quantity-${item.id}">${quantityText}:</label>
                    <input type="number" id="quantity-${item.id}" min="0" value="0">
                </div>
                <div class="buttons">
                    <button class="buy-button" data-id="${item.id}">${buyText}</button>
                    <button class="sell-button" data-id="${item.id}">${sellText}</button>
                </div>
            `;
            itemsContainer.appendChild(itemElement);
        });

        // Add event listeners to buttons
        document.querySelectorAll('.buy-button').forEach(button => {
            button.addEventListener('click', () => {
                const itemId = parseInt(button.getAttribute('data-id'));
                const quantityInput = document.getElementById(`quantity-${itemId}`);
                const quantity = parseInt(quantityInput.value) || 0;
                buyItem(itemId, quantity);
            });
        });

        document.querySelectorAll('.sell-button').forEach(button => {
            button.addEventListener('click', () => {
                const itemId = parseInt(button.getAttribute('data-id'));
                sellItem(itemId);
            });
        });
    }

    // Buy an item
    function buyItem(itemId, quantity) {
        const item = items.find(item => item.id === itemId);
        const totalPrice = item.price * quantity;
        
        if (quantity === 0) {
            return;
        }
        
        if (totalPrice > remainingBudget) {
            alert(translations.ui?.not_enough_money || 'Not enough money!');
            return;
        }
        
        remainingBudget -= totalPrice;
        totalSpent += totalPrice;
        item.quantity += quantity;
        updateBudget();
        renderItems();
    }

    // Sell an item
    function sellItem(itemId) {
        const item = items.find(item => item.id === itemId);
        if (item.quantity > 0) {
            remainingBudget += item.price;
            totalSpent -= item.price;
            item.quantity--;
            updateBudget();
            renderItems();
        }
    }

    // Update budget display
    function updateBudget() {
        const { locale, currency } = getLocaleAndCurrency(currentLanguage);
        
        const remainingBudgetText = translations.ui?.remaining_budget || 'Remaining budget: {amount}';
        const totalSpentText = translations.ui?.total_spent || 'Total spent: {amount}';
        
        const formattedRemainingBudget = formatCurrency(remainingBudget, locale, currency);
        const formattedTotalSpent = formatCurrency(totalSpent, locale, currency);
        
        remainingBudgetElement.textContent = remainingBudgetText.replace('{amount}', formattedRemainingBudget);
        totalSpentElement.textContent = totalSpentText.replace('{amount}', formattedTotalSpent);
    }

    // Reset the app
    function resetApp() {
        remainingBudget = 100000000000;
        totalSpent = 0;
        items.forEach(item => item.quantity = 0);
        updateBudget();
        renderItems();
    }

    // Update UI based on translations
    function updateUI() {
        document.querySelector('h1').textContent = translations.ui?.title || 'Spend Bill Gates\' Money';
        document.querySelector('label[for="language"]').textContent = translations.ui?.select_language || 'Select Language:';
        document.body.setAttribute('data-lang', currentLanguage)
        document.getElementById('reset-button').textContent = translations.ui?.reset || 'Reset';
        
        // Update item names using translation keys
        items.forEach(item => {
            const translatedName = translations.ui?.items?.[item.translationKey] || item.name;
            item.name = translatedName;
        });
        
        renderItems();
        updateBudget();
    }

    // Event listeners
    resetButton.addEventListener('click', resetApp);
    languageSelector.addEventListener('change', (event) => {
        loadTranslations(event.target.value);
    });

    // Initialize the app
    init();
});