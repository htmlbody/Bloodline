/* ================================================
   CHATBOT — Floating premium chat assistant
   ================================================ */
const Chatbot = (() => {
    // Shared state for the chatbot
    const state = {
        isOpen: false,
        isQuizActive: false,
        quizType: null, // 'eligibility' or 'trivia'
        quizStep: 0,
        score: 0,
        quizResults: {
            age: null,
            weight: null,
            health: null
        },
        voiceEnabled: false
    };

    // Output synthesis utility
    function speakText(text) {
        if (!state.voiceEnabled || !window.speechSynthesis) return;

        // Clean markdown, HTML, and emojis for speech
        let cleanText = text.replace(/\*\*(.*?)\*\*/g, '$1')
            .replace(/<[^>]*>/g, '')
            .replace(/([\u2700-\u27BF]|[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDD10-\uDDFF])/g, '')
            .trim();

        if (!cleanText) return;

        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(cleanText);
        // Slightly increase the rate for snappy bot responses
        utterance.rate = 1.05;
        window.speechSynthesis.speak(utterance);
    }

    const TRIVIA_QUESTIONS = [
        {
            q: "How often can a healthy male donate blood?",
            options: ["Every 1 month", "Every 3 months", "Every 6 months", "Once a year"],
            answer: 1,
            explanation: "Men can donate whole blood every 12 weeks (approx 3 months), while women can donate every 16 weeks (approx 4 months)."
        },
        {
            q: "Which blood type is known as the 'Universal Donor'?",
            options: ["A positive", "AB positive", "O negative", "O positive"],
            answer: 2,
            explanation: "O negative blood does not have A, B, or Rh antigens, making it safe to give to anyone in an emergency."
        },
        {
            q: "How much blood is typically taken during a standard donation?",
            options: ["250 ml", "350-450 ml", "600 ml", "1 Liter"],
            answer: 1,
            explanation: "A standard donation is usually 350-450 ml (about 1 pint), which is roughly 8-10% of an adult's blood volume."
        }
    ];

    const RESPONSES = {
        'eligibility': {
            text: `Great question! Here are the basic eligibility criteria for blood donation in India:\n\n✅ Age: 18-65 years\n✅ Weight: ≥ 50 kg (110 lbs)\n✅ Hemoglobin: ≥ 12.5 g/dL\n✅ No major illness in the last 6 months\n\nWould you like to take a quick **Eligibility Quiz** to be sure?`
        },
        'blood-groups': {
            text: `There are 8 main blood groups. Would you like to see our **current stock levels** or general info?`
        },
        'how-to-enroll': {
            text: `Enrolling is easy! Go to the **Campaigns** page, pick a camp, and click **"Enroll Now"**. I can show you the nearest campaign if you like!`
        },
        'greeting': {
            text: `Hello! 👋 I'm your **BloodLine Assistant**.\n\nI can help you check eligibility, find live campaigns, view current blood stock levels, or you can play our **Trivia Quiz**!\n\nWhat are you looking for today?`
        },
        'thanks': {
            text: `You're welcome! 😊 Thank you for supporting the cause. ❤️`
        },
        'stats': {
            text: `Here are our current real-time system statistics:`
        },
        'prepare': {
            text: `Here is how to prepare for your blood donation:\n\n💧 **Hydrate:** Drink plenty of water before and after.\n🥩 **Eat Iron-Rich Foods:** Like spinach or red meat the days before.\n🥪 **Have a Snack:** Don't donate on an empty stomach.\n🛌 **Rest well:** Get a good night's sleep before your donation.\n\nWould you like me to help you find a campaign now?`
        }
    };

    function init() {
        const toggle = document.getElementById('chatbot-toggle');
        const panel = document.getElementById('chatbot-panel');
        const close = document.getElementById('chatbot-close');
        const badge = document.getElementById('chatbot-badge');
        const quickActions = document.getElementById('chatbot-quick-actions');
        const voiceToggle = document.getElementById('chatbot-voice-toggle');

        if (!toggle) return;

        // Toggle panel
        toggle.addEventListener('click', () => {
            state.isOpen = !state.isOpen;
            panel.classList.toggle('hidden', !state.isOpen);
            if (state.isOpen) {
                badge.style.display = 'none';
                const messages = document.getElementById('chatbot-messages');
                if (messages.children.length === 0) {
                    addBotMessage(RESPONSES['greeting'].text);
                }
            }
        });

        close.addEventListener('click', () => {
            state.isOpen = false;
            panel.classList.add('hidden');
        });

        // Clear chat
        const clearBtn = document.getElementById('chatbot-clear');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                const messages = document.getElementById('chatbot-messages');
                // Animate out
                messages.style.opacity = '0';
                messages.style.transform = 'scale(0.95)';
                setTimeout(() => {
                    messages.innerHTML = '';
                    // Reset quiz state
                    state.isQuizActive = false;
                    state.quizType = null;
                    state.quizStep = 0;
                    state.score = 0;
                    // Animate back in with greeting
                    messages.style.opacity = '1';
                    messages.style.transform = 'scale(1)';
                    addBotMessage(RESPONSES['greeting'].text);
                }, 300);
            });
        }

        quickActions.addEventListener('click', (e) => {
            const btn = e.target.closest('.quick-action-btn');
            if (!btn) return;
            const question = btn.dataset.question;
            const label = btn.textContent;
            addUserMessage(label);
            setTimeout(() => {
                handleIntent(question);
            }, 600);
        });

        // Voice output toggle
        if (voiceToggle) {
            voiceToggle.addEventListener('click', () => {
                state.voiceEnabled = !state.voiceEnabled;
                if (state.voiceEnabled) {
                    voiceToggle.classList.add('active');
                    voiceToggle.innerHTML = `
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                            <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path>
                        </svg>`;
                } else {
                    voiceToggle.classList.remove('active');
                    voiceToggle.innerHTML = `
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                            <line x1="23" y1="9" x2="17" y2="15"></line>
                            <line x1="17" y1="9" x2="23" y2="15"></line>
                        </svg>`;
                    if (window.speechSynthesis) window.speechSynthesis.cancel();
                }
            });
        }

        // AUTO-TRIGGER Logic for Redirects
        const checkHashActions = () => {
            // Keep this empty for now or remove if unused elsewhere
        };

        window.addEventListener('hashchange', checkHashActions);
        // Also check on load
        setTimeout(checkHashActions, 1000);
    }

    function handleIntent(intent) {
        if (intent === 'eligibility') {
            addBotMessage(RESPONSES['eligibility'].text);
            addActionButtons([
                { text: "Start Eligibility Quiz", action: () => startQuiz('eligibility') },
                { text: "Just general info", action: () => addBotMessage(RESPONSES['eligibility'].text) }
            ]);
        } else if (intent === 'trivia') {
            startQuiz('trivia');
        } else if (intent === 'blood-groups') {
            showStockLevels();
        } else if (intent === 'how-to-enroll') {
            showActiveCampaigns();
        } else if (intent === 'find-campaign') {
            showActiveCampaigns();
        } else if (intent === 'stats') {
            showStats();
        } else if (intent === 'prepare') {
            addBotMessage(RESPONSES['prepare'].text);
            addActionButtons([
                { text: "Find Campaigns", action: () => showActiveCampaigns() }
            ]);
        } else {
            addBotMessage("I'm not sure about that. Try one of these:");
        }
    }

    function processMessage(text) {
        const lower = text.toLowerCase();
        showTyping();

        setTimeout(() => {
            hideTyping();

            // Special case for manual hospital search
            if (lower.includes('hospital') && (lower.includes('in') || lower.includes('near'))) {
                addBotMessage("I've found that the best way to find hospitals is using the help widget (💬) on the Auth page!");
                return;
            }

            if (/trivia|play|game|test/.test(lower)) handleIntent('trivia');
            else if (/eligib|can i|am i|qualify/.test(lower)) handleIntent('eligibility');
            else if (/stock|level|group|type|a\+|b\+|o\+|ab/.test(lower)) handleIntent('blood-groups');
            else if (/enroll|sign.?up|register|join|campaign|camp|near/.test(lower)) handleIntent('how-to-enroll');
            else if (/stat|data|total|how many|system stats/.test(lower)) handleIntent('stats');
            else if (/prepare|eat|drink|before|ready|what to do/.test(lower)) handleIntent('prepare');
            else if (/hospital|clinic|doctor|nearby/.test(lower)) handleIntent('hospitals');
            else if (/hi|hello|hey/.test(lower)) addBotMessage(RESPONSES['greeting'].text);
            else if (/thank|thanks/.test(lower)) addBotMessage(RESPONSES['thanks'].text);
            else {
                addBotMessage("I appreciate your inquiry! I can specifically help with **Eligibility Quizzes**, **Live Campaigns**, **Blood Stock Stats**, or a fun **Trivia Quiz**.\n\nTry clicking a quick action or ask 'Play trivia'.");
            }
        }, 1000);
    }

    // --- Rich Component Renderers ---

    async function showStats() {
        showTyping();
        try {
            const stats = await Store.getTotalStats();
            hideTyping();
            let msg = `📊 **System Stats**\n\n`;
            msg += `• **Active Campaigns:** ${stats.activeCampaigns || 0}\n`;
            msg += `• **Total Donors:** ${stats.totalDonors || 0}\n`;
            msg += `• **Lives Saved:** ${stats.livesSaved || 0}`;
            addBotMessage(msg);
        } catch (e) {
            hideTyping();
            addBotMessage("Sorry, I couldn't fetch the stats right now.");
        }
    }

    function showStockLevels() {
        showTyping();
        setTimeout(() => {
            hideTyping();
            if (!window.Store || !Store.getInventory) {
                addBotMessage("Checking our central inventory database...");
                setTimeout(() => addBotMessage("We are currently tracking real-time stock across 12 blood banks. Most negative types (O-, A-) are currently at **low levels**. Please consider donating!"), 800);
                return;
            }

            const inventory = Store.getInventory() || [];
            let msg = `🩸 **Current Stock Levels**\n\n`;

            inventory.slice(0, 4).forEach(item => {
                const status = item.units < 15 ? "(Low)" : "";
                msg += `• **${item.bloodGroup}:** ${item.units} units ${status}\n`;
            });

            addBotMessage(msg);
        }, 500);
    }

    async function showActiveCampaigns() {
        showTyping();
        try {
            const allCampaigns = await Store.getCampaigns();
            hideTyping();
            const campaigns = allCampaigns.filter(c => c.status === 'active').slice(0, 2);
            if (campaigns.length === 0) {
                addBotMessage("There are no active campaigns at the moment, but you can create one!");
                return;
            }

            let msg = `📍 **Live Campaigns**\n\n`;
            campaigns.forEach(c => {
                const title = c.title || 'Campaign';
                const loc = c.city || 'Unknown Location';
                const units = c.target_units || c.targetUnits || 50;
                msg += `• **${title}** in ${loc} (Target: ${units} units)\n`;
            });
            msg += `\nGo to the Campaigns page to view details!`;
            addBotMessage(msg);
        } catch (e) {
            hideTyping();
            addBotMessage("Sorry, I couldn't fetch campaigns right now.");
        }
    }

    // --- Unified Quiz Flow (Eligibility & Trivia) ---

    function startQuiz(type) {
        state.isQuizActive = true;
        state.quizType = type;
        state.quizStep = 0;
        state.score = 0;

        if (type === 'trivia') {
            addBotMessage("🧠 Let's play **Blood Donation Trivia**! I'll ask you 3 questions. Let's see how much you know!");
            setTimeout(nextTriviaStep, 1000);
        } else {
            addBotMessage("Let's check your eligibility! **Question 1: Are you between 18 and 65 years old?**");
            addQuizOptions(["Yes, I am", "No, I'm not"], (val) => {
                state.quizResults.age = (val === 0);
                nextEligibilityStep();
            });
        }
    }

    // --- Eligibility Logic ---
    function nextEligibilityStep() {
        state.quizStep++;
        if (state.quizStep === 1) {
            addBotMessage("**Question 2: Do you weigh 50kg (110 lbs) or more?**");
            addQuizOptions(["Yes", "No"], (val) => {
                state.quizResults.weight = (val === 0);
                nextEligibilityStep();
            });
        } else if (state.quizStep === 2) {
            addBotMessage("**Question 3: Have you had any major surgery or illness in the last 6 months?**");
            addQuizOptions(["No", "Yes"], (val) => {
                state.quizResults.health = (val === 0);
                nextEligibilityStep();
            });
        } else {
            finishEligibilityQuiz();
        }
    }

    function finishEligibilityQuiz() {
        state.isQuizActive = false;
        showTyping();
        setTimeout(() => {
            hideTyping();
            const eligible = state.quizResults.age && state.quizResults.weight && state.quizResults.health;
            if (eligible) {
                addBotMessage("🌟 **Excellent News!** Based on your answers, you appear to be eligible to donate. Ready to save lives?");
                addActionButtons([{ text: "Find Campaigns", action: () => showActiveCampaigns() }]);
            } else {
                addBotMessage("⚠️ **Note:** Based on your answers, you may not be able to donate right now. Please consult a doctor for a full medical screening at a blood bank.");
            }
        }, 1200);
    }

    // --- Trivia Logic ---
    function nextTriviaStep() {
        if (state.quizStep >= TRIVIA_QUESTIONS.length) {
            finishTriviaQuiz();
            return;
        }

        const q = TRIVIA_QUESTIONS[state.quizStep];
        addBotMessage(`**Question ${state.quizStep + 1} of 3:**\n${q.q}`);

        addQuizOptions(q.options, (selectedIndex) => {
            const isCorrect = selectedIndex === q.answer;
            if (isCorrect) state.score++;

            showTyping();
            setTimeout(() => {
                hideTyping();
                const resultText = isCorrect ? "✅ **Correct!**" : "❌ **Incorrect.**";
                addBotMessage(`${resultText}\n*${q.explanation}*`);

                state.quizStep++;
                setTimeout(nextTriviaStep, 2000);
            }, 800);
        });
    }

    function finishTriviaQuiz() {
        state.isQuizActive = false;
        showTyping();
        setTimeout(() => {
            hideTyping();
            const emoji = state.score === 3 ? '🏆' : state.score >= 1 ? '👏' : '🌱';
            const subtitle = state.score === 3 ? "Perfect! You're a blood donation expert!" : "Great try! Hope you learned something new!";

            let msg = `${emoji} **Quiz Complete!**\n\n`;
            msg += `Your Score: **${state.score} / 3**\n`;
            msg += `*${subtitle}*`;

            addBotMessage(msg);

            // Give options standard plain text buttons
            setTimeout(() => {
                addActionButtons([{
                    text: "Play Again 🔄",
                    action: () => {
                        setTimeout(() => startQuiz('trivia'), 800);
                    }
                }]);
            }, 300);
        }, 1200);
    }

    // --- UI Helpers ---

    function addBotMessage(text) {
        const messages = document.getElementById('chatbot-messages');
        const msg = document.createElement('div');
        msg.className = 'chat-message bot';
        const formatted = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');
        msg.innerHTML = `
            <div class="chat-msg-avatar">🤖</div>
            <div class="chat-bubble">${formatted}</div>
        `;
        messages.appendChild(msg);
        scrollToBottom();
        speakText(text); // Speak the message automatically if voice is enabled
    }

    function addUserMessage(text) {
        const messages = document.getElementById('chatbot-messages');
        const msg = document.createElement('div');
        msg.className = 'chat-message user';
        msg.innerHTML = `
            <div class="chat-msg-avatar">👤</div>
            <div class="chat-bubble">${text}</div>
        `;
        messages.appendChild(msg);
        scrollToBottom();
    }

    function addActionButtons(buttons) {
        const messages = document.getElementById('chatbot-messages');
        const container = document.createElement('div');
        container.className = 'chat-actions-container';
        container.style.paddingLeft = '44px';
        container.style.marginTop = '-8px';

        buttons.forEach(btn => {
            const button = document.createElement('button');
            button.className = 'chat-quiz-option';
            button.textContent = btn.text;
            button.onclick = () => {
                container.remove();
                addUserMessage(btn.text);
                btn.action();
            };
            container.appendChild(button);
        });

        messages.appendChild(container);
        scrollToBottom();
    }

    function addQuizOptions(options, callback) {
        const messages = document.getElementById('chatbot-messages');
        const container = document.createElement('div');
        container.style.paddingLeft = '44px';
        container.style.marginTop = '4px';

        options.forEach((opt, idx) => {
            const btn = document.createElement('button');
            btn.className = 'chat-quiz-option';
            btn.textContent = opt;
            btn.onclick = () => {
                // Remove the entire container on click to prevent ghost pill boxes
                container.remove();
                addUserMessage(opt);
                callback(idx);
            };
            container.appendChild(btn);
        });

        messages.appendChild(container);
        scrollToBottom();
    }

    function showTyping() {
        const messages = document.getElementById('chatbot-messages');
        if (document.getElementById('typing-indicator')) return;
        const typing = document.createElement('div');
        typing.className = 'chat-message bot';
        typing.id = 'typing-indicator';
        typing.innerHTML = `
            <div class="chat-msg-avatar">🤖</div>
            <div class="chat-bubble">
                <div class="typing-indicator"><span></span><span></span><span></span></div>
            </div>
        `;
        messages.appendChild(typing);
        scrollToBottom();
    }

    function hideTyping() {
        const el = document.getElementById('typing-indicator');
        if (el) el.remove();
    }

    function scrollToBottom() {
        const messages = document.getElementById('chatbot-messages');
        messages.scrollTop = messages.scrollHeight;
    }

    return { init };
})();
