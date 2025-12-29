// ========================================
// UTM Transport Guide - Chatbot UI
// Basic UI Interactions (No conversation logic)
// ========================================

// ========================================
// Journey Context Sharing
// ========================================
const JourneyContext = {
    origin: null,
    destination: null,
    selectedRoute: null,
    selectedZone: null,
    lastAction: null,
    timestamp: null,
    unrecognizedCount: 0,
    offlineMode: false,
    
    update: function(data) {
        Object.assign(this, data);
        this.timestamp = new Date();
        console.log('Journey Context Updated:', this);
    },
    
    reset: function() {
        this.origin = null;
        this.destination = null;
        this.selectedRoute = null;
        this.selectedZone = null;
        this.lastAction = null;
        this.timestamp = null;
        this.unrecognizedCount = 0;
        console.log('Journey Context Reset');
    },
    
    getSummary: function() {
        let summary = [];
        if (this.origin && this.destination) {
            summary.push(`Route: ${this.origin} → ${this.destination}`);
        }
        if (this.selectedRoute) {
            summary.push(`Bus: ${this.selectedRoute}`);
        }
        if (this.selectedZone) {
            summary.push(`Parking: ${this.selectedZone} Zone`);
        }
        return summary.join(' | ');
    }
};

document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const chatMessages = document.getElementById('chatMessages');
    const messageInput = document.getElementById('messageInput');
    const sendButton = document.getElementById('sendButton');
    const quickReplyButtons = document.querySelectorAll('.quick-reply-button');
    const attachButton = document.querySelector('.attach-button');
    const emojiButton = document.querySelector('.emoji-button');
    const headerButtons = document.querySelectorAll('.header-icon-button');
    const backButton = document.querySelector('.back-button');
    const scrollIndicator = document.getElementById('scrollIndicator');

    // ========================================
    // Initialize UI
    // ========================================
    function initializeUI() {
        // Scroll to bottom of chat
        scrollToBottom();
        
        // Focus on input field
        messageInput.focus();
        
        // Add ripple effect to buttons
        addRippleEffect();
        
        // Add vibration effect to buttons
        addVibrationEffect();
        
        // Update time in status bar
        updateStatusBarTime();
        
        // Add hover effects to messages
        addMessageHoverEffects();
    }

    // ========================================
    // Scroll to Bottom
    // ========================================
    function scrollToBottom(smooth = true) {
        if (smooth) {
            chatMessages.scrollTo({
                top: chatMessages.scrollHeight,
                behavior: 'smooth'
            });
        } else {
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }
        
        // Hide scroll indicator when at bottom
        hideScrollIndicator();
    }
    
    // ========================================
    // Show/Hide Scroll Indicator
    // ========================================
    function showScrollIndicator() {
        if (scrollIndicator) {
            scrollIndicator.classList.add('visible');
        }
    }
    
    function hideScrollIndicator() {
        if (scrollIndicator) {
            scrollIndicator.classList.remove('visible');
        }
    }
    
    // ========================================
    // Check Scroll Position
    // ========================================
    function checkScrollPosition() {
        const scrollPosition = chatMessages.scrollTop + chatMessages.clientHeight;
        const scrollHeight = chatMessages.scrollHeight;
        const threshold = 100; // pixels from bottom
        
        if (scrollHeight - scrollPosition > threshold) {
            showScrollIndicator();
        } else {
            hideScrollIndicator();
        }
    }

    // ========================================
    // Update Status Bar Time
    // ========================================
    function updateStatusBarTime() {
        const timeElement = document.querySelector('.time');
        const now = new Date();
        const hours = now.getHours();
        const minutes = now.getMinutes().toString().padStart(2, '0');
        timeElement.textContent = `${hours}:${minutes}`;
    }

    // ========================================
    // Send Message Handler
    // ========================================
    function sendMessage() {
        const message = messageInput.value.trim();
        
        if (message === '') {
            // Shake animation for empty input
            shakeInput();
            return;
        }

        // Create user message element
        const userMessage = createUserMessage(message);
        
        // Append to chat
        chatMessages.appendChild(userMessage);
        
        // Clear input
        messageInput.value = '';
        
        // Scroll to bottom
        scrollToBottom();
        
        // Add animation class
        userMessage.classList.add('fade-in');
        
        // Process the message
        processUserMessage(message);
    }
    
    // ========================================
    // Process User Message with Error Handling
    // ========================================
    function processUserMessage(message) {
        const lowerMessage = message.toLowerCase();
        
        // Check for offline mode simulation
        if (lowerMessage.includes('offline') || lowerMessage.includes('no internet')) {
            JourneyContext.offlineMode = true;
            showOfflineModeMessage();
            return;
        }
        
        // Check for help or main menu
        if (lowerMessage === 'help' || lowerMessage === 'menu' || lowerMessage === 'main menu') {
            showMainMenu();
            return;
        }
        
        // Check for reset
        if (lowerMessage === 'reset' || lowerMessage === 'start over') {
            JourneyContext.reset();
            showResetMessage();
            return;
        }
        
        // Try to match directions pattern (e.g., "KTC to Library")
        const directionsPattern = /(\w+)\s+(to|→|-)\s*(\w+)/i;
        const directionsMatch = message.match(directionsPattern);
        
        if (directionsMatch) {
            const origin = directionsMatch[1].toUpperCase();
            const destination = directionsMatch[3].toUpperCase();
            handleTextDirections(origin, destination);
            return;
        }
        
        // Check for ambiguous queries
        if (isAmbiguousQuery(lowerMessage)) {
            JourneyContext.unrecognizedCount++;
            showAmbiguousQueryMessage(message);
            
            // After 3 unrecognized inputs, show escalation
            if (JourneyContext.unrecognizedCount >= 3) {
                setTimeout(() => showEscalationMessage(), 2000);
            }
            return;
        }
        
        // Default: unrecognized input
        JourneyContext.unrecognizedCount++;
        showUnrecognizedMessage(message);
        
        // After 3 unrecognized inputs, show escalation
        if (JourneyContext.unrecognizedCount >= 3) {
            setTimeout(() => showEscalationMessage(), 2000);
        }
    }
    
    // ========================================
    // Handle Text-based Directions
    // ========================================
    function handleTextDirections(origin, destination) {
        // Validate locations
        const validLocations = ['KTC', 'FE', 'FC', 'Library', 'KDOJ'];
        
        if (!validLocations.includes(origin) || !validLocations.includes(destination)) {
            showInvalidLocationMessage(origin, destination);
            return;
        }
        
        // Reset unrecognized count on successful input
        JourneyContext.unrecognizedCount = 0;
        
        // Create directions key
        const directions = `${origin}-${destination}`;
        
        // Update context
        JourneyContext.update({
            origin: origin,
            destination: destination,
            lastAction: 'directions'
        });
        
        // Show typing indicator
        setTimeout(() => {
            const typingIndicator = showTypingIndicator();
            chatMessages.appendChild(typingIndicator);
            scrollToBottom();
            
            setTimeout(() => {
                typingIndicator.remove();
                showDirectionsWithFollowUp(directions);
            }, 800);
        }, 300);
    }
    
    // ========================================
    // Check for Ambiguous Query
    // ========================================
    function isAmbiguousQuery(message) {
        const ambiguousPatterns = [
            /bus/i,
            /parking/i,
            /direction/i,
            /route/i,
            /schedule/i,
            /how to/i,
            /where is/i,
            /get to/i
        ];
        
        // Check if message is too short or matches ambiguous patterns
        if (message.length < 5) {
            return true;
        }
        
        // Check if message contains only ambiguous keywords
        for (const pattern of ambiguousPatterns) {
            if (pattern.test(message) && message.split(' ').length < 3) {
                return true;
            }
        }
        
        return false;
    }
    
    // ========================================
    // Show Ambiguous Query Message
    // ========================================
    function showAmbiguousQueryMessage(originalMessage) {
        const now = new Date();
        const time = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;
        
        const botMessage = document.createElement('div');
        botMessage.className = 'message message-bot fade-in';
        botMessage.innerHTML = `
            <div class="message-avatar">
                <svg width="28" height="28" viewBox="0 0 40 40" fill="none">
                    <circle cx="20" cy="20" r="20" fill="#FF9800"/>
                    <path d="M20 10C17.2386 10 15 12.2386 15 15V17H13C12.4477 17 12 17.4477 12 18V27C12 27.5523 12.4477 28 13 28H27C27.5523 28 28 27.5523 28 27V18C28 17.4477 27.5523 17 27 17H25V15C25 12.2386 22.7614 10 20 10ZM17 15C17 13.3431 18.3431 12 20 12C21.6569 12 23 13.3431 23 15V17H17V15Z" fill="white"/>
                </svg>
            </div>
            <div class="message-content">
                <div class="message-bubble error-message">
                    <p class="message-text">⚠️ I'm not sure what you mean by "${escapeHtml(originalMessage)}"</p>
                    <p class="message-text">Could you please be more specific?</p>
                    <p class="message-text">Try saying:</p>
                    <ul class="message-list">
                        <li>"KTC to Library"</li>
                        <li>"Directions to FE"</li>
                        <li>"Bus schedule"</li>
                        <li>"Parking at KTC"</li>
                    </ul>
                </div>
                <div class="message-meta">
                    <span class="message-time">${time}</span>
                    <svg class="message-check" width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <path d="M2 8L6 12L14 4" stroke="#FF9800" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                </div>
            </div>
        `;
        
        chatMessages.appendChild(botMessage);
        scrollToBottom();
        
        // Show recovery buttons
        showRecoveryButtons();
    }
    
    // ========================================
    // Show Unrecognized Message
    // ========================================
    function showUnrecognizedMessage(originalMessage) {
        const now = new Date();
        const time = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;
        
        const botMessage = document.createElement('div');
        botMessage.className = 'message message-bot fade-in';
        botMessage.innerHTML = `
            <div class="message-avatar">
                <svg width="28" height="28" viewBox="0 0 40 40" fill="none">
                    <circle cx="20" cy="20" r="20" fill="#FF9800"/>
                    <path d="M20 10C17.2386 10 15 12.2386 15 15V17H13C12.4477 17 12 17.4477 12 18V27C12 27.5523 12.4477 28 13 28H27C27.5523 28 28 27.5523 28 27V18C28 17.4477 27.5523 17 27 17H25V15C25 12.2386 22.7614 10 20 10ZM17 15C17 13.3431 18.3431 12 20 12C21.6569 12 23 13.3431 23 15V17H17V15Z" fill="white"/>
                </svg>
            </div>
            <div class="message-content">
                <div class="message-bubble error-message">
                    <p class="message-text">❓ I didn't understand "${escapeHtml(originalMessage)}"</p>
                    <p class="message-text">I'm still learning! Please try one of the options below:</p>
                </div>
                <div class="message-meta">
                    <span class="message-time">${time}</span>
                    <svg class="message-check" width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <path d="M2 8L6 12L14 4" stroke="#FF9800" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                </div>
            </div>
        `;
        
        chatMessages.appendChild(botMessage);
        scrollToBottom();
        
        // Show recovery buttons
        showRecoveryButtons();
    }
    
    // ========================================
    // Show Invalid Location Message
    // ========================================
    function showInvalidLocationMessage(origin, destination) {
        const now = new Date();
        const time = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;
        
        const botMessage = document.createElement('div');
        botMessage.className = 'message message-bot fade-in';
        botMessage.innerHTML = `
            <div class="message-avatar">
                <svg width="28" height="28" viewBox="0 0 40 40" fill="none">
                    <circle cx="20" cy="20" r="20" fill="#F57C00"/>
                    <path d="M20 10C17.2386 10 15 12.2386 15 15V17H13C12.4477 17 12 17.4477 12 18V27C12 27.5523 12.4477 28 13 28H27C27.5523 28 28 27.5523 28 27V18C28 17.4477 27.5523 17 27 17H25V15C25 12.2386 22.7614 10 20 10ZM17 15C17 13.3431 18.3431 12 20 12C21.6569 12 23 13.3431 23 15V17H17V15Z" fill="white"/>
                </svg>
            </div>
            <div class="message-content">
                <div class="message-bubble error-message">
                    <p class="message-text">📍 I couldn't find "${origin}" or "${destination}"</p>
                    <p class="message-text">Valid locations are: KTC, FE, FC, Library, KDOJ</p>
                    <p class="message-text">Please try again with valid locations.</p>
                </div>
                <div class="message-meta">
                    <span class="message-time">${time}</span>
                    <svg class="message-check" width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <path d="M2 8L6 12L14 4" stroke="#F57C00" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                </div>
            </div>
        `;
        
        chatMessages.appendChild(botMessage);
        scrollToBottom();
    }
    
    // ========================================
    // Show Offline Mode Message
    // ========================================
    function showOfflineModeMessage() {
        const now = new Date();
        const time = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;
        
        const botMessage = document.createElement('div');
        botMessage.className = 'message message-bot fade-in';
        botMessage.innerHTML = `
            <div class="message-avatar">
                <svg width="28" height="28" viewBox="0 0 40 40" fill="none">
                    <circle cx="20" cy="20" r="20" fill="#9E9E9E"/>
                    <path d="M20 10C17.2386 10 15 12.2386 15 15V17H13C12.4477 17 12 17.4477 12 18V27C12 27.5523 12.4477 28 13 28H27C27.5523 28 28 27.5523 28 27V18C28 17.4477 27.5523 17 27 17H25V15C25 12.2386 22.7614 10 20 10ZM17 15C17 13.3431 18.3431 12 20 12C21.6569 12 23 13.3431 23 15V17H17V15Z" fill="white"/>
                </svg>
            </div>
            <div class="message-content">
                <div class="message-bubble offline-message">
                    <p class="message-text">📴 You seem to be offline</p>
                    <p class="message-text">I'm operating in limited mode with cached data only.</p>
                    <p class="message-text">Some features may not be available.</p>
                </div>
                <div class="message-meta">
                    <span class="message-time">${time}</span>
                    <svg class="message-check" width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <path d="M2 8L6 12L14 4" stroke="#9E9E9E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                </div>
            </div>
        `;
        
        chatMessages.appendChild(botMessage);
        scrollToBottom();
        
        // Show recovery buttons
        showRecoveryButtons();
    }
    
    // ========================================
    // Show Escalation Message
    // ========================================
    function showEscalationMessage() {
        const now = new Date();
        const time = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;
        
        const botMessage = document.createElement('div');
        botMessage.className = 'message message-bot fade-in';
        botMessage.innerHTML = `
            <div class="message-avatar">
                <svg width="28" height="28" viewBox="0 0 40 40" fill="none">
                    <circle cx="20" cy="20" r="20" fill="#D32F2F"/>
                    <path d="M20 10C17.2386 10 15 12.2386 15 15V17H13C12.4477 17 12 17.4477 12 18V27C12 27.5523 12.4477 28 13 28H27C27.5523 28 28 27.5523 28 27V18C28 17.4477 27.5523 17 27 17H25V15C25 12.2386 22.7614 10 20 10ZM17 15C17 13.3431 18.3431 12 20 12C21.6569 12 23 13.3431 23 15V17H17V15Z" fill="white"/>
                </svg>
            </div>
            <div class="message-content">
                <div class="message-bubble escalation-message">
                    <p class="message-text">🆘 I'm having trouble understanding you</p>
                    <p class="message-text">For immediate assistance, please contact:</p>
                    <p class="message-text"><strong>UTM Transport Hotline:</strong> +60 7-555-1234</p>
                    <p class="message-text"><strong>Email:</strong> transport@utm.my</p>
                    <p class="message-text">Or type "reset" to start over.</p>
                </div>
                <div class="message-meta">
                    <span class="message-time">${time}</span>
                    <svg class="message-check" width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <path d="M2 8L6 12L14 4" stroke="#D32F2F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                </div>
            </div>
        `;
        
        chatMessages.appendChild(botMessage);
        scrollToBottom();
    }
    
    // ========================================
    // Show Reset Message
    // ========================================
    function showResetMessage() {
        const now = new Date();
        const time = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;
        
        const botMessage = document.createElement('div');
        botMessage.className = 'message message-bot fade-in';
        botMessage.innerHTML = `
            <div class="message-avatar">
                <svg width="28" height="28" viewBox="0 0 40 40" fill="none">
                    <circle cx="20" cy="20" r="20" fill="#003DA5"/>
                    <path d="M20 10C17.2386 10 15 12.2386 15 15V17H13C12.4477 17 12 17.4477 12 18V27C12 27.5523 12.4477 28 13 28H27C27.5523 28 28 27.5523 28 27V18C28 17.4477 27.5523 17 27 17H25V15C25 12.2386 22.7614 10 20 10ZM17 15C17 13.3431 18.3431 12 20 12C21.6569 12 23 13.3431 23 15V17H17V15Z" fill="white"/>
                </svg>
            </div>
            <div class="message-content">
                <div class="message-bubble">
                    <p class="message-text">🔄 Conversation reset!</p>
                    <p class="message-text">How can I help you today?</p>
                </div>
                <div class="message-meta">
                    <span class="message-time">${time}</span>
                    <svg class="message-check" width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <path d="M2 8L6 12L14 4" stroke="#003DA5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                </div>
            </div>
        `;
        
        chatMessages.appendChild(botMessage);
        scrollToBottom();
        
        // Show main menu buttons
        showMainMenuButtons();
    }
    
    // ========================================
    // Show Recovery Buttons
    // ========================================
    function showRecoveryButtons() {
        const recoveryDiv = document.createElement('div');
        recoveryDiv.className = 'quick-replies recovery-buttons';
        recoveryDiv.innerHTML = `
            <button class="quick-reply-button recovery-button" data-action="main-menu">
                <span class="quick-reply-icon">🏠</span>
                <div class="quick-reply-text">
                    <span class="quick-reply-en">Main Menu</span>
                </div>
            </button>
            <button class="quick-reply-button recovery-button" data-action="directions-help">
                <span class="quick-reply-icon">🧭</span>
                <div class="quick-reply-text">
                    <span class="quick-reply-en">Get Directions</span>
                </div>
            </button>
            <button class="quick-reply-button recovery-button" data-action="parking-help">
                <span class="quick-reply-icon">🅿️</span>
                <div class="quick-reply-text">
                    <span class="quick-reply-en">Check Parking</span>
                </div>
            </button>
        `;
        
        chatMessages.appendChild(recoveryDiv);
        scrollToBottom();
        
        // Add event listeners
        recoveryDiv.querySelectorAll('.recovery-button').forEach(button => {
            button.addEventListener('click', function() {
                handleRecoveryAction(this.dataset.action);
            });
        });
    }
    
    // ========================================
    // Handle Recovery Action
    // ========================================
    function handleRecoveryAction(action) {
        // Remove existing recovery buttons
        const existingRecovery = document.querySelectorAll('.recovery-buttons');
        existingRecovery.forEach(recovery => recovery.remove());
        
        // Reset unrecognized count
        JourneyContext.unrecognizedCount = 0;
        
        if (action === 'main-menu') {
            showMainMenu();
        } else if (action === 'directions-help') {
            const userMessage = createUserMessage('Get Directions');
            chatMessages.appendChild(userMessage);
            scrollToBottom();
            
            setTimeout(() => {
                const typingIndicator = showTypingIndicator();
                chatMessages.appendChild(typingIndicator);
                scrollToBottom();
                
                setTimeout(() => {
                    typingIndicator.remove();
                    const botResponse = createBotResponse('directions');
                    chatMessages.appendChild(botResponse);
                    scrollToBottom();
                }, 800);
            }, 300);
        } else if (action === 'parking-help') {
            const userMessage = createUserMessage('Check Parking');
            chatMessages.appendChild(userMessage);
            scrollToBottom();
            
            setTimeout(() => {
                const typingIndicator = showTypingIndicator();
                chatMessages.appendChild(typingIndicator);
                scrollToBottom();
                
                setTimeout(() => {
                    typingIndicator.remove();
                    const botResponse = createBotResponse('parking');
                    chatMessages.appendChild(botResponse);
                    scrollToBottom();
                }, 800);
            }, 300);
        }
    }
    
    // ========================================
    // Show Main Menu
    // ========================================
    function showMainMenuButtons() {
        const mainMenuDiv = document.createElement('div');
        mainMenuDiv.className = 'quick-replies main-menu-replies';
        mainMenuDiv.innerHTML = `
            <button class="quick-reply-button" data-action="shuttle-bus">
                <span class="quick-reply-icon">🚌</span>
                <div class="quick-reply-text">
                    <span class="quick-reply-en">Shuttle Bus Schedule & Route</span>
                    <span class="quick-reply-bm">Jadual & Laluan Bas</span>
                </div>
            </button>
            <button class="quick-reply-button" data-action="parking">
                <span class="quick-reply-icon">🅿️</span>
                <div class="quick-reply-text">
                    <span class="quick-reply-en">Parking Availability & Rules</span>
                    <span class="quick-reply-bm">Tempat Letak Kereta</span>
                </div>
            </button>
            <button class="quick-reply-button" data-action="directions">
                <span class="quick-reply-icon">🧭</span>
                <div class="quick-reply-text">
                    <span class="quick-reply-en">Directions to a Building</span>
                    <span class="quick-reply-bm">Arah ke Bangunan</span>
                </div>
            </button>
            <button class="quick-reply-button" data-action="other">
                <span class="quick-reply-icon">📋</span>
                <div class="quick-reply-text">
                    <span class="quick-reply-en">Other Options</span>
                    <span class="quick-reply-bm">Pilihan Lain</span>
                </div>
            </button>
        `;
        
        chatMessages.appendChild(mainMenuDiv);
        scrollToBottom();
        
        // Add event listeners
        mainMenuDiv.querySelectorAll('.quick-reply-button').forEach(button => {
            button.addEventListener('click', function() {
                handleQuickReply(this);
            });
        });
    }

    // ========================================
    // Create User Message Element
    // ========================================
    function createUserMessage(text) {
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message message-user fade-in';
        
        const now = new Date();
        const time = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;
        
        messageDiv.innerHTML = `
            <div class="message-content">
                <div class="message-bubble">
                    <p class="message-text">${escapeHtml(text)}</p>
                </div>
                <div class="message-meta">
                    <span class="message-time">${time}</span>
                    <svg class="message-check" width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <path d="M2 8L6 12L14 4" stroke="#003DA5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                    <span class="message-seen">
                        <span class="seen-icon">✓</span>
                        Seen at ${time}
                    </span>
                </div>
            </div>
        `;
        
        return messageDiv;
    }

    // ========================================
    // Escape HTML to prevent XSS
    // ========================================
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // ========================================
    // Shake Input Animation
    // ========================================
    function shakeInput() {
        const inputWrapper = document.querySelector('.input-wrapper');
        inputWrapper.classList.add('shake');
        
        setTimeout(() => {
            inputWrapper.classList.remove('shake');
        }, 400);
    }
    
    // ========================================
    // Add Vibration Effect to Buttons
    // ========================================
    function addVibrationEffect() {
        const buttons = document.querySelectorAll('button');
        
        buttons.forEach(button => {
            button.addEventListener('click', function() {
                // Add subtle vibration class
                this.classList.add('vibrate');
                
                setTimeout(() => {
                    this.classList.remove('vibrate');
                }, 100);
            });
        });
    }

    // ========================================
    // Quick Reply Button Handler
    // ========================================
    function handleQuickReply(button) {
        // Get English text from button
        const buttonTextEn = button.querySelector('.quick-reply-en').textContent;
        const buttonTextBm = button.querySelector('.quick-reply-bm').textContent;
        const fullText = `${buttonTextEn} (${buttonTextBm})`;
        
        // Disable all quick reply buttons during interaction
        disableQuickReplyButtons(true);
        
        // Create user message with quick reply text
        const userMessage = createUserMessage(fullText);
        chatMessages.appendChild(userMessage);
        scrollToBottom();
        
        // Show typing indicator after a short delay
        setTimeout(() => {
            const typingIndicator = showTypingIndicator();
            chatMessages.appendChild(typingIndicator);
            scrollToBottom();
            
            // Remove typing indicator and show bot response after 0.8s
            setTimeout(() => {
                typingIndicator.remove();
                
                // Create bot response
                const botResponse = createBotResponse(button.dataset.action);
                chatMessages.appendChild(botResponse);
                scrollToBottom();
                
                // Re-enable quick reply buttons
                disableQuickReplyButtons(false);
            }, 800);
        }, 300);
    }
    
    // ========================================
    // Disable/Enable Quick Reply Buttons
    // ========================================
    function disableQuickReplyButtons(disabled) {
        quickReplyButtons.forEach(button => {
            button.disabled = disabled;
        });
    }
    
    // ========================================
    // Create Bot Response
    // ========================================
    function createBotResponse(action) {
        const now = new Date();
        const time = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;
        
        let responseText = '';
        let showQuickReplies = false;
        
        switch(action) {
            case 'shuttle-bus':
                responseText = '🚌 Please select your origin and destination:';
                showQuickReplies = true;
                break;
            case 'parking':
                responseText = '🅿️ Please select a parking zone to check availability:';
                showQuickReplies = true;
                break;
            case 'directions':
                responseText = '🧭 Please enter your origin and destination (e.g., "KTC to Library")';
                showQuickReplies = true;
                break;
            case 'other':
                responseText = '📋 What other information do you need help with?';
                break;
            default:
                responseText = 'How can I help you?';
        }
        
        const botMessage = document.createElement('div');
        botMessage.className = 'message message-bot fade-in';
        botMessage.innerHTML = `
            <div class="message-avatar">
                <svg width="28" height="28" viewBox="0 0 40 40" fill="none">
                    <circle cx="20" cy="20" r="20" fill="#003DA5"/>
                    <path d="M20 10C17.2386 10 15 12.2386 15 15V17H13C12.4477 17 12 17.4477 12 18V27C12 27.5523 12.4477 28 13 28H27C27.5523 28 28 27.5523 28 27V18C28 17.4477 27.5523 17 27 17H25V15C25 12.2386 22.7614 10 20 10ZM17 15C17 13.3431 18.3431 12 20 12C21.6569 12 23 13.3431 23 15V17H17V15Z" fill="white"/>
                </svg>
            </div>
            <div class="message-content">
                <div class="message-bubble">
                    <p class="message-text">${responseText}</p>
                </div>
                <div class="message-meta">
                    <span class="message-time">${time}</span>
                    <svg class="message-check" width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <path d="M2 8L6 12L14 4" stroke="#003DA5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                </div>
            </div>
        `;
        
        if (showQuickReplies) {
            const quickRepliesDiv = document.createElement('div');
            
            if (action === 'directions') {
                quickRepliesDiv.className = 'quick-replies directions-examples';
                quickRepliesDiv.innerHTML = `
                    <button class="quick-reply-button directions-example" data-directions="KTC-Library">
                        <span class="quick-reply-icon">🧭</span>
                        <div class="quick-reply-text">
                            <span class="quick-reply-en">KTC to Library</span>
                        </div>
                    </button>
                    <button class="quick-reply-button directions-example" data-directions="FE-KDOJ">
                        <span class="quick-reply-icon">🧭</span>
                        <div class="quick-reply-text">
                            <span class="quick-reply-en">FE to KDOJ</span>
                        </div>
                    </button>
                    <button class="quick-reply-button directions-example" data-directions="Library-FC">
                        <span class="quick-reply-icon">🧭</span>
                        <div class="quick-reply-text">
                            <span class="quick-reply-en">Library to FC</span>
                        </div>
                    </button>
                `;
                
                // Add event listeners to directions example buttons
                quickRepliesDiv.querySelectorAll('.directions-example').forEach(button => {
                    button.addEventListener('click', function() {
                        handleDirectionsSelection(this.dataset.directions);
                    });
                });
            } else if (action === 'shuttle-bus') {
                quickRepliesDiv.className = 'quick-replies route-selection-replies';
                quickRepliesDiv.innerHTML = `
                    <button class="quick-reply-button route-button" data-route="KDOJ-FE">
                        <span class="quick-reply-icon">🚌</span>
                        <div class="quick-reply-text">
                            <span class="quick-reply-en">KDOJ → FE</span>
                        </div>
                    </button>
                    <button class="quick-reply-button route-button" data-route="KTC-FC">
                        <span class="quick-reply-icon">🚌</span>
                        <div class="quick-reply-text">
                            <span class="quick-reply-en">KTC → FC</span>
                        </div>
                    </button>
                    <button class="quick-reply-button route-button" data-route="FE-Library">
                        <span class="quick-reply-icon">🚌</span>
                        <div class="quick-reply-text">
                            <span class="quick-reply-en">FE → Library</span>
                        </div>
                    </button>
                `;
                
                // Add event listeners to route buttons
                quickRepliesDiv.querySelectorAll('.route-button').forEach(button => {
                    button.addEventListener('click', function() {
                        handleRouteSelection(this.dataset.route);
                    });
                });
            } else if (action === 'parking') {
                quickRepliesDiv.className = 'quick-replies parking-zone-replies';
                quickRepliesDiv.innerHTML = `
                    <button class="quick-reply-button parking-zone-button" data-zone="FE">
                        <span class="quick-reply-icon">🅿️</span>
                        <div class="quick-reply-text">
                            <span class="quick-reply-en">Near Faculty of Engineering (FE)</span>
                        </div>
                    </button>
                    <button class="quick-reply-button parking-zone-button" data-zone="Library">
                        <span class="quick-reply-icon">🅿️</span>
                        <div class="quick-reply-text">
                            <span class="quick-reply-en">Near Library</span>
                        </div>
                    </button>
                    <button class="quick-reply-button parking-zone-button" data-zone="KTC">
                        <span class="quick-reply-icon">🅿️</span>
                        <div class="quick-reply-text">
                            <span class="quick-reply-en">Near KTC</span>
                        </div>
                    </button>
                `;
                
                // Add event listeners to parking zone buttons
                quickRepliesDiv.querySelectorAll('.parking-zone-button').forEach(button => {
                    button.addEventListener('click', function() {
                        handleParkingZoneSelection(this.dataset.zone);
                    });
                });
            }
            
            chatMessages.appendChild(botMessage);
            chatMessages.appendChild(quickRepliesDiv);
            
            return botMessage;
        }
        
        return botMessage;
    }
    
    // ========================================
    // Handle Route Selection
    // ========================================
    function handleRouteSelection(route) {
        // Remove existing route selection quick replies
        const existingReplies = document.querySelectorAll('.route-selection-replies');
        existingReplies.forEach(reply => reply.remove());
        
        // Create user message with selected route
        const routeNames = {
            'KDOJ-FE': 'KDOJ → FE',
            'KTC-FC': 'KTC → FC',
            'FE-Library': 'FE → Library'
        };
        
        // Update journey context
        JourneyContext.update({
            selectedRoute: route,
            lastAction: 'shuttle-bus'
        });
        
        const userMessage = createUserMessage(routeNames[route]);
        chatMessages.appendChild(userMessage);
        scrollToBottom();
        
        // Show typing indicator
        setTimeout(() => {
            const typingIndicator = showTypingIndicator();
            chatMessages.appendChild(typingIndicator);
            scrollToBottom();
            
            // Show route result after 0.8s
            setTimeout(() => {
                typingIndicator.remove();
                const routeResult = createRouteResultCard(route);
                chatMessages.appendChild(routeResult);
                scrollToBottom();
                
                // Show contextual follow-up
                setTimeout(() => showContextualFollowUp(), 1000);
            }, 800);
        }, 300);
    }
    
    // ========================================
    // Create Route Result Card
    // ========================================
    function createRouteResultCard(route) {
        const now = new Date();
        const time = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;
        
        // Simulated route data
        const routeData = {
            'KDOJ-FE': {
                routeName: 'Route B07',
                nextBusTime: getNextBusTime(5),
                status: 'on-time',
                statusText: 'On time',
                walkingTime: '3 min',
                stops: ['KDOJ', 'KTC', 'Library', 'FE'],
                occupancy: 'Moderate',
                occupancyPercent: 65,
                alternative: 'Route A12 (via KDOJ Main)'
            },
            'KTC-FC': {
                routeName: 'Route A05',
                nextBusTime: getNextBusTime(2),
                status: 'delay',
                statusText: '2-5 min delay',
                walkingTime: '2 min',
                stops: ['KTC', 'KDOJ', 'FC'],
                occupancy: 'High',
                occupancyPercent: 85,
                alternative: 'Route B03 (via Library)'
            },
            'FE-Library': {
                routeName: 'Route C02',
                nextBusTime: getNextBusTime(8),
                status: 'cancelled',
                statusText: '>5 min delay',
                walkingTime: '4 min',
                stops: ['FE', 'Library'],
                occupancy: 'Low',
                occupancyPercent: 30,
                alternative: 'Walk (5 min) or Route A05'
            }
        };
        
        const data = routeData[route];
        const statusBadge = getStatusBadge(data.status, data.statusText);
        const occupancyBar = getOccupancyBar(data.occupancyPercent);
        
        const botMessage = document.createElement('div');
        botMessage.className = 'message message-bot fade-in';
        botMessage.innerHTML = `
            <div class="message-avatar">
                <svg width="28" height="28" viewBox="0 0 40 40" fill="none">
                    <circle cx="20" cy="20" r="20" fill="#003DA5"/>
                    <path d="M20 10C17.2386 10 15 12.2386 15 15V17H13C12.4477 17 12 17.4477 12 18V27C12 27.5523 12.4477 28 13 28H27C27.5523 28 28 27.5523 28 27V18C28 17.4477 27.5523 17 27 17H25V15C25 12.2386 22.7614 10 20 10ZM17 15C17 13.3431 18.3431 12 20 12C21.6569 12 23 13.3431 23 15V17H17V15Z" fill="white"/>
                </svg>
            </div>
            <div class="message-content">
                <div class="message-bubble route-result-card">
                    <div class="route-card-header">
                        <h3 class="route-name">${data.routeName}</h3>
                        ${statusBadge}
                    </div>
                    
                    <div class="route-info-grid">
                        <div class="info-item">
                            <span class="info-icon">⏰</span>
                            <div class="info-content">
                                <span class="info-label">Next Bus</span>
                                <span class="info-value">${data.nextBusTime}</span>
                            </div>
                        </div>
                        <div class="info-item">
                            <span class="info-icon">🚶</span>
                            <div class="info-content">
                                <span class="info-label">Walk to Stop</span>
                                <span class="info-value">${data.walkingTime}</span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="route-stops">
                        <span class="stops-label">Stops:</span>
                        <div class="stops-list">
                            ${data.stops.map((stop, index) => `
                                <span class="stop-badge ${index === 0 ? 'origin' : ''} ${index === data.stops.length - 1 ? 'destination' : ''}">
                                    ${stop}
                                </span>
                                ${index < data.stops.length - 1 ? '<span class="stop-arrow">→</span>' : ''}
                            `).join('')}
                        </div>
                    </div>
                    
                    <div class="occupancy-section">
                        <div class="occupancy-header">
                            <span class="occupancy-label">Occupancy Estimate</span>
                            <span class="occupancy-value">${data.occupancy} (${data.occupancyPercent}%)</span>
                        </div>
                        <div class="occupancy-bar-container">
                            ${occupancyBar}
                        </div>
                    </div>
                    
                    <div class="alternative-route">
                        <span class="alternative-icon">💡</span>
                        <span class="alternative-text">Alternative: ${data.alternative}</span>
                    </div>
                    
                    <div class="route-actions">
                        <button class="route-action-button" data-action="check-occupancy">
                            <span class="action-icon">👥</span>
                            <span>Yes, check occupancy</span>
                        </button>
                        <button class="route-action-button" data-action="timetable">
                            <span class="action-icon">📅</span>
                            <span>Show full timetable</span>
                        </button>
                    </div>
                </div>
                <div class="message-meta">
                    <span class="message-time">${time}</span>
                    <svg class="message-check" width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <path d="M2 8L6 12L14 4" stroke="#003DA5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                </div>
            </div>
        `;
        
        // Add event listeners to action buttons
        setTimeout(() => {
            botMessage.querySelectorAll('.route-action-button').forEach(button => {
                button.addEventListener('click', function() {
                    handleRouteAction(this.dataset.action, route);
                });
            });
        }, 100);
        
        return botMessage;
    }
    
    // ========================================
    // Get Status Badge
    // ========================================
    function getStatusBadge(status, text) {
        const badges = {
            'on-time': `<span class="status-badge status-green">🟢 ${text}</span>`,
            'delay': `<span class="status-badge status-yellow">🟡 ${text}</span>`,
            'cancelled': `<span class="status-badge status-red">🔴 ${text}</span>`
        };
        return badges[status] || badges['on-time'];
    }
    
    // ========================================
    // Get Occupancy Bar
    // ========================================
    function getOccupancyBar(percent) {
        let colorClass = 'occupancy-low';
        if (percent >= 80) colorClass = 'occupancy-high';
        else if (percent >= 50) colorClass = 'occupancy-medium';
        
        return `
            <div class="occupancy-bar">
                <div class="occupancy-fill ${colorClass}" style="width: ${percent}%"></div>
            </div>
        `;
    }
    
    // ========================================
    // Get Next Bus Time
    // ========================================
    function getNextBusTime(minutesFromNow) {
        const now = new Date();
        now.setMinutes(now.getMinutes() + minutesFromNow);
        const hours = now.getHours().toString().padStart(2, '0');
        const minutes = now.getMinutes().toString().padStart(2, '0');
        return `${hours}:${minutes}`;
    }
    
    // ========================================
    // Handle Route Action
    // ========================================
    function handleRouteAction(action, route) {
        if (action === 'check-occupancy') {
            showOccupancyCheck();
        } else if (action === 'timetable') {
            showTimetable();
        }
    }
    
    // ========================================
    // Show Occupancy Check
    // ========================================
    function showOccupancyCheck() {
        const loadingMessage = document.createElement('div');
        loadingMessage.className = 'message message-bot fade-in';
        loadingMessage.innerHTML = `
            <div class="message-avatar">
                <svg width="28" height="28" viewBox="0 0 40 40" fill="none">
                    <circle cx="20" cy="20" r="20" fill="#003DA5"/>
                    <path d="M20 10C17.2386 10 15 12.2386 15 15V17H13C12.4477 17 12 17.4477 12 18V27C12 27.5523 12.4477 28 13 28H27C27.5523 28 28 27.5523 28 27V18C28 17.4477 27.5523 17 27 17H25V15C25 12.2386 22.7614 10 20 10ZM17 15C17 13.3431 18.3431 12 20 12C21.6569 12 23 13.3431 23 15V17H17V15Z" fill="white"/>
                </svg>
            </div>
            <div class="message-content">
                <div class="message-bubble loading-card">
                    <div class="loading-overlay">
                        <div class="loading-spinner"></div>
                        <span class="loading-text">Checking occupancy...</span>
                    </div>
                </div>
            </div>
        `;
        
        chatMessages.appendChild(loadingMessage);
        scrollToBottom();
        
        // Simulate loading and show result
        setTimeout(() => {
            const now = new Date();
            const time = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;
            
            loadingMessage.innerHTML = `
                <div class="message-avatar">
                    <svg width="28" height="28" viewBox="0 0 40 40" fill="none">
                        <circle cx="20" cy="20" r="20" fill="#003DA5"/>
                        <path d="M20 10C17.2386 10 15 12.2386 15 15V17H13C12.4477 17 12 17.4477 12 18V27C12 27.5523 12.4477 28 13 28H27C27.5523 28 28 27.5523 28 27V18C28 17.4477 27.5523 17 27 17H25V15C25 12.2386 22.7614 10 20 10ZM17 15C17 13.3431 18.3431 12 20 12C21.6569 12 23 13.3431 23 15V17H17V15Z" fill="white"/>
                    </svg>
                </div>
                <div class="message-content">
                    <div class="message-bubble occupancy-result">
                        <h4 class="occupancy-result-title">👥 Current Occupancy</h4>
                        <div class="occupancy-result-value">65%</div>
                        <p class="occupancy-result-desc">Approximately 35 seats available</p>
                        <div class="occupancy-disclaimer">
                            <span class="disclaimer-icon">⚠️</span>
                            <span class="disclaimer-text">Accuracy: ~85% (based on recent data)</span>
                        </div>
                    </div>
                    <div class="message-meta">
                        <span class="message-time">${time}</span>
                        <svg class="message-check" width="16" height="16" viewBox="0 0 16 16" fill="none">
                            <path d="M2 8L6 12L14 4" stroke="#003DA5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                        </svg>
                    </div>
                </div>
            `;
            scrollToBottom();
        }, 2000);
    }
    
    // ========================================
    // Show Timetable
    // ========================================
    function showTimetable() {
        const now = new Date();
        const time = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;
        
        const timetableMessage = document.createElement('div');
        timetableMessage.className = 'message message-bot fade-in';
        timetableMessage.innerHTML = `
            <div class="message-avatar">
                <svg width="28" height="28" viewBox="0 0 40 40" fill="none">
                    <circle cx="20" cy="20" r="20" fill="#003DA5"/>
                    <path d="M20 10C17.2386 10 15 12.2386 15 15V17H13C12.4477 17 12 17.4477 12 18V27C12 27.5523 12.4477 28 13 28H27C27.5523 28 28 27.5523 28 27V18C28 17.4477 27.5523 17 27 17H25V15C25 12.2386 22.7614 10 20 10ZM17 15C17 13.3431 18.3431 12 20 12C21.6569 12 23 13.3431 23 15V17H17V15Z" fill="white"/>
                </svg>
            </div>
            <div class="message-content">
                <div class="message-bubble timetable-card">
                    <h4 class="timetable-title">📅 Full Timetable</h4>
                    <div class="timetable-list">
                        <div class="timetable-row">
                            <span class="timetable-time">08:00</span>
                            <span class="timetable-status status-green">On time</span>
                        </div>
                        <div class="timetable-row">
                            <span class="timetable-time">08:30</span>
                            <span class="timetable-status status-green">On time</span>
                        </div>
                        <div class="timetable-row">
                            <span class="timetable-time">09:00</span>
                            <span class="timetable-status status-yellow">2-5 min delay</span>
                        </div>
                        <div class="timetable-row">
                            <span class="timetable-time">09:30</span>
                            <span class="timetable-status status-green">On time</span>
                        </div>
                        <div class="timetable-row">
                            <span class="timetable-time">10:00</span>
                            <span class="timetable-status status-green">On time</span>
                        </div>
                    </div>
                </div>
                <div class="message-meta">
                    <span class="message-time">${time}</span>
                    <svg class="message-check" width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <path d="M2 8L6 12L14 4" stroke="#003DA5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                </div>
            </div>
        `;
        
        chatMessages.appendChild(timetableMessage);
        scrollToBottom();
    }
    
    // ========================================
    // Handle Parking Zone Selection
    // ========================================
    function handleParkingZoneSelection(zone) {
        // Remove existing parking zone quick replies
        const existingReplies = document.querySelectorAll('.parking-zone-replies');
        existingReplies.forEach(reply => reply.remove());
        
        // Create user message with selected zone
        const zoneNames = {
            'FE': 'Near Faculty of Engineering (FE)',
            'Library': 'Near Library',
            'KTC': 'Near KTC'
        };
        
        // Update journey context
        JourneyContext.update({
            selectedZone: zone,
            lastAction: 'parking'
        });
        
        const userMessage = createUserMessage(zoneNames[zone]);
        chatMessages.appendChild(userMessage);
        scrollToBottom();
        
        // Show typing indicator
        setTimeout(() => {
            const typingIndicator = showTypingIndicator();
            chatMessages.appendChild(typingIndicator);
            scrollToBottom();
            
            // Show parking dashboard after 0.8s
            setTimeout(() => {
                typingIndicator.remove();
                const parkingDashboard = createParkingDashboard(zone);
                chatMessages.appendChild(parkingDashboard);
                scrollToBottom();
                
                // Show contextual follow-up
                setTimeout(() => showContextualFollowUp(), 1000);
            }, 800);
        }, 300);
    }
    
    // ========================================
    // Create Parking Dashboard
    // ========================================
    function createParkingDashboard(zone) {
        const now = new Date();
        const time = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;
        
        // Simulated parking data
        const parkingData = {
            'FE': {
                available: 23,
                total: 50,
                lastUpdated: '2 min ago',
                rules: [
                    'Maximum parking: 2 hours',
                    'Staff permit required after 5PM',
                    'No overnight parking'
                ],
                fine: 'RM 50.00',
                alternative: 'Library Zone (15 spaces available)'
            },
            'Library': {
                available: 8,
                total: 40,
                lastUpdated: 'Just now',
                rules: [
                    'Maximum parking: 4 hours',
                    'Student permit required',
                    'Weekend parking allowed'
                ],
                fine: 'RM 30.00',
                alternative: 'KTC Zone (12 spaces available)'
            },
            'KTC': {
                available: 35,
                total: 60,
                lastUpdated: '1 min ago',
                rules: [
                    'Maximum parking: 3 hours',
                    'Visitor parking available',
                    'Reserved spots for staff'
                ],
                fine: 'RM 40.00',
                alternative: 'FE Zone (23 spaces available)'
            }
        };
        
        const data = parkingData[zone];
        const availabilityPercent = Math.round((data.available / data.total) * 100);
        const availabilityBar = getParkingAvailabilityBar(availabilityPercent);
        const availabilityStatus = getParkingStatus(availabilityPercent);
        
        const botMessage = document.createElement('div');
        botMessage.className = 'message message-bot fade-in';
        botMessage.innerHTML = `
            <div class="message-avatar">
                <svg width="28" height="28" viewBox="0 0 40 40" fill="none">
                    <circle cx="20" cy="20" r="20" fill="#003DA5"/>
                    <path d="M20 10C17.2386 10 15 12.2386 15 15V17H13C12.4477 17 12 17.4477 12 18V27C12 27.5523 12.4477 28 13 28H27C27.5523 28 28 27.5523 28 27V18C28 17.4477 27.5523 17 27 17H25V15C25 12.2386 22.7614 10 20 10ZM17 15C17 13.3431 18.3431 12 20 12C21.6569 12 23 13.3431 23 15V17H17V15Z" fill="white"/>
                </svg>
            </div>
            <div class="message-content">
                <div class="message-bubble parking-dashboard">
                    <div class="parking-header">
                        <h3 class="parking-title">🅿️ Parking Availability</h3>
                        ${availabilityStatus}
                    </div>
                    
                    <div class="availability-section">
                        <div class="availability-display">
                            <div class="availability-number">
                                <span class="available-count">${data.available}</span>
                                <span class="separator">/</span>
                                <span class="total-count">${data.total}</span>
                            </div>
                            <div class="availability-label">Available Spaces</div>
                        </div>
                        <div class="availability-bar-container">
                            ${availabilityBar}
                        </div>
                    </div>
                    
                    <div class="last-updated">
                        <span class="time-icon">🕐</span>
                        <span class="update-text">Last updated: ${data.lastUpdated}</span>
                    </div>
                    
                    <div class="parking-rules">
                        <h4 class="rules-title">
                            <span class="warning-icon">⚠️</span>
                            Parking Rules
                        </h4>
                        <ul class="rules-list">
                            ${data.rules.map(rule => `<li class="rule-item">${rule}</li>`).join('')}
                        </ul>
                    </div>
                    
                    <div class="fine-warning">
                        <div class="fine-icon">💰</div>
                        <div class="fine-content">
                            <span class="fine-label">Fine for violation</span>
                            <span class="fine-amount">${data.fine}</span>
                        </div>
                    </div>
                    
                    <div class="alternative-zones">
                        <h4 class="alternative-title">💡 Alternative Zones</h4>
                        <button class="alternative-zone-button" data-alternative="${data.alternative}">
                            <span class="alternative-zone-text">${data.alternative}</span>
                            <span class="arrow-icon">→</span>
                        </button>
                    </div>
                </div>
                <div class="message-meta">
                    <span class="message-time">${time}</span>
                    <svg class="message-check" width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <path d="M2 8L6 12L14 4" stroke="#003DA5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                </div>
            </div>
        `;
        
        // Add event listeners to alternative zone button
        setTimeout(() => {
            const altButton = botMessage.querySelector('.alternative-zone-button');
            if (altButton) {
                altButton.addEventListener('click', function() {
                    // Extract zone name from alternative text
                    const altText = this.dataset.alternative;
                    let newZone = 'Library';
                    if (altText.includes('KTC')) newZone = 'KTC';
                    else if (altText.includes('FE')) newZone = 'FE';
                    
                    // Remove current parking dashboard
                    this.closest('.message').remove();
                    
                    // Show new zone
                    handleParkingZoneSelection(newZone);
                });
            }
        }, 100);
        
        return botMessage;
    }
    
    // ========================================
    // Get Parking Availability Bar
    // ========================================
    function getParkingAvailabilityBar(percent) {
        let colorClass = 'availability-high';
        if (percent < 20) colorClass = 'availability-low';
        else if (percent < 50) colorClass = 'availability-medium';
        
        return `
            <div class="parking-availability-bar">
                <div class="parking-bar-fill ${colorClass}" style="width: ${percent}%"></div>
            </div>
        `;
    }
    
    // ========================================
    // Get Parking Status
    // ========================================
    function getParkingStatus(percent) {
        if (percent < 20) {
            return `<span class="parking-status-badge status-red">🔴 Limited</span>`;
        } else if (percent < 50) {
            return `<span class="parking-status-badge status-yellow">🟡 Moderate</span>`;
        } else {
            return `<span class="parking-status-badge status-green">🟢 Available</span>`;
        }
    }
    
    // ========================================
    // Handle Directions Selection
    // ========================================
    function handleDirectionsSelection(directions) {
        // Remove existing directions example quick replies
        const existingReplies = document.querySelectorAll('.directions-examples');
        existingReplies.forEach(reply => reply.remove());
        
        // Create user message with selected directions
        const directionNames = {
            'KTC-Library': 'KTC to Library',
            'FE-KDOJ': 'FE to KDOJ',
            'Library-FC': 'Library to FC'
        };
        
        // Update journey context
        const [origin, destination] = directions.split('-');
        JourneyContext.update({
            origin: origin,
            destination: destination,
            lastAction: 'directions'
        });
        
        const userMessage = createUserMessage(directionNames[directions]);
        chatMessages.appendChild(userMessage);
        scrollToBottom();
        
        // Show typing indicator
        setTimeout(() => {
            const typingIndicator = showTypingIndicator();
            chatMessages.appendChild(typingIndicator);
            scrollToBottom();
            
            // Show directions card after 0.8s
            setTimeout(() => {
                typingIndicator.remove();
                showDirectionsWithFollowUp(directions);
            }, 800);
        }, 300);
    }
    
    // ========================================
    // Create Directions Card
    // ========================================
    function createDirectionsCard(directions) {
        const now = new Date();
        const time = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;
        
        // Simulated directions data
        const directionsData = {
            'KTC-Library': {
                origin: 'KTC',
                destination: 'Library',
                walking: { distance: '450m', time: '6 min' },
                bus: { route: 'Route B07', waitTime: '3 min', totalTime: '8 min' },
                driving: { route: 'via Jalan Universiti', parking: 'Library Zone: 8 spaces' }
            },
            'FE-KDOJ': {
                origin: 'FE',
                destination: 'KDOJ',
                walking: { distance: '1.2km', time: '15 min' },
                bus: { route: 'Route A12', waitTime: '5 min', totalTime: '12 min' },
                driving: { route: 'via Jalan Kejuruteraan', parking: 'KDOJ Zone: 15 spaces' }
            },
            'Library-FC': {
                origin: 'Library',
                destination: 'FC',
                walking: { distance: '600m', time: '8 min' },
                bus: { route: 'Route C02', waitTime: '2 min', totalTime: '10 min' },
                driving: { route: 'via Jalan Perpustakaan', parking: 'FC Zone: 12 spaces' }
            }
        };
        
        const data = directionsData[directions];
        
        const botMessage = document.createElement('div');
        botMessage.className = 'message message-bot fade-in';
        botMessage.innerHTML = `
            <div class="message-avatar">
                <svg width="28" height="28" viewBox="0 0 40 40" fill="none">
                    <circle cx="20" cy="20" r="20" fill="#003DA5"/>
                    <path d="M20 10C17.2386 10 15 12.2386 15 15V17H13C12.4477 17 12 17.4477 12 18V27C12 27.5523 12.4477 28 13 28H27C27.5523 28 28 27.5523 28 27V18C28 17.4477 27.5523 17 27 17H25V15C25 12.2386 22.7614 10 20 10ZM17 15C17 13.3431 18.3431 12 20 12C21.6569 12 23 13.3431 23 15V17H17V15Z" fill="white"/>
                </svg>
            </div>
            <div class="message-content">
                <div class="message-bubble directions-card">
                    <div class="directions-header">
                        <h3 class="directions-title">🧭 Directions</h3>
                        <span class="directions-route">${data.origin} → ${data.destination}</span>
                    </div>
                    
                    <div class="directions-accordion">
                        <!-- Walking Accordion -->
                        <div class="accordion-item transport-walking" data-transport="walking">
                            <div class="accordion-header">
                                <div class="accordion-header-left">
                                    <span class="transport-icon">🚶</span>
                                    <div class="transport-info">
                                        <span class="transport-mode">Walking</span>
                                        <span class="transport-summary">${data.walking.distance} • ${data.walking.time}</span>
                                    </div>
                                </div>
                                <div class="accordion-chevron">
                                    <svg viewBox="0 0 24 24">
                                        <path d="M7 10l5 5 5-5z"/>
                                    </svg>
                                </div>
                            </div>
                            <div class="accordion-content">
                                <div class="accordion-body">
                                    <div class="route-details">
                                        <div class="route-detail-row">
                                            <span class="detail-icon">📏</span>
                                            <div>
                                                <span class="detail-label">Distance</span>
                                                <span class="detail-value">${data.walking.distance}</span>
                                            </div>
                                        </div>
                                        <div class="route-detail-row">
                                            <span class="detail-icon">⏱️</span>
                                            <div>
                                                <span class="detail-label">Duration</span>
                                                <span class="detail-value">${data.walking.time}</span>
                                            </div>
                                        </div>
                                        <div class="route-detail-row">
                                            <span class="detail-icon">🔥</span>
                                            <div>
                                                <span class="detail-label">Calories</span>
                                                <span class="detail-value">~${Math.round(parseInt(data.walking.distance) * 0.7)} kcal</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="map-preview" data-map="walking">
                                        <div class="map-placeholder">
                                            <span class="map-icon">🗺️</span>
                                            <span class="map-text">View Walking Route</span>
                                            <span class="map-tap-hint">Tap to expand</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        <!-- Bus Accordion -->
                        <div class="accordion-item transport-bus" data-transport="bus">
                            <div class="accordion-header">
                                <div class="accordion-header-left">
                                    <span class="transport-icon">🚌</span>
                                    <div class="transport-info">
                                        <span class="transport-mode">Bus</span>
                                        <span class="transport-summary">${data.bus.route} • ${data.bus.totalTime}</span>
                                    </div>
                                </div>
                                <div class="accordion-chevron">
                                    <svg viewBox="0 0 24 24">
                                        <path d="M7 10l5 5 5-5z"/>
                                    </svg>
                                </div>
                            </div>
                            <div class="accordion-content">
                                <div class="accordion-body">
                                    <div class="route-details">
                                        <div class="route-detail-row">
                                            <span class="detail-icon">🚌</span>
                                            <div>
                                                <span class="detail-label">Route</span>
                                                <span class="detail-value">${data.bus.route}</span>
                                            </div>
                                        </div>
                                        <div class="route-detail-row">
                                            <span class="detail-icon">⏰</span>
                                            <div>
                                                <span class="detail-label">Wait Time</span>
                                                <span class="detail-value">${data.bus.waitTime}</span>
                                            </div>
                                        </div>
                                        <div class="route-detail-row">
                                            <span class="detail-icon">⏱️</span>
                                            <div>
                                                <span class="detail-label">Total Time</span>
                                                <span class="detail-value">${data.bus.totalTime}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="map-preview" data-map="bus">
                                        <div class="map-placeholder">
                                            <span class="map-icon">🗺️</span>
                                            <span class="map-text">View Bus Route</span>
                                            <span class="map-tap-hint">Tap to expand</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        <!-- Driving Accordion -->
                        <div class="accordion-item transport-driving" data-transport="driving">
                            <div class="accordion-header">
                                <div class="accordion-header-left">
                                    <span class="transport-icon">🚗</span>
                                    <div class="transport-info">
                                        <span class="transport-mode">Driving</span>
                                        <span class="transport-summary">${data.driving.route}</span>
                                    </div>
                                </div>
                                <div class="accordion-chevron">
                                    <svg viewBox="0 0 24 24">
                                        <path d="M7 10l5 5 5-5z"/>
                                    </svg>
                                </div>
                            </div>
                            <div class="accordion-content">
                                <div class="accordion-body">
                                    <div class="route-details">
                                        <div class="route-detail-row">
                                            <span class="detail-icon">🛣️</span>
                                            <div>
                                                <span class="detail-label">Route</span>
                                                <span class="detail-value">${data.driving.route}</span>
                                            </div>
                                        </div>
                                        <div class="route-detail-row">
                                            <span class="detail-icon">🅿️</span>
                                            <div>
                                                <span class="detail-label">Parking</span>
                                                <span class="detail-value">${data.driving.parking}</span>
                                            </div>
                                        </div>
                                        <div class="route-detail-row">
                                            <span class="detail-icon">⏱️</span>
                                            <div>
                                                <span class="detail-label">Est. Time</span>
                                                <span class="detail-value">~5 min</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="map-preview" data-map="driving">
                                        <div class="map-placeholder">
                                            <span class="map-icon">🗺️</span>
                                            <span class="map-text">View Driving Route</span>
                                            <span class="map-tap-hint">Tap to expand</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="directions-actions">
                        <button class="directions-action-button" data-action="walking-route">
                            <span class="directions-action-icon">🚶</span>
                            <span>Walking Route</span>
                        </button>
                        <button class="directions-action-button" data-action="bus-schedule">
                            <span class="directions-action-icon">🚌</span>
                            <span>Bus Schedule</span>
                        </button>
                        <button class="directions-action-button" data-action="parking-info">
                            <span class="directions-action-icon">🅿️</span>
                            <span>Parking Info</span>
                        </button>
                    </div>
                </div>
                <div class="message-meta">
                    <span class="message-time">${time}</span>
                    <svg class="message-check" width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <path d="M2 8L6 12L14 4" stroke="#003DA5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                </div>
            </div>
        `;
        
        // Add event listeners to accordion headers
        setTimeout(() => {
            botMessage.querySelectorAll('.accordion-header').forEach(header => {
                header.addEventListener('click', function() {
                    const accordionItem = this.closest('.accordion-item');
                    const isActive = accordionItem.classList.contains('active');
                    
                    // Close all accordions
                    botMessage.querySelectorAll('.accordion-item').forEach(item => {
                        item.classList.remove('active');
                    });
                    
                    // Open clicked accordion if it wasn't active
                    if (!isActive) {
                        accordionItem.classList.add('active');
                    }
                });
            });
            
            // Add event listeners to map previews
            botMessage.querySelectorAll('.map-preview').forEach(map => {
                map.addEventListener('click', function() {
                    const transportType = this.dataset.map;
                    showMapModal(transportType, data.origin, data.destination);
                });
            });
            
            // Add event listeners to action buttons
            botMessage.querySelectorAll('.directions-action-button').forEach(button => {
                button.addEventListener('click', function() {
                    handleDirectionsAction(this.dataset.action, directions);
                });
            });
        }, 100);
        
        return botMessage;
    }
    
    // ========================================
    // Show Directions Card with Contextual Follow-up
    // ========================================
    function showDirectionsWithFollowUp(directions) {
        const directionsCard = createDirectionsCard(directions);
        chatMessages.appendChild(directionsCard);
        scrollToBottom();
        
        // Show contextual follow-up after a delay
        setTimeout(() => {
            showContextualFollowUp();
        }, 1500);
    }
    
    // ========================================
    // Show Map Modal
    // ========================================
    function showMapModal(transportType, origin, destination) {
        // Remove existing modal if any
        const existingModal = document.querySelector('.map-modal');
        if (existingModal) {
            existingModal.remove();
        }
        
        const modal = document.createElement('div');
        modal.className = 'map-modal';
        modal.innerHTML = `
            <div class="map-modal-content">
                <div class="map-modal-header">
                    <h3 class="map-modal-title">🗺️ ${transportType.charAt(0).toUpperCase() + transportType.slice(1)} Route</h3>
                    <button class="map-modal-close">
                        <svg viewBox="0 0 24 24">
                            <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                        </svg>
                    </button>
                </div>
                <div class="map-modal-body">
                    <div class="map-modal-placeholder">
                        <span class="map-modal-icon">🗺️</span>
                        <span class="map-modal-text">${origin} → ${destination}</span>
                        <span class="map-modal-text" style="font-size: 12px; color: var(--text-tertiary); margin-top: 4px;">Map preview (dummy image)</span>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Trigger animation
        setTimeout(() => {
            modal.classList.add('active');
        }, 10);
        
        // Close modal on close button click
        modal.querySelector('.map-modal-close').addEventListener('click', function() {
            closeModal(modal);
        });
        
        // Close modal on background click
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                closeModal(modal);
            }
        });
        
        // Close modal on escape key
        document.addEventListener('keydown', function handleEscape(e) {
            if (e.key === 'Escape') {
                closeModal(modal);
                document.removeEventListener('keydown', handleEscape);
            }
        });
    }
    
    // ========================================
    // Close Modal
    // ========================================
    function closeModal(modal) {
        modal.classList.remove('active');
        setTimeout(() => {
            modal.remove();
        }, 300);
    }
    
    // ========================================
    // Handle Directions Action
    // ========================================
    function handleDirectionsAction(action, directions) {
        const directionNames = {
            'KTC-Library': 'KTC to Library',
            'FE-KDOJ': 'FE to KDOJ',
            'Library-FC': 'Library to FC'
        };
        
        const routeName = directionNames[directions];
        
        if (action === 'walking-route') {
            // Show walking route details
            const userMessage = createUserMessage(`Show walking route for ${routeName}`);
            chatMessages.appendChild(userMessage);
            scrollToBottom();
            
            setTimeout(() => {
                const typingIndicator = showTypingIndicator();
                chatMessages.appendChild(typingIndicator);
                scrollToBottom();
                
                setTimeout(() => {
                    typingIndicator.remove();
                    const botMessage = document.createElement('div');
                    botMessage.className = 'message message-bot fade-in';
                    const now = new Date();
                    const time = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;
                    botMessage.innerHTML = `
                        <div class="message-avatar">
                            <svg width="28" height="28" viewBox="0 0 40 40" fill="none">
                                <circle cx="20" cy="20" r="20" fill="#003DA5"/>
                                <path d="M20 10C17.2386 10 15 12.2386 15 15V17H13C12.4477 17 12 17.4477 12 18V27C12 27.5523 12.4477 28 13 28H27C27.5523 28 28 27.5523 28 27V18C28 17.4477 27.5523 17 27 17H25V15C25 12.2386 22.7614 10 20 10ZM17 15C17 13.3431 18.3431 12 20 12C21.6569 12 23 13.3431 23 15V17H17V15Z" fill="white"/>
                            </svg>
                        </div>
                        <div class="message-content">
                            <div class="message-bubble">
                                <p class="message-text">🚶 Walking Route: ${routeName}</p>
                                <p class="message-text">Turn left at ${JourneyContext.origin}, walk past the main building, and you'll arrive at ${JourneyContext.destination}.</p>
                                <p class="message-text">📍 Total: ~450m, 6 minutes</p>
                            </div>
                            <div class="message-meta">
                                <span class="message-time">${time}</span>
                                <svg class="message-check" width="16" height="16" viewBox="0 0 16 16" fill="none">
                                    <path d="M2 8L6 12L14 4" stroke="#003DA5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                                </svg>
                            </div>
                        </div>
                    `;
                    chatMessages.appendChild(botMessage);
                    scrollToBottom();
                    
                    // Show next follow-up
                    setTimeout(() => showContextualFollowUp(), 1000);
                }, 800);
            }, 300);
        } else if (action === 'bus-schedule') {
            // Show bus schedule
            const userMessage = createUserMessage(`Show bus schedule for ${routeName}`);
            chatMessages.appendChild(userMessage);
            scrollToBottom();
            
            setTimeout(() => {
                const typingIndicator = showTypingIndicator();
                chatMessages.appendChild(typingIndicator);
                scrollToBottom();
                
                setTimeout(() => {
                    typingIndicator.remove();
                    showTimetable();
                    
                    // Show next follow-up
                    setTimeout(() => showContextualFollowUp(), 1000);
                }, 800);
            }, 300);
        } else if (action === 'parking-info') {
            // Show parking info
            const userMessage = createUserMessage(`Show parking info for ${routeName}`);
            chatMessages.appendChild(userMessage);
            scrollToBottom();
            
            setTimeout(() => {
                const typingIndicator = showTypingIndicator();
                chatMessages.appendChild(typingIndicator);
                scrollToBottom();
                
                setTimeout(() => {
                    typingIndicator.remove();
                    // Extract destination zone
                    let zone = 'Library';
                    if (directions.includes('FE')) zone = 'FE';
                    else if (directions.includes('KDOJ')) zone = 'KTC';
                    else if (directions.includes('FC')) zone = 'Library';
                    
                    const parkingDashboard = createParkingDashboard(zone);
                    chatMessages.appendChild(parkingDashboard);
                    scrollToBottom();
                    
                    // Show next follow-up
                    setTimeout(() => showContextualFollowUp(), 1000);
                }, 800);
            }, 300);
        }
    }
    
    // ========================================
    // Generate Contextual Follow-up Suggestions
    // ========================================
    function generateContextualFollowUp() {
        const suggestions = [];
        
        // Check journey context and suggest relevant actions
        if (JourneyContext.origin && JourneyContext.destination) {
            // User has selected directions
            if (!JourneyContext.selectedZone) {
                suggestions.push({
                    text: 'Need parking info for destination?',
                    icon: '🅿️',
                    action: 'parking-info'
                });
            }
            
            if (JourneyContext.lastAction === 'directions' && !JourneyContext.selectedRoute) {
                suggestions.push({
                    text: 'Check bus schedule for this route?',
                    icon: '🚌',
                    action: 'bus-schedule'
                });
            }
            
            if (JourneyContext.lastAction === 'directions') {
                suggestions.push({
                    text: 'Show detailed walking route?',
                    icon: '🚶',
                    action: 'walking-route'
                });
            }
        }
        
        if (JourneyContext.selectedRoute) {
            // User has selected a bus route
            suggestions.push({
                text: 'Check current bus occupancy?',
                icon: '👥',
                action: 'check-occupancy'
            });
        }
        
        if (JourneyContext.selectedZone) {
            // User has checked parking
            if (JourneyContext.origin && JourneyContext.destination) {
                suggestions.push({
                    text: `Get directions to ${JourneyContext.selectedZone}?`,
                    icon: '🧭',
                    action: 'directions'
                });
            }
            suggestions.push({
                text: 'Check another parking zone?',
                icon: '🅿️',
                action: 'parking'
            });
        }
        
        return suggestions;
    }
    
    // ========================================
    // Show Contextual Follow-up Suggestions
    // ========================================
    function showContextualFollowUp() {
        const suggestions = generateContextualFollowUp();
        
        if (suggestions.length === 0) {
            return null;
        }
        
        const now = new Date();
        const time = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;
        
        const botMessage = document.createElement('div');
        botMessage.className = 'message message-bot fade-in';
        
        let followUpText = '💡 ';
        if (suggestions.length === 1) {
            followUpText += 'Would you like to:';
        } else {
            followUpText += 'You might also want to:';
        }
        
        botMessage.innerHTML = `
            <div class="message-avatar">
                <svg width="28" height="28" viewBox="0 0 40 40" fill="none">
                    <circle cx="20" cy="20" r="20" fill="#003DA5"/>
                    <path d="M20 10C17.2386 10 15 12.2386 15 15V17H13C12.4477 17 12 17.4477 12 18V27C12 27.5523 12.4477 28 13 28H27C27.5523 28 28 27.5523 28 27V18C28 17.4477 27.5523 17 27 17H25V15C25 12.2386 22.7614 10 20 10ZM17 15C17 13.3431 18.3431 12 20 12C21.6569 12 23 13.3431 23 15V17H17V15Z" fill="white"/>
                </svg>
            </div>
            <div class="message-content">
                <div class="message-bubble">
                    <p class="message-text">${followUpText}</p>
                </div>
                <div class="message-meta">
                    <span class="message-time">${time}</span>
                    <svg class="message-check" width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <path d="M2 8L6 12L14 4" stroke="#003DA5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                </div>
            </div>
        `;
        
        chatMessages.appendChild(botMessage);
        
        // Create dynamic follow-up buttons
        const followUpButtons = document.createElement('div');
        followUpButtons.className = 'quick-replies contextual-follow-up';
        followUpButtons.innerHTML = suggestions.map(s => `
            <button class="quick-reply-button follow-up-button" data-action="${s.action}">
                <span class="quick-reply-icon">${s.icon}</span>
                <div class="quick-reply-text">
                    <span class="quick-reply-en">${s.text}</span>
                </div>
            </button>
        `).join('');
        
        chatMessages.appendChild(followUpButtons);
        scrollToBottom();
        
        // Add event listeners to follow-up buttons
        followUpButtons.querySelectorAll('.follow-up-button').forEach(button => {
            button.addEventListener('click', function() {
                handleFollowUpAction(this.dataset.action);
            });
        });
        
        return botMessage;
    }
    
    // ========================================
    // Handle Follow-up Action
    // ========================================
    function handleFollowUpAction(action) {
        // Remove existing follow-up buttons
        const existingFollowUp = document.querySelectorAll('.contextual-follow-up');
        existingFollowUp.forEach(followUp => followUp.remove());
        
        const actionTexts = {
            'parking-info': 'Need parking info for destination?',
            'bus-schedule': 'Check bus schedule for this route?',
            'walking-route': 'Show detailed walking route?',
            'check-occupancy': 'Check current bus occupancy?'
        };
        
        const userMessage = createUserMessage(actionTexts[action] || action);
        chatMessages.appendChild(userMessage);
        scrollToBottom();
        
        // Process the action based on context
        setTimeout(() => {
            const typingIndicator = showTypingIndicator();
            chatMessages.appendChild(typingIndicator);
            scrollToBottom();
            
            setTimeout(() => {
                typingIndicator.remove();
                
                if (action === 'parking-info' && JourneyContext.destination) {
                    // Determine zone from destination
                    let zone = JourneyContext.destination;
                    if (zone === 'Library' || zone === 'FC') zone = 'Library';
                    else if (zone === 'FE') zone = 'FE';
                    else if (zone === 'KDOJ') zone = 'KTC';
                    
                    const parkingDashboard = createParkingDashboard(zone);
                    chatMessages.appendChild(parkingDashboard);
                    scrollToBottom();
                    
                    // Show next follow-up
                    setTimeout(() => showContextualFollowUp(), 1000);
                } else if (action === 'bus-schedule') {
                    showTimetable();
                    
                    // Show next follow-up
                    setTimeout(() => showContextualFollowUp(), 1000);
                } else if (action === 'walking-route' && JourneyContext.origin && JourneyContext.destination) {
                    const directions = `${JourneyContext.origin}-${JourneyContext.destination}`;
                    const botMessage = document.createElement('div');
                    botMessage.className = 'message message-bot fade-in';
                    const now = new Date();
                    const time = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;
                    botMessage.innerHTML = `
                        <div class="message-avatar">
                            <svg width="28" height="28" viewBox="0 0 40 40" fill="none">
                                <circle cx="20" cy="20" r="20" fill="#003DA5"/>
                                <path d="M20 10C17.2386 10 15 12.2386 15 15V17H13C12.4477 17 12 17.4477 12 18V27C12 27.5523 12.4477 28 13 28H27C27.5523 28 28 27.5523 28 27V18C28 17.4477 27.5523 17 27 17H25V15C25 12.2386 22.7614 10 20 10ZM17 15C17 13.3431 18.3431 12 20 12C21.6569 12 23 13.3431 23 15V17H17V15Z" fill="white"/>
                            </svg>
                        </div>
                        <div class="message-content">
                            <div class="message-bubble">
                                <p class="message-text">🚶 Detailed Walking Route</p>
                                <p class="message-text">From ${JourneyContext.origin} to ${JourneyContext.destination}:</p>
                                <p class="message-text">1. Start at ${JourneyContext.origin}</p>
                                <p class="message-text">2. Walk straight along main path</p>
                                <p class="message-text">3. Arrive at ${JourneyContext.destination}</p>
                                <p class="message-text">📍 Total time: ~6 minutes</p>
                            </div>
                            <div class="message-meta">
                                <span class="message-time">${time}</span>
                                <svg class="message-check" width="16" height="16" viewBox="0 0 16 16" fill="none">
                                    <path d="M2 8L6 12L14 4" stroke="#003DA5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                                </svg>
                            </div>
                        </div>
                    `;
                    chatMessages.appendChild(botMessage);
                    scrollToBottom();
                    
                    // Show next follow-up
                    setTimeout(() => showContextualFollowUp(), 1000);
                } else if (action === 'check-occupancy') {
                    showOccupancyCheck();
                    
                    // Show next follow-up
                    setTimeout(() => showContextualFollowUp(), 1000);
                }
            }, 800);
        }, 300);
    }

    // ========================================
    // Add Ripple Effect to Buttons
    // ========================================
    function addRippleEffect() {
        const buttons = document.querySelectorAll('button');
        
        buttons.forEach(button => {
            button.addEventListener('click', function(e) {
                const rect = button.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                
                const ripple = document.createElement('span');
                ripple.style.cssText = `
                    position: absolute;
                    background: rgba(0, 61, 165, 0.3);
                    border-radius: 50%;
                    transform: scale(0);
                    animation: ripple 0.6s linear;
                    pointer-events: none;
                    left: ${x}px;
                    top: ${y}px;
                    width: 100px;
                    height: 100px;
                    margin-left: -50px;
                    margin-top: -50px;
                `;
                
                button.style.position = 'relative';
                button.style.overflow = 'hidden';
                button.appendChild(ripple);
                
                setTimeout(() => ripple.remove(), 600);
            });
        });
    }

    // Add ripple keyframes
    const rippleStyle = document.createElement('style');
    rippleStyle.textContent = `
        @keyframes ripple {
            to {
                transform: scale(4);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(rippleStyle);

    // ========================================
    // Add Message Hover Effects
    // ========================================
    function addMessageHoverEffects() {
        const messages = document.querySelectorAll('.message');
        
        messages.forEach(message => {
            message.addEventListener('mouseenter', function() {
                this.style.transform = 'scale(1.01)';
            });
            
            message.addEventListener('mouseleave', function() {
                this.style.transform = 'scale(1)';
            });
        });
    }

    // ========================================
    // Input Field Auto-resize
    // ========================================
    function autoResizeInput() {
        // This would be used if we had a textarea instead of input
        // Kept for future enhancement
    }

    // ========================================
    // Typing Indicator (Visual Only)
    // ========================================
    function showTypingIndicator() {
        const typingDiv = document.createElement('div');
        typingDiv.className = 'message message-bot typing-indicator';
        typingDiv.innerHTML = `
            <div class="message-avatar">
                <svg width="28" height="28" viewBox="0 0 40 40" fill="none">
                    <circle cx="20" cy="20" r="20" fill="#003DA5"/>
                    <path d="M20 10C17.2386 10 15 12.2386 15 15V17H13C12.4477 17 12 17.4477 12 18V27C12 27.5523 12.4477 28 13 28H27C27.5523 28 28 27.5523 28 27V18C28 17.4477 27.5523 17 27 17H25V15C25 12.2386 22.7614 10 20 10ZM17 15C17 13.3431 18.3431 12 20 12C21.6569 12 23 13.3431 23 15V17H17V15Z" fill="white"/>
                </svg>
            </div>
            <div class="message-content">
                <div class="message-bubble">
                    <div class="typing-dots">
                        <span></span>
                        <span></span>
                        <span></span>
                    </div>
                </div>
            </div>
        `;
        
        return typingDiv;
    }

    // Add typing indicator styles
    const typingStyle = document.createElement('style');
    typingStyle.textContent = `
        .typing-dots {
            display: flex;
            gap: 4px;
            padding: 4px 0;
        }
        
        .typing-dots span {
            width: 8px;
            height: 8px;
            background: #999;
            border-radius: 50%;
            animation: typingBounce 1.4s infinite ease-in-out both;
        }
        
        .typing-dots span:nth-child(1) {
            animation-delay: -0.32s;
        }
        
        .typing-dots span:nth-child(2) {
            animation-delay: -0.16s;
        }
        
        @keyframes typingBounce {
            0%, 80%, 100% {
                transform: scale(0);
            }
            40% {
                transform: scale(1);
            }
        }
    `;
    document.head.appendChild(typingStyle);

    // ========================================
    // Event Listeners
    // ========================================
    
    // Send button click
    sendButton.addEventListener('click', sendMessage);
    
    // Enter key to send
    messageInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });
    
    // Quick reply buttons
    quickReplyButtons.forEach(button => {
        button.addEventListener('click', function() {
            handleQuickReply(this);
        });
    });
    
    // Attach button (placeholder functionality)
    attachButton.addEventListener('click', function() {
        // Visual feedback only - no actual file handling
        this.style.transform = 'scale(0.9)';
        setTimeout(() => {
            this.style.transform = '';
        }, 150);
    });
    
    // Emoji button (placeholder functionality)
    emojiButton.addEventListener('click', function() {
        // Visual feedback only - no actual emoji picker
        this.style.transform = 'scale(0.9)';
        setTimeout(() => {
            this.style.transform = '';
        }, 150);
    });
    
    // Header buttons (placeholder functionality)
    headerButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Visual feedback only
            this.style.transform = 'scale(0.9)';
            setTimeout(() => {
                this.style.transform = '';
            }, 150);
        });
    });
    
    // Back button (placeholder functionality)
    backButton.addEventListener('click', function() {
        // Visual feedback only
        this.style.transform = 'scale(0.9)';
        setTimeout(() => {
            this.style.transform = '';
        }, 150);
    });
    
    // Input field focus effects
    messageInput.addEventListener('focus', function() {
        this.parentElement.style.transform = 'scale(1.02)';
    });
    
    messageInput.addEventListener('blur', function() {
        this.parentElement.style.transform = 'scale(1)';
    });
    
    // Chat messages scroll event
    chatMessages.addEventListener('scroll', function() {
        checkScrollPosition();
    });
    
    // Scroll indicator click
    if (scrollIndicator) {
        scrollIndicator.addEventListener('click', function() {
            scrollToBottom(true);
        });
    }
    
    // Prevent default touch behaviors for better mobile experience
    document.addEventListener('touchstart', function(e) {
        if (e.target.closest('.message-bubble')) {
            // Allow default behavior on message bubbles
            return;
        }
    }, { passive: true });

    // ========================================
    // Window Resize Handler
    // ========================================
    window.addEventListener('resize', function() {
        // Adjust any responsive elements if needed
        scrollToBottom();
    });

    // ========================================
    // Initialize
    // ========================================
    initializeUI();
    
    // Log initialization
    console.log('UTM Transport Guide Chatbot UI Initialized');
    console.log('Note: Conversation logic not implemented yet');
});

// ========================================
// Utility Functions
// ========================================

// Debounce function for performance
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Throttle function for scroll events
function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// Get current time in format
function getCurrentTime() {
    const now = new Date();
    const hours = now.getHours();
    const minutes = now.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
}

// Format message text (for future use)
function formatMessageText(text) {
    // Could add markdown-like formatting here
    return text;
}

// Validate input (for future use)
function validateInput(text) {
    return text.trim().length > 0 && text.trim().length <= 1000;
}

// Show notification (for future use)
function showNotification(message, type = 'info') {
    // Placeholder for notification system
    console.log(`[${type.toUpperCase()}] ${message}`);
}
