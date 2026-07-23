/* ================================================
   MAIN — Application entry point
   ================================================ */
(function () {
    'use strict';

    // Clear old demo data once for a fresh start
    if (!localStorage.getItem('bloodline_cleared_demo')) {
        localStorage.removeItem('bloodline_campaigns');
        localStorage.removeItem('bloodline_donors');
        localStorage.setItem('bloodline_cleared_demo', 'true');
    }

    // Seed inventory demo data on first visit
    Store.seedInventoryData();

    // Initialize components
    Navbar.init();
    Chatbot.init();

    // Start router
    Router.init();

    // Start profile watcher for remote logout
    Store.initRealtimeProfileWatcher();
    Store.initGuestWatcher();
})();
