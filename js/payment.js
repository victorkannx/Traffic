// Flutterwave Payment Integration for Traffic Opportunity

// Configuration
const FLUTTERWAVE_CONFIG = {
    publicKey: "YOUR_FLUTTERWAVE_PUBLIC_KEY", // Replace with your actual public key
    amount: 300, // $3 in cents
    currency: "USD",
    redirectUrl: window.location.origin + "/?status=success",
    txRef: generateTransactionRef(),
    customizations: {
        title: "Traffic Opportunity",
        description: "The Pinterest Traffic Opportunity - Premium Publication + Private Community",
        logo: "https://via.placeholder.com/200x200?text=Traffic+Opportunity"
    }
};

// Generate unique transaction reference
function generateTransactionRef() {
    return `TO_${Date.now()}_${Math.floor(Math.random() * 1000000)}`;
}

// Initialize payment buttons
document.addEventListener('DOMContentLoaded', function() {
    const buyButtons = document.querySelectorAll('#buyBtn, #buyBtn2, #buyBtn3, #buyBtn4');
    buyButtons.forEach(button => {
        button.addEventListener('click', initiatePayment);
    });

    // Handle FAQ accordion
    const faqQuestions = document.querySelectorAll('.faq-question');
    faqQuestions.forEach(question => {
        question.addEventListener('click', function() {
            const faqItem = this.parentElement;
            faqItem.classList.toggle('open');

            // Close other open items
            document.querySelectorAll('.faq-item.open').forEach(item => {
                if (item !== faqItem) {
                    item.classList.remove('open');
                }
            });
        });
    });

    // Check for payment status in URL
    checkPaymentStatus();
});

// Main payment initiation function
function initiatePayment(e) {
    e.preventDefault();

    // Get user email from form or prompt
    const userEmail = promptForEmail();
    
    if (!userEmail) {
        alert('Please provide a valid email to continue.');
        return;
    }

    // Validate email format
    if (!isValidEmail(userEmail)) {
        alert('Please provide a valid email address.');
        return;
    }

    // Show loading state
    showLoadingState();

    // Initialize Flutterwave payment
    FlutterwaveCheckout({
        public_key: FLUTTERWAVE_CONFIG.publicKey,
        tx_ref: FLUTTERWAVE_CONFIG.txRef,
        amount: FLUTTERWAVE_CONFIG.amount,
        currency: FLUTTERWAVE_CONFIG.currency,
        payment_options: "card,mobilemoney,ussd",
        customer: {
            email: userEmail,
            phone_number: promptForPhoneNumber() || "",
            name: promptForName() || "Valued Customer"
        },
        customizations: {
            title: FLUTTERWAVE_CONFIG.customizations.title,
            description: FLUTTERWAVE_CONFIG.customizations.description,
            logo: FLUTTERWAVE_CONFIG.customizations.logo
        },
        callback: handlePaymentCallback,
        onclose: handlePaymentClose,
        redirect: FLUTTERWAVE_CONFIG.redirectUrl
    });
}

// Handle payment callback
function handlePaymentCallback(response) {
    console.log('Payment Response:', response);

    hideLoadingState();

    if (response.status === 'successful') {
        // Payment successful
        handlePaymentSuccess(response);
    } else if (response.status === 'pending') {
        // Payment pending
        handlePaymentPending(response);
    } else {
        // Payment failed
        handlePaymentFailure(response);
    }
}

// Handle successful payment
function handlePaymentSuccess(response) {
    // Store transaction details
    const transactionData = {
        transactionId: response.transaction_id,
        email: response.customer.email,
        amount: response.amount,
        currency: response.currency,
        status: 'completed',
        timestamp: new Date().toISOString()
    };

    localStorage.setItem('lastTransaction', JSON.stringify(transactionData));

    // Show success modal
    showSuccessModal(response);

    // Send confirmation email (you'll need to set up a backend endpoint)
    sendConfirmationEmail(response.customer.email, transactionData);

    // Redirect to download/access page
    setTimeout(() => {
        window.location.href = '/success.html?txRef=' + response.tx_ref;
    }, 5000);
}

// Handle pending payment
function handlePaymentPending(response) {
    alert('Your payment is being processed. Please check your email for confirmation.');
    console.log('Pending Payment:', response);
}

// Handle failed payment
function handlePaymentFailure(response) {
    hideLoadingState();
    alert('Payment failed. Please try again or contact support.\n\nError: ' + (response.message || 'Unknown error'));
    console.log('Failed Payment:', response);
}

// Handle payment modal close
function handlePaymentClose() {
    hideLoadingState();
    console.log('Payment modal closed');
}

// Validate email
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Prompt for user information
function promptForEmail() {
    return prompt('Please enter your email address:') || '';
}

function promptForName() {
    return prompt('Please enter your name (optional):') || '';
}

function promptForPhoneNumber() {
    return prompt('Please enter your phone number (optional):') || '';
}

// Show success modal
function showSuccessModal(response) {
    const modal = document.createElement('div');
    modal.className = 'payment-success-modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h2>🎉 Payment Successful!</h2>
            </div>
            <div class="modal-body">
                <p>Thank you for your purchase!</p>
                <p>You now have instant access to:</p>
                <ul>
                    <li>✓ The Pinterest Traffic Opportunity Publication</li>
                    <li>✓ Private Community Access</li>
                    <li>✓ Lifetime Updates</li>
                </ul>
                <p><strong>Check your email for access instructions and a welcome message from our community.</strong></p>
                <div class="transaction-details">
                    <p><small>Transaction ID: ${response.transaction_id}</small></p>
                    <p><small>Amount: $${(response.amount / 100).toFixed(2)}</small></p>
                </div>
            </div>
            <div class="modal-footer">
                <p>Redirecting you to your dashboard...</p>
            </div>
        </div>
    `;

    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.7);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 10000;
    `;

    const content = modal.querySelector('.modal-content');
    content.style.cssText = `
        background: white;
        padding: 2rem;
        border-radius: 12px;
        max-width: 500px;
        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
        text-align: center;
    `;

    document.body.appendChild(modal);
}

// Show loading state
function showLoadingState() {
    const overlay = document.createElement('div');
    overlay.id = 'loading-overlay';
    overlay.innerHTML = `
        <div class="loading-spinner">
            <div class="spinner"></div>
            <p>Processing your payment...</p>
        </div>
    `;
    overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 9999;
    `;

    const spinner = overlay.querySelector('.spinner');
    spinner.style.cssText = `
        border: 4px solid #f3f3f3;
        border-top: 4px solid #FF6B6B;
        border-radius: 50%;
        width: 40px;
        height: 40px;
        animation: spin 1s linear infinite;
    `;

    // Add animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }
    `;
    document.head.appendChild(style);

    document.body.appendChild(overlay);
}

// Hide loading state
function hideLoadingState() {
    const overlay = document.getElementById('loading-overlay');
    if (overlay) {
        overlay.remove();
    }
}

// Check for payment status in URL
function checkPaymentStatus() {
    const urlParams = new URLSearchParams(window.location.search);
    const status = urlParams.get('status');
    const txRef = urlParams.get('txRef');

    if (status === 'success' && txRef) {
        console.log('Payment successful - Transaction Reference:', txRef);
        // Additional success handling if needed
    }
}

// Send confirmation email (backend integration)
function sendConfirmationEmail(email, transactionData) {
    // This should call your backend endpoint
    // Example implementation:
    /*
    fetch('/api/send-confirmation-email', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            email: email,
            transactionData: transactionData
        })
    })
    .then(response => response.json())
    .then(data => console.log('Email sent:', data))
    .catch(error => console.error('Error sending email:', error));
    */
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        initiatePayment,
        handlePaymentCallback,
        FLUTTERWAVE_CONFIG
    };
}