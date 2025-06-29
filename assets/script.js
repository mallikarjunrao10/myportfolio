document.addEventListener('DOMContentLoaded', () => {
    const navLinks = document.querySelectorAll('.nav-link');
    const header = document.getElementById('main-header');
    const mobileMenu = document.getElementById('mobile-menu'); // Get the mobile menu toggle button
    const mainNav = document.getElementById('main-nav');       // Get the main navigation element

    // Get contact form elements
    const contactForm = document.getElementById('contactForm'); // Added to get the contact form
    const loadingIndicator = document.getElementById('loadingIndicator'); // Added for loading spinner
    const formMessage = document.getElementById('formMessage'); // Added for form messages

    // IMPORTANT: Replace this with your deployed Google Apps Script Web App URL.
    // Follow the steps provided previously to get this URL.
    const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxvhi_sCSa7rWG-J52QxrWvIK4Xpm-2jTST_LwxOg06sRMvTCVs_QT-VxgymuNja0El/exec'; // Placeholder for your script URL

    // Toggle mobile menu visibility when the hamburger icon is clicked
    if (mobileMenu && mainNav) { // Ensure elements exist before adding listeners
        mobileMenu.addEventListener('click', () => {
            mainNav.classList.toggle('active'); // Toggles the 'active' class on the navigation
        });
    }

    // Smooth Scrolling for Navigation
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault(); // Prevent default jump

            // Close mobile menu if it's open when a nav link is clicked
            if (mainNav && mainNav.classList.contains('active')) {
                mainNav.classList.remove('active');
            }

            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);

            if (targetSection) {
                // Get header height for offset
                const headerHeight = header.offsetHeight;
                
                // Calculate position considering fixed header
                const targetPosition = targetSection.offsetTop - headerHeight;

                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });

                // Optional: Add 'active' class to current nav link
                navLinks.forEach(item => item.classList.remove('active'));
                this.classList.add('active');
            }
        });
    });

    // Optional: Add 'active' class to nav link on scroll
    const sections = document.querySelectorAll('section[id]');
    function setActiveNavLink() {
        let current = '';
        // Adjust scroll position check to consider fixed header height
        // Adding a small offset (+1) ensures the section is fully past the header top
        const scrollY = window.pageYOffset + header.offsetHeight + 1; 

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            
            // Check if the current scroll position is within the section boundaries
            if (scrollY >= sectionTop && scrollY <= (sectionTop + sectionHeight)) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            // Check if the link's href includes the current section ID (e.g., "#home" includes "home")
            if (link.getAttribute('href').includes(current)) {
                link.classList.add('active');
            }
        });
    }

    // Attach the scroll event listener and call it once on load
    window.addEventListener('scroll', setActiveNavLink);
    setActiveNavLink(); // Call on load to set initial active link

    // Handle form submission for contact form
    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault(); // Prevent default form submission

            // Clear previous messages and show loading spinner
            formMessage.style.display = 'none';
            formMessage.classList.remove('success', 'error');
            loadingIndicator.style.display = 'block';
            contactForm.querySelector('button[type="submit"]').disabled = true; // Disable button

            const formData = new FormData(contactForm);
            const data = {};
            // Convert FormData to a plain object
            for (let [key, value] of formData.entries()) {
                if (key === 'interestedInDevelopment') { // Handle checkbox value
                    data[key] = value === 'on' ? 'Yes' : 'No';
                } else {
                    data[key] = value;
                }
            }

            try {
                const response = await fetch(SCRIPT_URL, {
                    method: 'POST',
                    mode: 'no-cors', // Important for Google Apps Script as a simple endpoint
                    headers: {
                        'Content-Type': 'application/json', // Specify content type
                    },
                    body: JSON.stringify(data), // Send JSON data
                });

                // Since mode: 'no-cors' prevents reading response, assume success if no network error
                // For a more robust solution, you'd need a CORS-enabled server or JSONP.
                // For simple Google Apps Script, no-cors is usually sufficient for submission.
                
                formMessage.textContent = 'Thank you for your inquiry! We will get back to you soon.';
                formMessage.classList.add('success');
                formMessage.style.display = 'block';
                contactForm.reset(); // Clear the form fields
            } catch (error) {
                console.error('Error submitting form:', error);
                formMessage.textContent = 'There was an error submitting your request. Please try again or contact us directly.';
                formMessage.classList.add('error');
                formMessage.style.display = 'block';
            } finally {
                loadingIndicator.style.display = 'none'; // Hide loading spinner
                contactForm.querySelector('button[type="submit"]').disabled = false; // Re-enable button
                
                // Hide the message after 5 seconds
                setTimeout(() => {
                    formMessage.style.display = 'none';
                    formMessage.classList.remove('success', 'error'); // Clean up classes
                }, 5000); // 5000 milliseconds = 5 seconds
            }
        });
    }
});
