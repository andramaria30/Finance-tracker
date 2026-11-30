// State variables
        let transactions = [];
        
        // DOM elements
        const descriptionInput = document.getElementById('description');
        const amountInput = document.getElementById('amount');
        const addButton = document.getElementById('add-btn');
        const transactionsBody = document.getElementById('transactions-body');
        const balanceDisplay = document.getElementById('balance');
        const emptyState = document.getElementById('empty-state');
        const themeToggle = document.getElementById('theme-toggle');
        const moonIcon = document.querySelector('.moon-icon');
        const sunIcon = document.querySelector('.sun-icon');
        const resetButton = document.getElementById('reset-btn');
        const resetModal = document.getElementById('reset-modal');
        const cancelResetButton = document.getElementById('cancel-reset');
        const confirmResetButton = document.getElementById('confirm-reset');
        
        // Theme toggle functionality
        themeToggle.addEventListener('click', () => {
            const html = document.documentElement;
            const currentTheme = html.getAttribute('data-theme');
            const newTheme = currentTheme === 'light' ? 'dark' : 'light';
            html.setAttribute('data-theme', newTheme);
            // Update the button icon
            if (newTheme === 'dark') {
                moonIcon.style.display = 'none';
                sunIcon.style.display = 'block';
            } else {
                moonIcon.style.display = 'block';
                sunIcon.style.display = 'none';
            }
            // Save user preference
            localStorage.setItem('finance-tracker-theme', newTheme);
        });
        
        // Load saved theme preference
        const savedTheme = localStorage.getItem('finance-tracker-theme');
        if (savedTheme) {
            document.documentElement.setAttribute('data-theme', savedTheme);
            if (savedTheme === 'dark') {
                moonIcon.style.display = 'none';
                sunIcon.style.display = 'block';
            }
        }
        
        // Reset functionality
        resetButton.addEventListener('click', () => {
            // Only show reset modal if there are transactions to reset
            if (transactions.length > 0) {
                resetModal.style.display = 'flex';
            } else {
                alert('No transactions to reset');
            }
        });
        
        cancelResetButton.addEventListener('click', () => {
            resetModal.style.display = 'none';
        });
        
        confirmResetButton.addEventListener('click', () => {
            // Clear all transactions
            transactions = [];
            // Save to localStorage (empty array)
            saveTransactions();
            // Update UI
            renderTransactions();
            updateBalance();
            // Hide modal
            resetModal.style.display = 'none';
        });
        
        // Close modal when clicking outside
        resetModal.addEventListener('click', (event) => {
            if (event.target === resetModal) {
                resetModal.style.display = 'none';
            }
        });
        
        // Add transaction
        function addTransaction() {
            const description = descriptionInput.value.trim();
            const amount = amountInput.value.trim();
            if (!description || !amount) {
                alert('Please enter both description and amount');
                return;
            }
            const numAmount = parseFloat(amount);
            if (isNaN(numAmount)) {
                alert('Invalid amount');
                return;
            }
            const newTransaction = { description, amount: numAmount };
            transactions.push(newTransaction);
            // Clear inputs
            descriptionInput.value = '';
            amountInput.value = '';
            descriptionInput.focus();
            // Save to localStorage
            saveTransactions();
            // Update UI
            renderTransactions();
            updateBalance();
        }
        
        // Render transactions
        function renderTransactions() {
            transactionsBody.innerHTML = '';
            if (transactions.length === 0) {
                emptyState.style.display = 'block';
            } else {
                emptyState.style.display = 'none';
                transactions.forEach((transaction, index) => {
                    const row = document.createElement('tr');
                    const descCell = document.createElement('td');
                    descCell.textContent = transaction.description;
                    const amountCell = document.createElement('td');
                    amountCell.textContent = `$${Math.abs(transaction.amount).toFixed(2)}`;
                    amountCell.className = 'amount';
                    if (transaction.amount > 0) {
                        amountCell.classList.add('positive');
                        amountCell.textContent = '+' + amountCell.textContent;
                    } else if (transaction.amount < 0) {
                        amountCell.classList.add('negative');
                        amountCell.textContent = '-' + amountCell.textContent;
                    }
                    row.appendChild(descCell);
                    row.appendChild(amountCell);
                    transactionsBody.appendChild(row);
                });
            }
        }
        
        // Calculate and update balance
        function updateBalance() {
            const balance = transactions.reduce((total, transaction) =>
                total + transaction.amount, 0);
            balanceDisplay.textContent = `Balance: $${balance.toFixed(2)}`;
            if (balance > 0) {
                balanceDisplay.style.borderLeftColor = 'var(--success-color)';
            } else if (balance < 0) {
                balanceDisplay.style.borderLeftColor = 'var(--danger-color)';
            } else {
                balanceDisplay.style.borderLeftColor = 'var(--text-secondary)';
            }
        }
        
        // Save transactions to localStorage
        function saveTransactions() {
            localStorage.setItem('finance-tracker-data', JSON.stringify(transactions));
        }
        
        // Load transactions from localStorage
        function loadTransactions() {
            const savedData = localStorage.getItem('finance-tracker-data');
            if (savedData) {
                transactions = JSON.parse(savedData);
                renderTransactions();
                updateBalance();
            }
        }
        
        // Event listeners
        addButton.addEventListener('click', addTransaction);
        
        // Handle enter key in inputs
        descriptionInput.addEventListener('keypress', function(event) {
            if (event.key === 'Enter') {
                amountInput.focus();
            }
        });
        
        amountInput.addEventListener('keypress', function(event) {
            if (event.key === 'Enter') {
                addTransaction();
            }
        });
        
        // Load data on startup
        window.addEventListener('load', loadTransactions);
        
        // Initial render
        renderTransactions();
