/* ================================================
   ROUTER — Hash-based SPA router
   ================================================ */
const Router = (() => {
    async function resolve() {
        if (window.isAuthFlowLock) return; // Prevent navigation during success animations

        const hash = window.location.hash || '';
        let path = hash.split('?')[0].replace('#', '');

        if (!path) path = '/';

        // Cleanup any existing overlays or modals on navigation
        document.querySelectorAll('.success-overlay').forEach(el => el.remove());
        const helpModal = document.getElementById('help-center-modal');
        if (helpModal) helpModal.style.display = 'none';

        // Ensure portal mode is removed if not going to auth, request-organizer, or request-reset
        const portalRoutes = ['/auth', 'auth', '/request-organizer', '/request-reset'];
        if (!portalRoutes.includes(path)) {
            document.body.classList.remove('auth-is-active');
        } else {
            document.body.classList.add('auth-is-active');
        }

        // Refresh navbar links to sync with session/route
        const navLinksContainer = document.getElementById('nav-links');
        console.log("Router: path =", path, "navContainer =", !!navLinksContainer, "classes =", document.body.className);
        if (navLinksContainer && window.Navbar) {
            Navbar.renderNavLinks(navLinksContainer);
        }

        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'instant' });

        // Require authentication for all routes except /auth, /request-organizer, /request-reset, and /admin
        const session = await Store.getSession();
        if (!session && path !== '/auth' && path !== 'auth' && path !== '/request-organizer' && path !== '/request-reset' && path !== '/admin') {
            window.location.hash = '#/auth';
            return;
        }


        if (path === '/' || path === '') {
            Navbar.setActive('home');
            renderHomePage();
        } else if (path === '/campaigns') {
            Navbar.setActive('campaigns');
            renderCampaignsPage();
        } else if (path === '/create-campaign') {
            Navbar.setActive('create-campaign');
            renderCreateCampaignPage();
        } else if (path.startsWith('/campaign/')) {
            Navbar.setActive('campaigns');
            const id = path.split('/campaign/')[1];
            renderCampaignDetailPage(id);
        } else if (path.startsWith('/enroll/')) {
            Navbar.setActive('campaigns');
            const id = path.split('/enroll/')[1];
            renderEnrollPage(id);
        } else if (path === '/analytics') {
            Navbar.setActive('analytics');
            renderAnalyticsPage();
        } else if (path === '/inventory') {
            // Inventory section removed as per request
            window.location.hash = '#/';
        } else if (path === '/auth' || path === 'auth') {
            Navbar.setActive('');
            renderAuthPage();
        } else if (path === '/request-organizer') {
            Navbar.setActive('');
            renderRequestOrganizerPage();
        } else if (path === '/request-reset') {
            Navbar.setActive('');
            renderRequestResetPage();
        } else if (path === '/admin') {
            // Kick to standalone admin page
            window.location.href = '/admin';
            return;
        } else {
            // 404 → home
            window.location.hash = '#/';
        }
    }

    function init() {
        window.addEventListener('hashchange', resolve);
        resolve();
    }

    return { init, resolve };
})();
