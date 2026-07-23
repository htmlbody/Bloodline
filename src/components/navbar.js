/* ================================================
   NAVBAR — Sticky nav & mobile menu
   ================================================ */
const Navbar = (() => {
    function init() {
        const hamburger = document.getElementById('nav-hamburger');
        const navLinks = document.getElementById('nav-links');

        // Initial setup of nav links based on session
        renderNavLinks(navLinks);

        if (hamburger) {
            hamburger.addEventListener('click', () => {
                hamburger.classList.toggle('open');
                navLinks.classList.toggle('open');
            });
        }

        // Close mobile menu on link click
        if (navLinks) {
            navLinks.querySelectorAll('.nav-link').forEach(link => {
                link.addEventListener('click', () => {
                    hamburger.classList.remove('open');
                    navLinks.classList.remove('open');
                });
            });
        }

        // Scroll effect with requestAnimationFrame mapping for better performance
        let isScrolling = false;
        window.addEventListener('scroll', () => {
            if (!isScrolling) {
                window.requestAnimationFrame(() => {
                    const nav = document.getElementById('main-nav');
                    if (nav) {
                        nav.classList.toggle('scrolled', window.scrollY > 20);
                    }
                    isScrolling = false;
                });
                isScrolling = true;
            }
        });

    }

    async function renderNavLinks(container) {
        if (!container) return;
        console.log("Navbar: rendering links, isAdminPage =", window.location.hash.includes('#/admin'));
        let session = null;
        try {
            session = await Store.getSession();
        } catch (e) {
            console.warn("Navbar: Store.getSession failed", e);
        }
        let role = session?.user?.user_metadata?.role || 'donor';

        if (session?.user?.email === 'jbcfb@gmail.com') {
            role = 'organizer';
        }

        const isAdminPage = window.location.hash.includes('#/admin');

        if (isAdminPage) {
            // Remove navbar completely from Admin as per latest request
            container.innerHTML = '';
            return;
        } else {
            const showAllLinks = role === 'organizer';
            // Base links matching production screenshot precisely
            linksHTML = `
                <a href="#/" class="nav-link" data-page="home">Home</a>
                <a href="#/campaigns" class="nav-link" data-page="campaigns">Campaigns</a>
                ${showAllLinks ? '<a href="#/create-campaign" class="nav-link" data-page="create-campaign">Create Campaign</a>' : ''}
                <a href="#/analytics" class="nav-link" data-page="analytics">Analytics</a>
            `;

            if (session) {
                const userEmail = session.user.email || 'User';
                const initial = userEmail.charAt(0).toUpperCase();

                if (userEmail === 'jbcfb@gmail.com') role = 'organizer';
                const isOrganizerUser = role === 'organizer';

                const displayRole = isOrganizerUser ? 'Organizer' : 'Donor';
                const roleBadgeColor = isOrganizerUser ? '#0080ff' : '#ff1a1a';

                linksHTML += `
                    <div class="profile-dropdown-container" id="nav-profile-dropdown">
                        <div class="profile-avatar">${initial}</div>
                        <div class="profile-dropdown-menu">
                            <div style="padding: 10px 20px; border-bottom: 1px solid rgba(255,255,255,0.08); margin-bottom: 6px;">
                                <div style="font-weight: 700; color: white; display: flex; align-items: center; justify-content: space-between;">
                                    <span>${userEmail.split('@')[0]}</span>
                                    <span style="font-size: 0.65rem; background: ${roleBadgeColor}33; color: ${roleBadgeColor}; padding: 2px 6px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.5px;">${displayRole}</span>
                                </div>
                                <div style="font-size: 0.8rem; color: var(--text-muted);">${userEmail}</div>
                            </div>
                            <button class="dropdown-item" id="nav-logout-btn"><i class="fa-solid fa-arrow-right-from-bracket"></i> Sign Out</button>
                        </div>
                    </div>
                `;
            } else {
                // Only show Login button if we are NOT on the admin/auth page
                linksHTML += `
                    <a href="#/auth" class="nav-link btn-secondary btn-sm" style="margin-left: 10px; border-radius: 8px; padding: 6px 15px !important;">Login</a>
                `;
            }
            container.innerHTML = linksHTML;
        }

        // Reset active state based on current page
        const hash = window.location.hash || '';
        const path = hash.split('?')[0].replace('#', '') || 'home';
        document.querySelectorAll('.nav-link').forEach(link => {
            const linkPage = link.dataset.page;
            if (path.includes(linkPage) || (path === '/' && linkPage === 'home')) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });

        // Re-attach dropdown toggle logic
        const profileDropdown = document.getElementById('nav-profile-dropdown');
        if (profileDropdown) {
            const avatar = profileDropdown.querySelector('.profile-avatar');
            avatar.addEventListener('click', (e) => {
                e.stopPropagation();
                profileDropdown.classList.toggle('active');
            });

            // Close when clicking outside
            document.addEventListener('click', (e) => {
                if (!profileDropdown.contains(e.target)) {
                    profileDropdown.classList.remove('active');
                }
            });

            // Logout logic
            const logoutBtn = document.getElementById('nav-logout-btn');
            if (logoutBtn) {
                console.log("Navbar: logout triggered");
                logoutBtn.addEventListener('click', async () => {
                    await Store.signOut();
                    window.location.hash = '#/auth';
                    window.location.reload();
                });
            }
        }
    }

    function setActive(page) {
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.toggle('active', link.dataset.page === page);
        });
    }

    return { init, setActive, renderNavLinks };
})();
