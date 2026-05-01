// Register GSAP ScrollTrigger
gsap.registerPlugin(ScrollTrigger);

// Initialize Lenis Smooth Scroll
const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), 
    direction: 'vertical',
    gestureDirection: 'vertical',
    smooth: true,
    mouseMultiplier: 1,
    smoothTouch: false,
    touchMultiplier: 2,
    infinite: false,
});

// Link Lenis scroll to GSAP ScrollTrigger
lenis.on('scroll', ScrollTrigger.update);

gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
});
gsap.ticker.lagSmoothing(0);

// Document Ready Initialization
document.addEventListener('DOMContentLoaded', () => {
    
    // Navbar Scroll Effect
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.style.padding = '0.5rem 0';
            navbar.style.background = 'rgba(5, 7, 10, 0.95)';
        } else {
            navbar.style.padding = '1rem 0';
            navbar.style.background = 'rgba(5, 7, 10, 0.85)';
        }
    });

    // Mobile Toggle (Basic Implementation)
    const mobileToggle = document.querySelector('.mobile-toggle');
    mobileToggle.addEventListener('click', () => {
        alert("Mobile menu opened! (To be fully implemented)");
    });

    // --- GSAP Animations ---

    // Hero Entry Animations
    const heroTl = gsap.timeline();
    
    heroTl.from('.subtitle-badge', {
        y: 20, opacity: 0, duration: 0.8, ease: 'power3.out', delay: 0.2
    })
    .from('.hero-title', {
        y: 40, opacity: 0, duration: 1, ease: 'power3.out'
    }, '-=0.5')
    .from('.hero-desc', {
        y: 20, opacity: 0, duration: 0.8, ease: 'power3.out'
    }, '-=0.6')
    .from('.hero-cta a', {
    y: 20,
    opacity: 0,
    duration: 0.6,
    stagger: 0.2,
    ease: 'power3.out',
    clearProps: "all"
}, '-=0.4')
    .from('.stat-item', {
        y: 20, opacity: 0, duration: 0.6, stagger: 0.15, ease: 'power3.out'
    }, '-=0.2');

    // Stats Counter Animation
    const stats = document.querySelectorAll('.stat-item h3');
    stats.forEach((stat) => {
        const text = stat.innerText;
        const numMatch = text.match(/\d+/);
        if(!numMatch) return;
        const num = parseInt(numMatch[0]);
        const suffix = text.replace(/[0-9]/g, '');
        
        const counter = { val: 0 };
        stat.innerText = "0" + suffix;
        
        gsap.to(counter, {
            val: num,
            duration: 2,
            ease: "power2.out",
            delay: 1, // Start after main hero animations
            onUpdate: () => {
                stat.innerText = Math.ceil(counter.val) + suffix;
            }
        });
    });


    // Subtle background parallax for Hero
    gsap.to('.hero-bg', {
        yPercent: 30,
        ease: 'none',
        scrollTrigger: {
            trigger: '.hero',
            start: 'top top',
            end: 'bottom top',
            scrub: true
        }
    });

    // Journey Steps Scroll Animation (Important Requirement)
    const journeySteps = document.querySelectorAll('.journey-step');
    
    journeySteps.forEach((step, i) => {
        
        let xOffset = step.classList.contains('step-left') ? -50 : 50;
        
        gsap.fromTo(step, 
            { x: xOffset, y: 50, opacity: 0 },
            {
                x: 0, y: 0, opacity: 1, 
                duration: 1, 
                ease: "power3.out",
                scrollTrigger: {
                    trigger: step,
                    start: "top 80%", // Animates when top of step hits 80% down viewport
                    toggleActions: "play none none none"
                },
                onComplete: () => {
                    if (i === 4) { // Step 5
                        const step5Popup = document.getElementById('step5-image-popup');
                        if (step5Popup) {
                            step5Popup.classList.add('show');
                            
                            // Auto close after 45 seconds
                            setTimeout(() => {
                                if (step5Popup.classList.contains('show')) {
                                    step5Popup.classList.remove('show');
                                }
                            }, 45000);
                        }
                    }
                }
            }
        );
    });

    // Close button for Step 5 Image Popup
    const step5Popup = document.getElementById('step5-image-popup');
    const step5PopupCloseBtn = document.getElementById('step5-popup-close');
    if (step5Popup && step5PopupCloseBtn) {
        step5PopupCloseBtn.addEventListener('click', () => {
            step5Popup.classList.remove('show');
        });
        step5Popup.addEventListener('click', (e) => {
            if (e.target === step5Popup) {
                step5Popup.classList.remove('show');
            }
        });
    }

    // --- Services Horizontal Scroll Logic ---
    const servicesContainer = document.getElementById('servicesScrollContainer');
    if (servicesContainer) {
        const cards = Array.from(servicesContainer.querySelectorAll('.service-card-horizontal'));
        const dotsContainer = document.getElementById('servicesNavDots');
        
        let isHovered = false;

        // Generate dots
        cards.forEach((card, index) => {
            // Click to redirect
            card.addEventListener('click', () => {
                window.location.href = '#contact';
            });
            card.style.cursor = 'pointer';

            const dot = document.createElement('div');
            dot.classList.add('dot');
            if (index === 0) dot.classList.add('active');
            dot.addEventListener('click', () => {
                // Pause auto-scroll temporarily on click
                isHovered = true;
                servicesContainer.style.scrollSnapType = 'x mandatory';
                
                // Scroll card into center view
                const scrollPos = card.offsetLeft - (servicesContainer.clientWidth / 2) + (card.offsetWidth / 2);
                servicesContainer.scrollTo({
                    left: scrollPos,
                    behavior: 'smooth'
                });
                
                // Resume auto-scroll after a delay
                setTimeout(() => isHovered = false, 2000);
            });
            dotsContainer.appendChild(dot);
        });

        const dots = Array.from(dotsContainer.querySelectorAll('.dot'));

        // Update active dot on scroll
        servicesContainer.addEventListener('scroll', () => {
            const centerPosition = servicesContainer.scrollLeft + (servicesContainer.clientWidth / 2);
            let activeIndex = 0;
            let minDistance = Infinity;

            cards.forEach((card, index) => {
                const cardCenter = card.offsetLeft + (card.offsetWidth / 2);
                const distance = Math.abs(centerPosition - cardCenter);
                if (distance < minDistance) {
                    minDistance = distance;
                    activeIndex = index;
                }
            });

            dots.forEach(d => d.classList.remove('active'));
            if(dots[activeIndex]) {
                dots[activeIndex].classList.add('active');
            }
        });

        // Continuous Auto Scroll
        let animationFrameId;
        let scrollDirection = 1;
        let scrollSpeed = 0.8; // Adjust speed for slow smooth movement

        const continuousScroll = () => {
            if (!isHovered) {
                // Disable snap during continuous scroll to prevent jitter
                servicesContainer.style.scrollSnapType = 'none';
                
                servicesContainer.scrollLeft += scrollSpeed * scrollDirection;
                
                // Reverse direction smoothly if hitting edges
                if (servicesContainer.scrollLeft + servicesContainer.clientWidth >= servicesContainer.scrollWidth - 1) {
                    scrollDirection = -1;
                } else if (servicesContainer.scrollLeft <= 0) {
                    scrollDirection = 1;
                }
            } else {
                // Enable snap when hovered/touched for native swipe feel
                servicesContainer.style.scrollSnapType = 'x mandatory';
            }
            animationFrameId = requestAnimationFrame(continuousScroll);
        };

        servicesContainer.addEventListener('mouseenter', () => isHovered = true);
        servicesContainer.addEventListener('mouseleave', () => isHovered = false);
        servicesContainer.addEventListener('touchstart', () => isHovered = true, {passive: true});
        servicesContainer.addEventListener('touchend', () => {
            setTimeout(() => isHovered = false, 2000);
        }, {passive: true});

        // Start the continuous scroll
        animationFrameId = requestAnimationFrame(continuousScroll);

        // GSAP Animations for Services
        gsap.to('.service-card-horizontal', {
            x: 0,
            opacity: 1,
            duration: 0.8,
            stagger: 0.15,
            ease: 'power2.out',
            scrollTrigger: {
                trigger: '.services-wrapper',
                start: 'top 85%',
            }
        });
    }
    // --- Projects Horizontal Navigation Logic ---
    const projectsContainer = document.getElementById('project-gallery');
    if (projectsContainer) {
        const projectItems = Array.from(projectsContainer.querySelectorAll('.project-item'));
        const projectDotsContainer = document.getElementById('projectsNavDots');
        
        let isProjectHovered = false;

        // Generate dots for projects
        const projectUrls = ['resi.html', 'commercial.html', 'interiors.html'];

        projectItems.forEach((item, index) => {
            // Add click navigation
            item.addEventListener('click', () => {
                window.location.href = projectUrls[index];
            });
            item.style.cursor = 'pointer';

            const dot = document.createElement('div');
            dot.classList.add('dot');
            if (index === 0) dot.classList.add('active');
            
            dot.addEventListener('click', () => {
                isProjectHovered = true;
                projectsContainer.style.scrollSnapType = 'x mandatory';
                
                // Scroll card into center view
                const scrollPos = item.offsetLeft - (projectsContainer.clientWidth / 2) + (item.offsetWidth / 2);
                projectsContainer.scrollTo({
                    left: scrollPos,
                    behavior: 'smooth'
                });
                
                setTimeout(() => isProjectHovered = false, 2000);
            });
            projectDotsContainer.appendChild(dot);
        });

        const projectDots = Array.from(projectDotsContainer.querySelectorAll('.dot'));

        // Update active dot on scroll
        projectsContainer.addEventListener('scroll', () => {
            const centerPosition = projectsContainer.scrollLeft + (projectsContainer.clientWidth / 2);
            let activeIndex = 0;
            let minDistance = Infinity;

            projectItems.forEach((item, index) => {
                const itemCenter = item.offsetLeft + (item.offsetWidth / 2);
                const distance = Math.abs(centerPosition - itemCenter);
                if (distance < minDistance) {
                    minDistance = distance;
                    activeIndex = index;
                }
            });

            projectDots.forEach(d => d.classList.remove('active'));
            if(projectDots[activeIndex]) {
                projectDots[activeIndex].classList.add('active');
            }
        });
        
        // GSAP Animation for Projects
        gsap.from('.project-item', {
            y: 40,
            opacity: 0,
            duration: 1,
            stagger: 0.15,
            ease: 'power3.out',
            scrollTrigger: {
                trigger: '.projects-grid',
                start: 'top 80%',
            }
        });
    }

    // Trust Image Box Floating Animation
    gsap.to('.trust-card-anim', {
        y: -15,
        duration: 2,
        yoyo: true,
        repeat: -1,
        ease: "sine.inOut"
    });

    // Lead Form Submission
    const leadForm = document.getElementById('leadForm');
    if(leadForm) {
        leadForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const btn = e.target.querySelector('button');
            const originalText = btn.innerHTML;
            btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
            
            setTimeout(() => {
                btn.innerHTML = '<i class="fas fa-check"></i> Request Sent Successfully!';
                btn.style.backgroundColor = '#25D366';
                btn.style.color = '#fff';
                leadForm.reset();
                
                setTimeout(() => {
                    btn.innerHTML = originalText;
                    btn.style.backgroundColor = '';
                    btn.style.color = '';
                }, 3000);
            }, 1500);
        });
    }
    // Appointment Popup Logic
    const popupOverlay = document.getElementById('appointment-popup');
    const popupCloseBtn = document.getElementById('popup-close-btn');

    if (popupOverlay && popupCloseBtn) {
        // Check session storage so it doesn't reopen in the same session once closed
        const hasSeenPopup = sessionStorage.getItem('hasSeenAppointmentPopup');
        
        if (!hasSeenPopup) {
            // Show popup after 2.5 seconds
            setTimeout(() => {
                popupOverlay.classList.add('show');
            }, 2500);
        }

        // Close logic on X button
        popupCloseBtn.addEventListener('click', () => {
            popupOverlay.classList.remove('show');
            sessionStorage.setItem('hasSeenAppointmentPopup', 'true');
        });

        // Close on clicking outside the popup content
        popupOverlay.addEventListener('click', (e) => {
            if (e.target === popupOverlay) {
                popupOverlay.classList.remove('show');
                sessionStorage.setItem('hasSeenAppointmentPopup', 'true');
            }
        });

        // Handle popup form submission
        const popupForm = document.getElementById('popup-form');
        if (popupForm) {
            popupForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const btn = popupForm.querySelector('button');
                const originalText = btn.innerHTML;
                btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
                
                setTimeout(() => {
                    btn.innerHTML = '<i class="fas fa-check"></i> Request Sent Successfully!';
                    btn.style.backgroundColor = '#25D366'; // Green success color
                    btn.style.color = '#fff';
                    popupForm.reset();
                    
                    // Close popup after success
                    setTimeout(() => {
                        popupOverlay.classList.remove('show');
                        sessionStorage.setItem('hasSeenAppointmentPopup', 'true');
                        btn.innerHTML = originalText;
                        btn.style.backgroundColor = ''; // Restore original style
                        btn.style.color = '';
                    }, 2000);
                }, 1500);
            });
        }
    }

});
