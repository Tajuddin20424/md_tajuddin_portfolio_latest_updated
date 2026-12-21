// =========================================================
// Md. Tajuddin – Portfolio Script
// =========================================================
document.addEventListener('DOMContentLoaded', () => {

    // ---------- 1. Typing effect + matching description ----------
    const roles = [
        {
            title: 'Python / Django Developer',
            desc: 'I develop secure, scalable web applications using <span class="hl">Python</span>, <span class="hl">Django</span> and <span class="hl">MySQL</span>, with clean code and role-based access.'
        },
        {
            title: 'ERP Systems Developer',
            desc: 'I build <span class="hl">ERP</span> and <span class="hl">business management systems</span> that automate daily operations, workflows and reporting for growing businesses.'
        },
        {
            title: 'Full-Stack Software Developer',
            desc: 'I handle the complete product &mdash; from database and backend to clean, responsive user interfaces with <span class="hl">JavaScript</span>, <span class="hl">Bootstrap</span> and <span class="hl">Tailwind</span>.'
        }
    ];

    const heroDesc = document.getElementById('heroDesc');

    if (typeof Typed !== 'undefined' && document.querySelector('.text')) {
        new Typed('.text', {
            strings: roles.map(r => r.title),
            typeSpeed: 70,
            backSpeed: 40,
            backDelay: 2500,
            loop: true,
            preStringTyped: (i) => {
                if (!heroDesc) return;
                heroDesc.classList.add('fade');
                setTimeout(() => {
                    heroDesc.innerHTML = roles[i].desc;
                    heroDesc.classList.remove('fade');
                }, 250);
            }
        });
    }

    // ---------- 2. Scroll animations ----------
    if (typeof AOS !== 'undefined') {
        AOS.init({ duration: 800, once: true, offset: 80, easing: 'ease-out' });
    }

    // ---------- 3. Mobile menu ----------
    const menuBtn = document.getElementById('menuBtn');
    const navbar = document.getElementById('navbar');

    const closeMenu = () => {
        navbar.classList.remove('open');
        menuBtn.querySelector('i').className = 'bx bx-menu';
    };

    menuBtn.addEventListener('click', () => {
        const isOpen = navbar.classList.toggle('open');
        menuBtn.querySelector('i').className = isOpen ? 'bx bx-x' : 'bx bx-menu';
    });

    navbar.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));

    // ---------- 4. Header shadow + back-to-top ----------
    const header = document.getElementById('header');
    const toTop = document.getElementById('toTop');

    // hide the navbar when scrolling down, show it again when scrolling up
    let lastY = window.scrollY;
    let ticking = false;

    const onScroll = () => {
        const y = window.scrollY;
        header.classList.toggle('scrolled', y > 20);
        toTop.classList.toggle('show', y > 500);

        const menuOpen = navbar.classList.contains('open');
        const diff = y - lastY;

        if (y < 120 || menuOpen) {
            header.classList.remove('nav-hidden');      // always visible near the top
        } else if (diff > 6) {
            header.classList.add('nav-hidden');         // scrolling down
        } else if (diff < -6) {
            header.classList.remove('nav-hidden');      // scrolling up
        }

        if (Math.abs(diff) > 6) lastY = y;
        ticking = false;
    };

    window.addEventListener('scroll', () => {
        if (!ticking) {
            requestAnimationFrame(onScroll);
            ticking = true;
        }
    }, { passive: true });
    onScroll();

    // show the navbar again when the mouse goes to the top of the screen
    document.addEventListener('mousemove', e => {
        if (e.clientY < 70) header.classList.remove('nav-hidden');
    });

    // ---------- 5. Active nav link while scrolling ----------
    const navLinks = navbar.querySelectorAll('a');
    const sections = [...navLinks]
        .map(link => document.querySelector(link.getAttribute('href')))
        .filter(Boolean);

    const sectionObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                navLinks.forEach(link => {
                    link.classList.toggle('active', link.getAttribute('href') === '#' + entry.target.id);
                });
            }
        });
    }, { rootMargin: '-45% 0px -50% 0px' });

    sections.forEach(section => sectionObserver.observe(section));

    // ---------- 6. Project filter ----------
    const filterBtns = document.querySelectorAll('.filter-btn');
    // only the main project cards are filtered – Frontend Projects always stay visible
    const projectCards = [...document.querySelectorAll('.project-card')].filter(c => !c.closest('.practice'));

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filter = btn.dataset.filter;
            projectCards.forEach(card => {
                const show = filter === 'all' || card.dataset.cat === filter;
                card.classList.toggle('hide', !show);
            });
            // cards that were hidden by the filter get their zoom-in animation too
            if (typeof AOS !== 'undefined') AOS.refresh();
        });
    });

    // turns FormSubmit's answer into a clear message
    const formError = (err) => {
        const m = (err && err.message) || '';
        if (location.protocol === 'file:')
            return 'Forms only work on the live website (not when the HTML file is opened directly).';
        if (/activat/i.test(m))
            return 'Form not activated yet – please check the inbox of mttajuddin01@gmail.com for the "Activate Form" email.';
        return '';
    };

    // ---------- 7. Contact form (Formspree mjyrvjbp → mttajuddin01@gmail.com, no page reload) ----------
    // fd = a copy of the form data (taken before the form is cleared)
    const sendForm = async (formEl, fd = new FormData(formEl)) => {
        let res;
        try {
            res = await fetch(formEl.action, {
                method: 'POST',
                body: fd,
                headers: { Accept: 'application/json' },
                keepalive: true          // keeps sending even if the visitor closes the popup/page
            });
        } catch (netErr) {
            throw new Error('Network blocked – the form service could not be reached (ad-blocker, VPN or no internet).');
        }
        let data = {};
        try { data = await res.json(); } catch (e) {}
        // Formspree answers {ok:true}; FormSubmit answers {success:"true"}
        const ok = res.ok && (data.ok === true || String(data.success) === 'true');
        if (!ok) {
            console.warn('Form service answer:', res.status, data);
            const msg = data.message || (data.errors || []).map(e => e.message).join(' ') || ('Server error ' + res.status);
            throw new Error(msg);
        }
        return data;
    };
    const form = document.getElementById('contactForm');
    const submitBtn = document.getElementById('submitBtn');
    const btnText = submitBtn.querySelector('span');
    const statusEl = document.getElementById('formStatus');

    // ⚡ instant: the visitor sees "sent" right away, the email is delivered in the background
    form.addEventListener('submit', e => {
        e.preventDefault();

        // email subject shows who wrote and what they need
        const who = (form.elements.name.value || '').trim();
        const need = form.elements.service.value || 'Message';
        document.getElementById('contactSubject').value = 'Portfolio: ' + need + ' – from ' + who;

        const fd = new FormData(form);            // copy before clearing the form
        const body = 'Name: ' + fd.get('name') + '\n' +
                     'Email: ' + fd.get('email') + '\n' +
                     'Need: ' + fd.get('service') + '\n\n' + fd.get('message');
        const subject = fd.get('_subject');

        form.reset();
        statusEl.className = 'form-status ok';
        statusEl.textContent = 'Thank you! Your message has been sent. I will reply soon.';

        sendForm(form, fd).catch(err => {
            statusEl.className = 'form-status err';
            const reason = formError(err) || err.message;
            const mailto = 'mailto:mttajuddin01@gmail.com?subject=' + encodeURIComponent(subject) +
                '&body=' + encodeURIComponent(body);
            statusEl.innerHTML = 'Could not send: ' + reason.replace(/</g, '&lt;') +
                '<br><a href="' + mailto + '">Click here to send the same message by email</a> or message me on WhatsApp.';
        });
    });

    // "Get a quote" on a service card → pre-selects that service in the contact form
    document.querySelectorAll('[data-service]').forEach(link => link.addEventListener('click', () => {
        const sel = form.elements.service;
        if (sel) sel.value = link.dataset.service;
        // industry cards also start the message for the visitor
        const msg = form.elements.message;
        if (link.dataset.msg && msg && !msg.value.trim()) msg.value = link.dataset.msg + ' ';
        setTimeout(() => form.elements.name.focus({ preventScroll: true }), 700);
    }));

    // ---------- 8. Certificate modal (internship + IEEE) ----------
    // ✏️ Each certificate's popup text. The image is taken from the thumbnail
    //    inside the same .cert-box, so you only change the image path in index.html.
    const certData = {
        internship: {
            label: 'Certificate of Completion',
            title: 'Programming and Software Development <span class="nowrap">(Python-Django)</span>',
            meta: [
                { icon: 'bx-buildings', text: 'Team Solutions Bangladesh' },
                { icon: 'bx-calendar', text: '1 Apr 2026 – 31 Aug 2026' },
                { icon: 'bx-user', text: 'Md. Tajuddin' }
            ],
            download: 'Md_Tajuddin_Internship_Certificate.jpg',
            paper: ''
        },
        ieee: {
            label: 'Certificate of Presentation · IEEE COMPAS 2025',
            title: 'PneumoniaXAttnNet: An Attention-Driven Xception Framework for Accurate Pneumonia Classification with XAI',
            meta: [
                { icon: 'bx-hash', text: 'Paper ID: 681' },
                { icon: 'bx-buildings', text: 'IEEE Computer Society, Bangladesh Chapter' },
                { icon: 'bx-map', text: 'Islamic University, Kushtia' },
                { icon: 'bx-calendar', text: '23–24 Oct 2025' }
            ],
            download: 'Md_Tajuddin_IEEE_COMPAS_2025_Certificate.jpg',
            paper: 'https://www.researchgate.net/publication/400739445_PneumoniaXAttnNet_An_Attention-Driven_Xception_Framework_for_Accurate_Pneumonia_Classification_with_XAI'
        },
        // datasets (picture = styles/dataset_pictures/pictureN.png, taken from the card)
        ds1: {
            label: 'Published Dataset · Mendeley Data',
            title: 'Bangladeshi Cow Breed Identification',
            meta: [
                { icon: 'bx-calendar', text: 'Oct 2025' },
                { icon: 'bx-data', text: 'Mendeley Data' },
                { icon: 'bx-user', text: 'Md. Tajuddin' }
            ],
            download: 'Cow_Breed_Dataset_Preview.png',
            paper: 'https://data.mendeley.com/datasets/yd84s35d73/1',
            linkText: 'View Dataset', linkIcon: 'bx-link-external'
        },
        ds2: {
            label: 'Published Dataset · Mendeley Data',
            title: 'Bangladeshi Street Food Dataset',
            meta: [
                { icon: 'bx-calendar', text: 'Nov 2025' },
                { icon: 'bx-data', text: 'Mendeley Data' },
                { icon: 'bx-user', text: 'Md. Tajuddin' }
            ],
            download: 'Street_Food_Dataset_Preview.png',
            paper: 'https://data.mendeley.com/datasets/pjkrx3kk8h/2',
            linkText: 'View Dataset', linkIcon: 'bx-link-external'
        },
        ds3: {
            label: 'Published Dataset · Mendeley Data',
            title: 'RoadCrime-CCTV: Roadside Crime Detection',
            meta: [
                { icon: 'bx-calendar', text: 'Jun 2026' },
                { icon: 'bx-data', text: 'Mendeley Data' },
                { icon: 'bx-user', text: 'Md. Tajuddin' }
            ],
            download: 'RoadCrime_CCTV_Dataset_Preview.png',
            paper: 'https://data.mendeley.com/drafts/zck95d5zs7',
            linkText: 'View Dataset', linkIcon: 'bx-link-external'
        },
        // other certificates (pictures in styles/others_certificate/)
        comp: {
            label: 'Certificate · Computer Office Application',
            title: 'Computer Office Application – Technical Education Program',
            meta: [
                { icon: 'bx-buildings', text: 'Daffodil Information Technology Foundation (DITF)' },
                { icon: 'bx-calendar', text: 'Jan 2021 – Jun 2021' },
                { icon: 'bx-medal', text: 'Grade: A+' }
            ],
            download: 'Md_Tajuddin_Computer_Office_Application_Certificate.jpg',
            paper: ''
        },
        gfx: {
            label: 'Certificate of Achievement',
            title: 'Graphic Design (3 Months) Course Certification',
            meta: [
                { icon: 'bx-buildings', text: 'Digital IT Institute' },
                { icon: 'bx-calendar', text: 'Issued 12 Apr 2022' },
                { icon: 'bx-user', text: 'Md. Tajuddin' }
            ],
            download: 'Md_Tajuddin_Graphic_Design_Certificate.jpg',
            paper: ''
        },
        // research figures (Research section – styles/research_img/ and styles/services/)
        rfig1: {
            label: 'Research Figure · PneumoniaXAttnNet',
            title: 'PneumoniaXAttnNet – Research highlight',
            meta: [
                { icon: 'bx-microphone', text: 'IEEE COMPAS 2025' },
                { icon: 'bx-hash', text: 'Paper ID: 681' }
            ],
            download: 'PneumoniaXAttnNet_Figure.png',
            paper: 'https://www.researchgate.net/publication/400739445_PneumoniaXAttnNet_An_Attention-Driven_Xception_Framework_for_Accurate_Pneumonia_Classification_with_XAI'
        },
        rfig2: {
            label: 'Research Figure · PneumoniaXAttnNet',
            title: 'Proposed model architecture',
            meta: [
                { icon: 'bx-layer', text: 'Pretrained Xception + channel & spatial attention' },
                { icon: 'bx-microphone', text: 'IEEE COMPAS 2025' }
            ],
            download: 'PneumoniaXAttnNet_Architecture.png',
            paper: 'https://www.researchgate.net/publication/400739445_PneumoniaXAttnNet_An_Attention-Driven_Xception_Framework_for_Accurate_Pneumonia_Classification_with_XAI'
        }
    };

    const certModal = document.getElementById('certModal');

    if (certModal) {
        const modalImg = document.getElementById('certModalImg');
        const certDownload = document.getElementById('certDownload');
        const certPaper = document.getElementById('certPaper');

        const openCert = (key) => {
            const c = certData[key] || certData.internship;
            const thumb = document.querySelector(`button[data-cert-open="${key}"] img`);
            const src = thumb ? thumb.getAttribute('src') : modalImg.getAttribute('src');

            modalImg.src = src;
            modalImg.alt = c.label + ' – Md. Tajuddin';
            document.getElementById('certModalLabel').textContent = c.label;
            document.getElementById('certModalTitle').innerHTML = c.title;
            document.getElementById('certModalMeta').innerHTML =
                c.meta.map(m => `<span><i class="bx ${m.icon}"></i> ${m.text}</span>`).join('');
            if (certDownload) {
                certDownload.href = src;
                certDownload.setAttribute('download', c.download);
            }
            if (certPaper) {
                certPaper.style.display = c.paper ? '' : 'none';
                if (c.paper) certPaper.href = c.paper;
                document.getElementById('certLinkText').textContent = c.linkText || 'Read Paper';
                document.getElementById('certLinkIcon').className = 'bx ' + (c.linkIcon || 'bx-file');
            }

            certModal.classList.add('open');
            certModal.setAttribute('aria-hidden', 'false');
            document.body.classList.add('no-scroll');
        };
        const closeCert = () => {
            certModal.classList.remove('open');
            certModal.setAttribute('aria-hidden', 'true');
            document.body.classList.remove('no-scroll');
        };

        document.querySelectorAll('[data-cert-open]').forEach(btn =>
            btn.addEventListener('click', () => openCert(btn.dataset.certOpen || 'internship')));
        certModal.querySelectorAll('[data-cert-close]').forEach(btn => btn.addEventListener('click', closeCert));
        certModal.addEventListener('click', e => { if (e.target === certModal) closeCert(); });
        document.addEventListener('keydown', e => { if (e.key === 'Escape') closeCert(); });
    }

    // ---------- 8b. Research section: figure switcher + copy DOI ----------
    const rsMain = document.getElementById('rsMain');
    if (rsMain) {
        const rsImg = document.getElementById('rsMainImg');
        const rsCaption = document.getElementById('rsCaption');
        document.querySelectorAll('.rs-thumb').forEach(t => t.addEventListener('click', () => {
            document.querySelectorAll('.rs-thumb').forEach(b => b.classList.toggle('active', b === t));
            rsImg.src = t.dataset.src;
            rsMain.dataset.certOpen = t.dataset.fig;        // the zoom popup shows this figure
            rsCaption.innerHTML = '<i class="bx bx-image"></i> ' + t.dataset.caption;
            rsMain.closest('.rs-figure').classList.remove('no-img');
        }));
    }

    document.querySelectorAll('.rs-doi').forEach(btn => btn.addEventListener('click', async () => {
        const doi = btn.dataset.doi;
        try {
            await navigator.clipboard.writeText('https://doi.org/' + doi);
        } catch (e) {
            const ta = Object.assign(document.createElement('textarea'), { value: 'https://doi.org/' + doi });
            document.body.appendChild(ta); ta.select();
            try { document.execCommand('copy'); } catch (e2) {}
            ta.remove();
        }
        btn.classList.add('copied');
        const icon = btn.querySelector('i');
        icon.className = 'bx bx-check';
        setTimeout(() => { btn.classList.remove('copied'); icon.className = 'bx bx-copy'; }, 1600);
    }));

    // ---------- 9. Project details modal ----------
    // ✏️ Edit your project info here. Put screenshots in styles/internship_project/
    //    and paste your GitHub / live links (leave '' if you don't have one yet).
    const projectData = {
        // HR & Payroll – Django ERP module (repo: erp_system_hr_and_payroll)
        hrpayroll: {
            label: 'Python / Django · ERP Module',
            title: 'HR & Payroll – Django ERP Module',
            subtitle: 'Employee records, head-wise salary setup, monthly salary sheets and automatic posting to accounts',

            badges: [
                { text: 'ERP module', type: 'green' },
                { text: 'Django + MySQL', type: 'blue' },
                { text: 'PDF reports', type: 'gray' }
            ],

            // pictures: styles/python_django_projects/hr_payroll_portfolio_pictures/
            images: [
                'styles/python_django_projects/hr_payroll_portfolio_pictures/01-hr-payroll-cover.png',
                'styles/python_django_projects/hr_payroll_portfolio_pictures/02-hr-payroll-modules.png',
                'styles/python_django_projects/hr_payroll_portfolio_pictures/03-login.png',
                'styles/python_django_projects/hr_payroll_portfolio_pictures/04-employee-personal-details.png',
                'styles/python_django_projects/hr_payroll_portfolio_pictures/05-education-details.png',
                'styles/python_django_projects/hr_payroll_portfolio_pictures/06-training-details.png',
                'styles/python_django_projects/hr_payroll_portfolio_pictures/07-experience-details.png',
                'styles/python_django_projects/hr_payroll_portfolio_pictures/08-designations.png',
                'styles/python_django_projects/hr_payroll_portfolio_pictures/09-organization-details.png',
                'styles/python_django_projects/hr_payroll_portfolio_pictures/10-salary-setup.png',
                'styles/python_django_projects/hr_payroll_portfolio_pictures/11-monthly-salary-process.png',
                'styles/python_django_projects/hr_payroll_portfolio_pictures/12-salary-sheet.png',
                'styles/python_django_projects/hr_payroll_portfolio_pictures/13-salary-slip.png'
            ],

            meta: [
                { icon: 'bx-group', text: 'Employee master data and 360° profile' },
                { icon: 'bx-money', text: 'Head-wise salary setup and monthly payroll' },
                { icon: 'bx-git-merge', text: 'Integrated with Accounts and Users' },
                { icon: 'bx-file', text: 'PDF salary sheets and slips with ReportLab' }
            ],

            overview: 'The HR & Payroll module manages a company\'s employees and monthly payroll inside a multi-module Django ERP. HR keeps a full profile for every employee: personal, organisational, education, experience and training details. Each employee\'s salary structure is set up head by head (for example Basic, House Rent, TA/DA). Every month, payroll moves through a review step and becomes the final salary sheet. From the sheet, staff print salary slips and a PDF report, and the total salary is posted to the accounts as one transaction.',

            features: [
                'Employee master data: personal details with photo, plus department and designation (organisation details).',
                'Education, experience and training records for every employee.',
                'Employee 360° report: one page with the full profile, where education, experience and training can be added, edited or removed in place, with field validation.',
                'Department and designation setup.',
                'Head-wise salary setup: assign salary heads and amounts to each employee, with employee and head search and a duplicate check.',
                'Monthly payroll review (middleware): import the salary setup for a month and year, adjust it (bonus, deduction, one-off changes), then save.',
                'Salary sheet generation: move the reviewed data into the final salary sheet for that month. Re-generating safely replaces the old sheet instead of doubling it.',
                'Salary sheet preview: salary heads become columns, grouped by employee with department, designation and a total per employee.',
                'Salary slip for each employee, and a landscape A4 PDF salary sheet for the whole month.',
                'Accounts posting: the month\'s payroll is saved as a transaction (reference SALARY-YYYY-MM) in the ERP\'s accounts module.',
                'Technical: three-stage payroll flow – setup, then monthly review, then final sheet. HR can correct a month\'s figures without changing anyone\'s base salary.',
                'Technical: dynamic pivot in Python – salary rows are grouped per employee and the salary heads become the columns of the sheet and PDF automatically, so a new head needs no code change.',
                'Technical: raw SQL with parameterised queries on MySQL, joining the payroll, employee, department, designation and transaction-head tables.',
                'Technical: data integrity – duplicate checks for salary setup and for each month\'s sheet, and server-side validation of numbers and dates.',
                'Technical: PDF generation with ReportLab for salary sheets and slips.',
                'Technical: AJAX-driven UI with jQuery – search, month and year combos, inline edit and saves without page reloads.',
                'Technical: integrated with the ERP\'s Accounts (transaction heads, transactions) and Users modules.'
            ],

            stack: [
                { cat: 'Backend', tech: 'Python, Django' },
                { cat: 'Database', tech: 'MySQL (raw SQL, parameterised queries)' },
                { cat: 'Interaction', tech: 'jQuery, AJAX' },
                { cat: 'PDF', tech: 'ReportLab' },
                { cat: 'Frontend', tech: 'HTML5, CSS3, Bootstrap' }
            ],

            footer: [
                { icon: 'bx-group', text: 'HR & Payroll ERP' },
                { icon: 'bxl-django', text: 'Python / Django' }
            ],
            github: 'https://github.com/Tajuddin20424/erp_system_hr_and_payroll',
            demo: ''
        },
        // Hotel Management – Django ERP module (repo: erp_system_hotel_management)
        hotel: {
            label: 'Python / Django · ERP Module',
            title: 'Hotel Management – Django ERP Module',
            subtitle: 'Guest check-in, room and bed occupancy, room transfers and billing inside a multi-module ERP',

            badges: [
                { text: 'ERP module', type: 'green' },
                { text: 'Django + MySQL', type: 'blue' },
                { text: 'PDF reports', type: 'gray' }
            ],

            // pictures: styles/python_django_projects/hotel_portfolio_pictures/
            images: [
                'styles/python_django_projects/hotel_portfolio_pictures/01-hotel-cover.png',
                'styles/python_django_projects/hotel_portfolio_pictures/02-hotel-modules.png',
                'styles/python_django_projects/hotel_portfolio_pictures/03-login.png',
                'styles/python_django_projects/hotel_portfolio_pictures/04-guest-information.png',
                'styles/python_django_projects/hotel_portfolio_pictures/05-bed-categories.png',
                'styles/python_django_projects/hotel_portfolio_pictures/06-bed-transfer.png',
                'styles/python_django_projects/hotel_portfolio_pictures/07-new-booking-payment.png',
                'styles/python_django_projects/hotel_portfolio_pictures/08-hotel-payment-list.png',
                'styles/python_django_projects/hotel_portfolio_pictures/09-invoice-preview.png',
                'styles/python_django_projects/hotel_portfolio_pictures/10-consolidated-report.png'
            ],

            meta: [
                { icon: 'bx-hotel', text: 'Hotel front desk and billing' },
                { icon: 'bx-bed', text: 'Live bed occupancy and room transfers' },
                { icon: 'bx-git-merge', text: 'Integrated with Accounts, Users and SR' },
                { icon: 'bx-file', text: 'PDF reports with ReportLab' }
            ],

            overview: 'The Hotel Management module handles a hotel\'s daily front-desk and billing operations inside a multi-module Django ERP. Staff set up room categories and beds, register guests with their booking details and check them in to a vacant bed. They can move guests between rooms and bill them for their stay and services. Live occupancy, payments, dues and party payments are tracked, and every transaction links to the ERP\'s accounts.',

            features: [
                'Room setup: room or bed categories, and individual beds with occupancy status (vacant or occupied).',
                'Guest registration: guest profile with title, mobile, gender, date of birth, nationality, address, booking source and guest category, plus a photo upload and a duplicate-guest check.',
                'Check-in and check-out: assign a guest to a bed category and a vacant bed, with check-in and check-out dates, remarks and status.',
                'Room transfer: move a guest to another bed. The system checks that the new bed is vacant and not the same bed, then frees the old bed, occupies the new one and keeps a transfer history.',
                'Live occupancy summary: vacant and occupied bed counts at a glance.',
                'Hotel billing: search a guest, add room charges and services, then save the bill with discount, received amount, payment and due.',
                'Due collection and party payments: collect dues per invoice, or apply a lump-sum payment FIFO across the guest\'s oldest unpaid bills first.',
                'Reports and previews: payment list with filters (guest, SR, user, date) and PDF payment previews and reports.',
                'Guest transaction history: all bills and payments for a guest in one place.',
                'Technical: raw SQL with parameterised queries on a shared MySQL schema (hotel__guests__info, hotel__check__in__details, hotel__bed__info, hotel__bed__transfers, transaction__mains, transaction__details).',
                'Technical: transaction.atomic, so a guest, their check-in and the bed status save together or not at all.',
                'Technical: allocate_amount() splits discount, received, payment and due across bill lines with Decimal, so line totals always match the invoice total.',
                'Technical: FIFO payment algorithm that settles the oldest dues first.',
                'Technical: unique transaction ID generator for hotel bills.',
                'Technical: AJAX-driven UI with jQuery – guest search, dependent category and vacant-bed combo boxes, autocomplete and saves without page reloads.',
                'Technical: PDF generation with ReportLab for payment previews and reports.',
                'Technical: integrated with the ERP\'s Accounts, Users / transaction parties and SR modules.'
            ],

            stack: [
                { cat: 'Backend', tech: 'Python, Django' },
                { cat: 'Database', tech: 'MySQL (raw SQL, parameterised queries)' },
                { cat: 'Interaction', tech: 'jQuery, AJAX' },
                { cat: 'PDF', tech: 'ReportLab' },
                { cat: 'Frontend', tech: 'HTML5, CSS3, Bootstrap' }
            ],

            footer: [
                { icon: 'bx-hotel', text: 'Hotel Management ERP' },
                { icon: 'bxl-django', text: 'Python / Django' }
            ],
            github: 'https://github.com/Tajuddin20424/erp_system_hotel_management',
            demo: ''
        },
        // Diagnostic Center Management – Django ERP module (repo: erp_system_diagnosis)
        diagnosis: {
            label: 'Python / Django · ERP Module',
            title: 'Diagnostic Center Management – Django ERP Module',
            subtitle: 'Patient billing, referral commissions, lab reports and PDF reports inside a multi-module ERP',

            badges: [
                { text: 'ERP module', type: 'green' },
                { text: 'Django + MySQL', type: 'blue' },
                { text: 'PDF reports', type: 'gray' }
            ],

            // pictures: styles/python_django_projects/diagnosis_portfolio_pictures/
            images: [
                'styles/python_django_projects/diagnosis_portfolio_pictures/01-erp-cover.png',
                'styles/python_django_projects/diagnosis_portfolio_pictures/02-erp-modules.png',
                'styles/python_django_projects/diagnosis_portfolio_pictures/03-login.png',
                'styles/python_django_projects/diagnosis_portfolio_pictures/04-patients.png',
                'styles/python_django_projects/diagnosis_portfolio_pictures/05-diagnosis-billing.png',
                'styles/python_django_projects/diagnosis_portfolio_pictures/06-referral-report.png',
                'styles/python_django_projects/diagnosis_portfolio_pictures/07-salary-sheet.png',
                'styles/python_django_projects/diagnosis_portfolio_pictures/08-bed-transfer.png',
                'styles/python_django_projects/diagnosis_portfolio_pictures/09-all-transaction-report.png'
            ],

            meta: [
                { icon: 'bx-plus-medical', text: 'Diagnostic center operations' },
                { icon: 'bx-receipt', text: 'Invoices with Code128 barcode' },
                { icon: 'bx-git-merge', text: 'Integrated with Accounts, Doctors, SR & Users' },
                { icon: 'bx-file', text: 'PDF reports with ReportLab' }
            ],

            overview: 'The Diagnosis module manages the daily operations of a diagnostic center inside a multi-module Django ERP. Front-desk staff register patients and create test invoices, linking the referring doctor and sales representative (SR). Payments are collected as cash, due or with a discount. The lab enters test results against the invoice and prints a branded lab report. Management tracks each doctor\'s and SR\'s referral commission, due collections, party payments and income and expenses through filtered, printable PDF reports.',

            features: [
                'Patient registration and test billing: patient search, test (product) search, and doctor and SR autocomplete. Invoices are saved with bill amount, discount, net amount, paid and due.',
                'Invoice printing with barcode: every diagnosis invoice prints as a PDF with a Code128 barcode.',
                'Referral commission setup: set a commission per test group and test for each doctor and each SR, as a fixed amount (Tk) or a percentage. Copy one doctor\'s full setup to another in one click.',
                'Referral report: commission earned by each doctor or SR over a date range, viewed in the browser or exported as a PDF.',
                'Lab parameter setup: parameters by category and test head, with unit and normal reference range.',
                'Biochemistry result entry: find the invoice by autocomplete, load its tests, enter results against the reference ranges, then preview and print the lab report as a PDF.',
                'Due collection and party payments: collect dues with an optional due discount. Party payments are applied FIFO across a party\'s oldest unpaid invoices first.',
                'Payments, receipts and office expenses: payment and receive vouchers, plus office bazar (daily expense) entries, with list pages and PDF reports.',
                'Salesman (SR) reports: transaction summary and detailed reports by SR, filterable by doctor, patient and user, with PDF export.',
                'Technical: raw SQL with parameterised queries on a shared MySQL schema (transaction__mains, transaction__details, patient_info, lab_results, referral_setup), with transaction.atomic so an invoice and its detail rows always save together.',
                'Technical: upsert logic (INSERT … ON DUPLICATE KEY UPDATE) for referral setups, so saving or copying a doctor\'s commissions never creates duplicates.',
                'Technical: a shared allocate_amount() helper splits discounts and payments across invoice lines using Decimal, so line totals always add up exactly to the invoice total.',
                'Technical: FIFO payment algorithm that pays off the oldest dues first and updates each invoice\'s paid and due amounts.',
                'Technical: PDF generation with ReportLab – invoices with barcodes, lab reports, and referral, payment and salesman reports.',
                'Technical: AJAX-driven UI with jQuery – autocomplete, dependent combo boxes, filtered lists and saves without page reloads, all with CSRF-protected requests.',
                'Technical: integrated with the ERP\'s Accounts (transaction heads, groups, categories), Doctors, SR and Users modules.'
            ],

            stack: [
                { cat: 'Backend', tech: 'Python, Django' },
                { cat: 'Database', tech: 'MySQL (raw SQL, parameterised queries)' },
                { cat: 'Interaction', tech: 'jQuery, AJAX' },
                { cat: 'PDF / Barcode', tech: 'ReportLab (Code128)' },
                { cat: 'Frontend', tech: 'HTML5, CSS3, Bootstrap' }
            ],

            footer: [
                { icon: 'bx-plus-medical', text: 'Diagnostic Center ERP' },
                { icon: 'bxl-django', text: 'Python / Django' }
            ],
            github: 'https://github.com/Tajuddin20424/erp_system_diagnosis',
            demo: ''
        },
        school: {
            label: 'Internship Project · Team Solutions Bangladesh',
            title: 'School / Student Management System',
            subtitle: 'Built during the Python-Django training & internship program',

            // small coloured badges at the top of the details panel
            badges: [
                { text: 'Completed Project', type: 'green' },
                { text: 'Web Application', type: 'blue' },
                { text: 'Django', type: 'gray' }
            ],

            // screenshots: styles/python_django_projects/internship_project_pictures/picture1.png ... picture10.png
            images: Array.from({ length: 10 }, (_, i) =>
                `styles/python_django_projects/internship_project_pictures/picture${i + 1}.png`),

            meta: [
                { icon: 'bx-buildings', text: 'Team Solutions Bangladesh' },
                { icon: 'bx-calendar', text: 'Apr 2026 – Aug 2026' },
                { icon: 'bx-user', text: 'Role: Trainee & Intern Developer' }
            ],

            overview: 'A web-based School Management System developed using Python and Django to simplify and manage daily academic and administrative activities. The system provides centralized management of students, teachers, staff, classes, subjects, departments, and designations with AJAX-powered CRUD operations and role-based access control.',

            features: [
                'Student profile and contact information management.',
                'Teacher and staff directory management.',
                'Class, session and subject management.',
                'Department and designation management.',
                'AJAX-based CRUD operations without page reload.',
                'Secure authentication and role-based permissions.',
                'Active/Inactive status management.',
                'Database checking and SQL backup utilities.'
            ],

            // Technology Stack table (Category → Technology)
            stack: [
                { cat: 'Backend', tech: 'Python, Django' },
                { cat: 'Frontend', tech: 'HTML, CSS, JavaScript' },
                { cat: 'Database', tech: 'Project database' },
                { cat: 'Interaction', tech: 'AJAX, jQuery' },
                { cat: 'UI Framework', tech: 'Bootstrap' },
                { cat: 'Security', tech: 'Django Authentication & Permissions' }
            ],

            // short facts shown at the bottom-left of the popup
            footer: [
                { icon: 'bx-check-shield', text: 'Completed & certified' },
                { icon: 'bx-git-branch', text: 'Version-controlled with Git' },
                { icon: 'bx-group', text: 'Built in a team environment' }
            ],
            github: 'https://github.com/Tajuddin20424/studentms_django-main',   // ✏️ your GitHub repo link
            demo: ''      // e.g. 'https://your-demo-link.com'
        },

        // Coffee Shop Management (repo: Isd-lab-project1)
        coffee: {
            label: 'PHP Project · University Lab Project',
            title: 'Coffee Shop Management',
            subtitle: 'Coffee shop website with user accounts, online ordering and cash memo',

            badges: [
                { text: 'Completed Project', type: 'green' },
                { text: 'Web Application', type: 'blue' },
                { text: 'PHP & MySQL', type: 'gray' }
            ],

            // screenshots: styles/php_projects/coffeeshop_mgt_img/picture1.png ... picture12.png
            images: Array.from({ length: 12 }, (_, i) =>
                `styles/php_projects/coffeeshop_mgt_img/picture${i + 1}.png`),

            meta: [
                { icon: 'bx-book-open', text: 'ISD Lab Project · Southeast University' },
                { icon: 'bx-calendar', text: 'Jan 2025' },
                { icon: 'bx-user', text: 'Role: Full-Stack Developer' }
            ],

            overview: 'A coffee shop web application built with PHP and MySQL. Visitors can browse the menu, gallery and customer testimonials on a responsive landing page, create an account and log in, then place a coffee order and instantly receive a cash memo with item-wise prices and the total bill.',

            features: [
                'Responsive landing page: hero, about us, menu, gallery and contact.',
                'Menu categories: hot & cold beverages, refreshments, combos, desserts, burgers.',
                'Customer testimonials slider (Swiper.js).',
                'User registration and login with session handling.',
                'Passwords stored securely with bcrypt hashing.',
                'SQL-injection safe queries using MySQLi prepared statements.',
                'Order page for Espresso, Latte, Cappuccino and Mocha with quantities.',
                'Auto-generated cash memo with item totals and grand total.'
            ],

            stack: [
                { cat: 'Backend', tech: 'PHP' },
                { cat: 'Database', tech: 'MySQL (MySQLi)' },
                { cat: 'Frontend', tech: 'HTML, CSS, JavaScript' },
                { cat: 'UI / Slider', tech: 'Responsive CSS, Swiper.js' },
                { cat: 'Security', tech: 'Sessions, bcrypt, prepared statements' }
            ],

            footer: [
                { icon: 'bx-check-shield', text: 'Completed project' },
                { icon: 'bx-git-branch', text: 'Version-controlled with Git' },
                { icon: 'bx-lock-alt', text: 'Secure login & sessions' }
            ],
            github: 'https://github.com/Tajuddin20424/Isd-lab-project1',
            demo: ''
        },

        // MangoMart E-commerce (repo: mangomart-e-commerce-web-application)
        mango: {
            label: 'PHP Project · E-commerce Web Application',
            title: 'MangoMart – E-Commerce Web Application',
            subtitle: 'Online store for premium Bangladeshi mangoes from Rajshahi & Chapai Nawabganj',

            badges: [
                { text: 'E-commerce', type: 'green' },
                { text: 'Web Application', type: 'blue' },
                { text: 'PHP & MySQL', type: 'gray' }
            ],

            // screenshots: styles/php_projects/mangomart_e_Comarce_img/picture1.png ... picture8.png
            images: Array.from({ length: 8 }, (_, i) =>
                `styles/php_projects/mangomart_e_Comarce_img/picture${i + 1}.png`),

            meta: [
                { icon: 'bx-store', text: 'Online mango store' },
                { icon: 'bx-package', text: '8 mango varieties · per-kg pricing' },
                { icon: 'bx-user', text: 'Role: Developer' }
            ],

            overview: 'MangoMart is an online store for premium Bangladeshi mangoes, sourced from Rajshahi and Chapai Nawabganj. Customers can browse 8+ mango varieties, add them to a cart and place orders.',

            features: [
                'Responsive landing page with hero, "Why Choose Us", product grid, customer reviews and a promo banner.',
                'Product catalog of 8 varieties (Himsagar, Langra, Amrapali, Gopalbog, Khirsapath, Lokkhonbhog, Bombai, Fazli) with per-kg pricing.',
                'Slide-in shopping cart with live item count, remove option and an automatically updated total.',
                'Register / Login modals with toast notifications.',
                'PHP backend for authentication, cart, orders, products and reviews, with JSON responses.',
                'Passwords stored with password_hash() / password_verify(); every query uses prepared statements to block SQL injection.',
                'Orders are placed inside a database transaction (commit / rollback) that checks and deducts stock.',
                'Normalized MySQL schema with foreign keys and indexes: users, products, cart, orders, order_items, reviews, inquiries, admins, coupons.'
            ],

            stack: [
                { cat: 'Frontend', tech: 'HTML5, CSS3, JavaScript' },
                { cat: 'Backend', tech: 'PHP (JSON API)' },
                { cat: 'Database', tech: 'MySQL – normalized schema' },
                { cat: 'Security', tech: 'password_hash, prepared statements' },
                { cat: 'Icons', tech: 'Font Awesome' },
                { cat: 'Hosting', tech: 'Git & GitHub Pages' }
            ],

            footer: [
                { icon: 'bx-cart', text: 'Cart & checkout flow' },
                { icon: 'bx-git-branch', text: 'Version-controlled with Git' },
                { icon: 'bx-shield-quarter', text: 'Secure queries & transactions' }
            ],
            github: 'https://github.com/Tajuddin20424/mangomart-e-commerce-web-application',
            demo: ''      // ✏️ paste your GitHub Pages link here, e.g. 'https://tajuddin20424.github.io/...'
        },

        // BuzzBuy E-commerce (repo: e-commerce-website)
        buzzbuy: {
            label: 'PHP Project · E-commerce Website',
            title: 'BuzzBuy – E-Commerce Website',
            subtitle: 'Online fashion & lifestyle store – handbags, accessories and clothing',

            badges: [
                { text: 'E-commerce', type: 'green' },
                { text: 'Admin Panel', type: 'blue' },
                { text: 'PHP & MySQL', type: 'gray' }
            ],

            // screenshots: styles/php_projects/buzzbye_e_comarche_img/picture1.png ... picture8.png
            images: Array.from({ length: 8 }, (_, i) =>
                `styles/php_projects/buzzbye_e_comarche_img/picture${i + 1}.png`),

            meta: [
                { icon: 'bx-shopping-bag', text: 'Fashion & lifestyle store' },
                { icon: 'bx-layer', text: 'JS frontend + PHP/MySQL backend' },
                { icon: 'bx-user', text: 'Role: Developer' }
            ],

            overview: 'BuzzBuy is an online fashion and lifestyle store where users can browse handbags, accessories and clothing, filter and search products, manage a cart and read style blog posts. The repo has two versions: a JavaScript frontend that runs without a server, and a PHP/MySQL backend with an admin panel.',

            features: [
                'Responsive single-page layout with a sale banner, hero, products, about, blog and contact sections.',
                'Product catalog with category filters (All, On Sale, New Arrivals, Handbags, Accessories) and live search.',
                'Sale pricing with strike-through prices, New/Sale badges and stock indicators ("Low Stock – 5 left").',
                'Slide-in shopping cart with +/- quantity controls, item removal and a running total; the cart is kept after a page refresh.',
                'User registration and login with validation (matching passwords, minimum length), plus logout.',
                'Admin panel for adding, editing and deleting products and blog posts.',
                'Blog section with categories, author, date and a "Read More" view.',
                'Contact form whose messages are stored for admin review.',
                'PHP backend: OOP model classes using PDO prepared statements, session-based authentication with an admin role, hashed passwords, and checkout wrapped in a database transaction.',
                'MySQL schema: users, products, blog_posts, cart_items, orders, order_items, contact_messages.'
            ],

            stack: [
                { cat: 'Frontend', tech: 'HTML5, CSS3, JavaScript (ES6)' },
                { cat: 'Storage (JS version)', tech: 'LocalStorage' },
                { cat: 'Backend', tech: 'PHP (OOP, PDO)' },
                { cat: 'Database', tech: 'MySQL' },
                { cat: 'Icons', tech: 'Font Awesome' },
                { cat: 'Version control', tech: 'Git & GitHub' }
            ],

            footer: [
                { icon: 'bx-cart', text: 'Cart & checkout flow' },
                { icon: 'bx-cog', text: 'Admin panel' },
                { icon: 'bx-shield-quarter', text: 'PDO prepared statements' }
            ],
            github: 'https://github.com/Tajuddin20424/e-commerce-website',
            demo: ''      // ✏️ paste your GitHub Pages link here, e.g. 'https://tajuddin20424.github.io/...'
        },

        // Snake Game (repo: snake-game-java-netbeans)
        snake: {
            label: 'Java Project · Desktop Game',
            title: 'Snake Game – Java Swing (NetBeans)',
            subtitle: 'Classic Snake desktop game built with Java Swing and AWT',

            badges: [
                { text: 'Desktop Game', type: 'green' },
                { text: 'Java Swing', type: 'blue' },
                { text: 'OOP', type: 'gray' }
            ],

            // screenshots: styles/others_projects/snake_game_img/
            images: [
                'styles/others_projects/snake_game_img/01-Game-Start.png',
                'styles/others_projects/snake_game_img/02-Gameplay-Score-12.png',
                'styles/others_projects/snake_game_img/03-Game-Over.png'
            ],

            meta: [
                { icon: 'bx-joystick', text: 'Classic arcade game' },
                { icon: 'bx-grid-alt', text: '1200×500 board · 20px grid' },
                { icon: 'bx-code-alt', text: 'NetBeans IDE (Ant build)' }
            ],

            overview: 'A desktop version of the classic Snake game, built in Java with Swing and AWT. The player steers the snake with the arrow keys to eat apples. Each apple makes the snake one block longer and adds to the score, and the game ends if the snake hits a wall or its own body.',

            features: [
                'Smooth movement on a 20px grid inside a 1200×500 game board, driven by javax.swing.Timer.',
                'Arrow-key controls through a custom KeyAdapter; the snake can\'t reverse straight into itself.',
                'Apples spawn at random positions; eating one grows the snake and increases the score.',
                'Collision detection for the walls and for the snake\'s own body.',
                'Rainbow effect: the body and the apple are redrawn in random colors on every frame.',
                'Live score shown at the top, then a Game Over screen with the final score.',
                'Object-oriented structure: SnakeGame (entry point), GameFrame (JFrame window), GamePanel (game loop, rendering, input).',
                'Concepts used: OOP, event-driven programming, game loop, 2D graphics with Graphics, keyboard event handling, arrays for the snake\'s body.'
            ],

            stack: [
                { cat: 'Language', tech: 'Java' },
                { cat: 'GUI', tech: 'Swing, AWT' },
                { cat: 'Game loop', tech: 'javax.swing.Timer' },
                { cat: 'Graphics', tech: 'java.awt.Graphics (2D)' },
                { cat: 'IDE / Build', tech: 'NetBeans IDE (Ant build)' }
            ],

            footer: [
                { icon: 'bx-keyboard', text: 'Arrow-key controls' },
                { icon: 'bx-trophy', text: 'Live score' },
                { icon: 'bx-git-branch', text: 'Version-controlled with Git' }
            ],
            github: 'https://github.com/Tajuddin20424/snake-game-java-netbeans',
            demo: ''      // desktop app – no live demo
        },

        // Arduino Bluetooth Controlled Car (repo: arduino-bluetooth-bontrolled-car)
        arduino: {
            label: 'Hardware Project · IoT / Embedded',
            title: 'Arduino Bluetooth Controlled Car',
            subtitle: '4-wheel robotic car driven from an Android phone over Bluetooth',

            badges: [
                { text: 'IoT / Embedded', type: 'green' },
                { text: 'Arduino UNO', type: 'blue' },
                { text: 'Team project', type: 'gray' }
            ],

            // pictures: styles/others_projects/arduino_bluetooth_bontrolled-car_img/
            images: [
                'styles/others_projects/arduino_bluetooth_bontrolled-car_img/Picture1.png',
                'styles/others_projects/arduino_bluetooth_bontrolled-car_img/01-Cover-Top-View.jpg',
                'styles/others_projects/arduino_bluetooth_bontrolled-car_img/02-Front-Back-Lights-On.jpg',
                'styles/others_projects/arduino_bluetooth_bontrolled-car_img/03-Powered-On.jpg',
                'styles/others_projects/arduino_bluetooth_bontrolled-car_img/04-Circuit-Diagram.png',
                'styles/others_projects/arduino_bluetooth_bontrolled-car_img/05-Demo.gif'
            ],

            meta: [
                { icon: 'bx-group', text: 'Team project (4 members)' },
                { icon: 'bx-bluetooth', text: 'HC-05 · serial at 9600 baud' },
                { icon: 'bx-money', text: 'Cost: ~4,000 BDT' }
            ],

            overview: 'A 4-wheel robotic car that you drive from an Android phone over Bluetooth. An Arduino UNO reads single-character commands from the phone through an HC-05 module and drives four DC motors using an L293D motor shield. White headlights and red tail lights are mounted at the front and back.',

            features: [
                'Wireless control from a smartphone through the HC-05 module (serial at 9600 baud).',
                '8-direction movement: forward, backward, left, right, and four diagonal turns.',
                'Diagonal turns work by running one side\'s motors at about one-third speed.',
                'Command-based control: F, B, L, R, I, J, K, M, T.',
                'Front (white) and rear (red) LED lights, protected with 180Ω resistors.',
                'Powered by a 2S 18650 Li-ion pack with an on/off switch, built on a transparent acrylic chassis.',
                'Challenge solved: loose motor connections → resoldered the joints and reinforced them with zip ties.',
                'Challenge solved: overheating LEDs → added current-limiting resistors.',
                'Challenge solved: Bluetooth pairing problems → fixed the HC-05 wiring and baud rate.'
            ],

            stack: [
                { cat: 'Microcontroller', tech: 'Arduino UNO' },
                { cat: 'Wireless', tech: 'HC-05 Bluetooth module' },
                { cat: 'Motor driver', tech: 'L293D Motor Shield' },
                { cat: 'Motors', tech: '4× TT Gear Motor (300 RPM)' },
                { cat: 'Power', tech: '18650 Li-ion batteries (2S)' },
                { cat: 'Software', tech: 'C/C++ (Arduino IDE), AFMotor library' }
            ],

            footer: [
                { icon: 'bx-chip', text: 'Arduino · C++ · HC-05' },
                { icon: 'bx-git-branch', text: 'Version-controlled with Git' },
                { icon: 'bx-info-circle', text: 'Circuit diagram: CircuitBest.com' }
            ],
            github: 'https://github.com/Tajuddin20424/arduino-bluetooth-bontrolled-car',
            demo: ''      // hardware project – no live demo
        },

        // Potato Price Prediction (Google Colab notebook)
        potato: {
            label: 'Machine Learning · Linear Regression',
            title: 'Potato Price Prediction – Linear Regression',
            subtitle: 'Predicts the price of potatoes from their weight in kg',

            badges: [
                { text: 'Machine Learning', type: 'green' },
                { text: 'Regression', type: 'blue' },
                { text: 'Learning project', type: 'gray' }
            ],

            // pictures: styles/machine_learning_projects/Potato-Price-Prediction-Images/
            images: [
                'styles/machine_learning_projects/Potato-Price-Prediction-Images/01-Model-Architecture.png',
                'styles/machine_learning_projects/Potato-Price-Prediction-Images/02-Project-Workflow.png',
                'styles/machine_learning_projects/Potato-Price-Prediction-Images/03-Model-Code.png'
            ],

            meta: [
                { icon: 'bx-math', text: 'price = w × kg + b' },
                { icon: 'bx-git-branch', text: '70 / 30 train-test split' },
                { icon: 'bx-code-alt', text: 'Google Colab notebook' }
            ],

            overview: 'A simple machine learning model that predicts the price of potatoes from their weight in kg. It is built with TensorFlow/Keras as a single-neuron network, which works as linear regression and learns the relationship price = w × kg + b.',

            features: [
                'Data: loaded a CSV of quantity (kg) and price values with Pandas.',
                'Split: divided the data 70/30 into train and test sets with train_test_split.',
                'Model: Keras Sequential with one Dense(1) layer and linear activation.',
                'Training: SGD optimizer with Mean Squared Error loss for 500 epochs.',
                'Prediction: predicted prices for the test-set quantities with model.predict.',
                'Key concepts: linear regression, gradient descent (SGD), MSE loss, and how a neural network learns a weight and a bias.'
            ],

            stack: [
                { cat: 'Language', tech: 'Python' },
                { cat: 'Model', tech: 'TensorFlow / Keras' },
                { cat: 'Data split', tech: 'scikit-learn' },
                { cat: 'Data handling', tech: 'Pandas, NumPy' },
                { cat: 'Environment', tech: 'Google Colab' }
            ],

            footer: [
                { icon: 'bx-line-chart', text: 'Regression' },
                { icon: 'bx-brain', text: 'TensorFlow / Keras' }
            ],
            github: 'https://colab.research.google.com/drive/1ZBuY75I9S9uqjcUJIe1iFs-Q7uHpzE84',
            codeLabel: 'Open in Colab',   // button text in the popup (default: View on GitHub)
            codeIcon: 'colab',      // 'colab' = Google Colab logo
            demo: ''
        },

        // Heart Failure Prediction (Google Colab notebook)
        heart: {
            label: 'Machine Learning · Deep Learning (ANN)',
            title: 'Heart Failure Prediction – Artificial Neural Network',
            subtitle: 'Predicts whether a heart-failure patient is at risk of death from 12 clinical features',

            badges: [
                { text: 'Deep Learning', type: 'green' },
                { text: 'ANN · Classification', type: 'blue' },
                { text: 'Healthcare', type: 'gray' }
            ],

            // pictures: styles/machine_learning_projects/Heart-Failure-Prediction-Images/
            images: [
                'styles/machine_learning_projects/Heart-Failure-Prediction-Images/01-Model-Architecture.png',
                'styles/machine_learning_projects/Heart-Failure-Prediction-Images/02-Project-Workflow.png',
                'styles/machine_learning_projects/Heart-Failure-Prediction-Images/03-Input-Features.png',
                'styles/machine_learning_projects/Heart-Failure-Prediction-Images/04-Model-Code.png'
            ],

            meta: [
                { icon: 'bx-data', text: 'UCI Heart Failure dataset (299 patients)' },
                { icon: 'bx-list-ul', text: '12 clinical features' },
                { icon: 'bx-git-branch', text: '75 / 25 train-test split' },
                { icon: 'bx-code-alt', text: 'Google Colab notebook' }
            ],

            overview: 'A deep learning model that predicts whether a heart-failure patient is at risk of death, using 12 clinical features. It is built as a feed-forward Artificial Neural Network in Keras/TensorFlow and trained on the UCI Heart Failure Clinical Records dataset (299 patients).',

            features: [
                'Data exploration: checked the dataset structure and visualized the class balance of DEATH_EVENT.',
                'Preprocessing: scaled the features with StandardScaler, then split the data 75/25 into train and test sets.',
                'Model: 12 inputs → Dense 16 (ReLU) → Dense 8 (ReLU, Dropout 0.25) → Dense 4 (ReLU, Dropout 0.5) → 1 output (Sigmoid).',
                'Training: Adam optimizer with binary cross-entropy loss, up to 500 epochs, a 20% validation split, and EarlyStopping (patience 30) that restores the best weights.',
                'Evaluation: predictions on the test set, scored with a confusion-matrix heatmap.',
                'Features used: age, anaemia, creatinine phosphokinase, diabetes, ejection fraction, high blood pressure, platelets, serum creatinine, serum sodium, sex, smoking, follow-up time.'
                // TODO: Colab-e model.evaluate chalanor por niche ei line-ta jog korun:
                // , 'Result: Test Accuracy: __%'
            ],

            stack: [
                { cat: 'Language', tech: 'Python' },
                { cat: 'Model', tech: 'TensorFlow / Keras' },
                { cat: 'Preprocessing', tech: 'scikit-learn' },
                { cat: 'Data handling', tech: 'Pandas, NumPy' },
                { cat: 'Visualization', tech: 'Matplotlib, Seaborn' },
                { cat: 'Environment', tech: 'Google Colab' }
            ],

            footer: [
                { icon: 'bx-heart', text: 'Healthcare' },
                { icon: 'bx-brain', text: 'ANN · TensorFlow / Keras' }
            ],
            github: 'https://colab.research.google.com/drive/13GOmFzhiQZoXxweDUwpew8zAZYulZRrJ',
            codeLabel: 'Open in Colab',
            codeIcon: 'colab',      // 'colab' = Google Colab logo
            demo: ''
        },

        // Playfair Cipher (Google Colab notebook)
        playfair: {
            label: 'Python · Cryptography',
            title: 'Playfair Cipher – Encryption & Decryption in Python',
            subtitle: 'Encrypts and decrypts text two letters at a time with a 5×5 key grid',

            badges: [
                { text: 'Cryptography', type: 'green' },
                { text: 'Python OOP', type: 'blue' },
                { text: 'Classical cipher', type: 'gray' }
            ],

            // pictures: styles/others_projects/Playfair-Cipher-Images/
            images: [
                'styles/others_projects/Playfair-Cipher-Images/01-Cover.png',
                'styles/others_projects/Playfair-Cipher-Images/02-Encryption-Rules.png',
                'styles/others_projects/Playfair-Cipher-Images/03-Step-by-Step.png',
                'styles/others_projects/Playfair-Cipher-Images/04-Program-Output.png'
            ],

            meta: [
                { icon: 'bx-grid-alt', text: '5×5 key grid (I/J share one cell)' },
                { icon: 'bx-cube', text: 'Reusable PlayfairCipher class' },
                { icon: 'bx-code-alt', text: 'Google Colab notebook' }
            ],

            overview: 'A Python implementation of the Playfair cipher, a classical encryption technique that encrypts letters two at a time using a 5×5 key grid built from a keyword. It is written as a reusable PlayfairCipher class that can generate the grid, encrypt and decrypt.',

            features: [
                'Builds the 5×5 key grid automatically from any keyword: duplicate letters are removed, the rest of the alphabet is filled in, and I/J share one cell.',
                'Text preparation: converts to uppercase, strips non-letters, inserts X between repeated letters and pads an odd-length message with X.',
                'Implements all three Playfair rules: same row (shift right), same column (shift down), rectangle (swap corners).',
                'Decryption reverses each rule (shift left / shift up / swap corners).',
                'Prints the key grid as a formatted table in the console.',
                'Two run modes: interactive (custom keyword and message) or a built-in quick example.',
                'Sample output: keyword KEYWORD, HELLO WORLD → GYIZSCOKCFBU; keyword MONARCHY, INSTRUMENTS → GATLMZCLRQXA (matches the standard textbook example).',
                'Concepts used: cryptography, OOP (class design, private helper methods), 2D arrays, modular arithmetic for wrap-around, string processing.'
            ],

            stack: [
                { cat: 'Language', tech: 'Python' },
                { cat: 'Design', tech: 'Object-oriented (class)' },
                { cat: 'Environment', tech: 'Google Colab' }
            ],

            footer: [
                { icon: 'bx-lock-alt', text: 'Cryptography' },
                { icon: 'bx-code-curly', text: 'Python OOP' }
            ],
            github: 'https://colab.research.google.com/drive/1067t9vohjJk_ALc7ONu9CgKsp1JQX2MX',
            codeLabel: 'Open in Colab',
            codeIcon: 'colab',      // 'colab' = Google Colab logo
            demo: ''
        },

        // DES Encryption & Decryption (Google Colab notebook)
        des: {
            label: 'Python · Cryptography',
            title: 'DES Encryption & Decryption – From Scratch in Python',
            subtitle: 'Data Encryption Standard in pure Python, with no cryptography libraries',

            badges: [
                { text: 'Cryptography', type: 'green' },
                { text: 'Symmetric-key (DES)', type: 'blue' },
                { text: 'From scratch', type: 'gray' }
            ],

            // pictures: styles/others_projects/DES-Encryption-Images/
            images: [
                'styles/others_projects/DES-Encryption-Images/01-Cover.png',
                'styles/others_projects/DES-Encryption-Images/02-DES-Structure.png',
                'styles/others_projects/DES-Encryption-Images/03-Feistel-Function.png',
                'styles/others_projects/DES-Encryption-Images/04-Round-Values.png',
                'styles/others_projects/DES-Encryption-Images/05-Program-Output.png'
            ],

            meta: [
                { icon: 'bx-key', text: '64-bit key · 16 × 48-bit subkeys' },
                { icon: 'bx-git-repo-forked', text: '16-round Feistel network' },
                { icon: 'bx-check-shield', text: 'Matches the official DES test vector' },
                { icon: 'bx-code-alt', text: 'Google Colab notebook' }
            ],

            overview: 'A complete implementation of the Data Encryption Standard (DES) in pure Python, with no cryptography libraries. It encrypts text with an 8-character (64-bit) key into hexadecimal ciphertext and decrypts it back. The output matches the official DES test vector.',

            features: [
                'Full key schedule: PC-1 (64 → 56 bits), round-wise left shifts, and PC-2, which generate 16 × 48-bit subkeys.',
                'Initial and final permutations (IP / IP⁻¹).',
                '16-round Feistel network.',
                'Feistel function: expansion (32 → 48), XOR with the subkey, 8 S-box substitutions (48 → 32) and a P-box permutation.',
                'Decryption runs the same algorithm with the subkeys in reverse order.',
                'Multi-block support: messages longer than 8 characters are padded and processed in 64-bit blocks.',
                'Interactive console program with key validation and a round-trip check.',
                'Sample output: plaintext HELLO, key TAJUDDIN → ciphertext 234E0CBF39DC1A37 → decrypted HELLO ✓',
                'Verified against the standard test vector: key 133457799BBCDFF1, plaintext 0123456789ABCDEF → 85E813540F0AB405 ✓',
                'Concepts used: symmetric-key cryptography, Feistel cipher, bit manipulation, permutation and substitution tables, OOP.'
            ],

            stack: [
                { cat: 'Language', tech: 'Python (no crypto libraries)' },
                { cat: 'Design', tech: 'Object-oriented (class)' },
                { cat: 'Environment', tech: 'Google Colab' }
            ],

            footer: [
                { icon: 'bx-lock-alt', text: 'Cryptography' },
                { icon: 'bx-code-curly', text: 'Python OOP' }
            ],
            github: 'https://colab.research.google.com/drive/1NviUuv1S_UDvq0cdp3DOB03Jb0JOykxM',
            codeLabel: 'Open in Colab',
            codeIcon: 'colab',      // 'colab' = Google Colab logo
            demo: ''
        },

        // Phone Hunter (vanilla JS + REST API, live on GitHub Pages)
        phone: {
            label: 'JavaScript · REST API',
            title: 'Phone Hunter – Smartphone Search App',
            subtitle: 'Browse, search and compare smartphones with live data from a REST API',

            badges: [
                { text: 'Live web app', type: 'green' },
                { text: 'Vanilla JavaScript', type: 'blue' },
                { text: 'Responsive', type: 'gray' }
            ],

            // pictures: styles/javascript_projects/phone-hunter-images/
            images: [
                'styles/javascript_projects/phone-hunter-images/01-Cover.png',
                'styles/javascript_projects/phone-hunter-images/02-Responsive.png',
                'styles/javascript_projects/phone-hunter-images/03-Features.png',
                'styles/javascript_projects/phone-hunter-images/04-How-It-Works.png',
                'styles/javascript_projects/phone-hunter-images/05-Core-Logic.png'
            ],

            meta: [
                { icon: 'bx-mobile-alt', text: 'Apple, Samsung, Oppo, Realme & Vivo' },
                { icon: 'bx-transfer-alt', text: 'DummyJSON REST API (2 endpoints)' },
                { icon: 'bx-code-block', text: 'No framework – vanilla JS + Tailwind CSS' },
                { icon: 'bx-globe', text: 'Hosted on GitHub Pages' }
            ],

            overview: 'Phone Hunter is a responsive web app for browsing and comparing smartphones from Apple, Samsung, Oppo, Realme and Vivo. It loads live product data from the DummyJSON REST API and lets users search, filter by brand, sort, and open a full details view for any phone. It is built with vanilla JavaScript and Tailwind CSS, with no framework.',

            features: [
                'Live search by model or brand, case-insensitive, with instant results.',
                'Brand filter chips generated automatically from the API data.',
                'Sorting by featured, price (low to high, high to low) or top rated.',
                'Product cards with discount badge, star rating, original vs sale price and stock status ("Only 8 left").',
                'Pagination: shows 12 phones first, with a "Show All" button for the rest.',
                'Details modal with an image gallery, a specs grid (warranty, shipping, return policy, availability) and customer reviews, fetched from a second endpoint.',
                'Skeleton loading while data loads, a 10-second request timeout, and an error state with a "Try Again" button.',
                'Fully responsive: 1 → 2 → 3 → 4 column grid from mobile to desktop.',
                'Technical: Fetch API with async/await and AbortController for request timeouts.',
                'Technical: phones are fetched once and cached in a state object, so search, filter and sort run instantly without extra API calls.',
                'Technical: search, brand filter and sort are combined in a single function.',
                'Technical: native &lt;dialog&gt; element for an accessible modal (closes with ESC or a backdrop click).',
                'Technical: two REST endpoints – product list by category, and single product by ID.'
            ],

            stack: [
                { cat: 'Markup', tech: 'HTML5' },
                { cat: 'Logic', tech: 'JavaScript (ES6)' },
                { cat: 'Styling', tech: 'Tailwind CSS v4' },
                { cat: 'Data', tech: 'DummyJSON REST API' },
                { cat: 'Hosting', tech: 'GitHub Pages' }
            ],

            footer: [
                { icon: 'bx-transfer-alt', text: 'REST API' },
                { icon: 'bxl-javascript', text: 'Vanilla JavaScript' }
            ],
            github: 'https://github.com/Tajuddin20424/phone-hunter-api',
            demo: 'https://tajuddin20424.github.io/phone-hunter-api/'
        },

        // PH Tube (vanilla JS + REST API, live on GitHub Pages)
        phtube: {
            label: 'JavaScript · REST API',
            title: 'PH Tube – Video Browsing App',
            subtitle: 'YouTube-style video browsing with categories, search, sorting and an in-page player',

            badges: [
                { text: 'Live web app', type: 'green' },
                { text: 'Vanilla JavaScript', type: 'blue' },
                { text: 'Responsive', type: 'gray' }
            ],

            // pictures: styles/javascript_projects/PH-Tube-Portfolio-Images/
            images: [
                'styles/javascript_projects/PH-Tube-Portfolio-Images/01-Cover.png',
                'styles/javascript_projects/PH-Tube-Portfolio-Images/02-Video-Player.png',
                'styles/javascript_projects/PH-Tube-Portfolio-Images/03-Categories-and-Sort.png',
                'styles/javascript_projects/PH-Tube-Portfolio-Images/04-Features.png',
                'styles/javascript_projects/PH-Tube-Portfolio-Images/05-How-It-Works.png'
            ],

            meta: [
                { icon: 'bx-transfer-alt', text: 'Programming Hero PH Tube REST API (5 endpoints)' },
                { icon: 'bx-play-circle', text: 'In-page video player modal' },
                { icon: 'bx-code-block', text: 'No framework – vanilla JS + Tailwind CSS' },
                { icon: 'bx-globe', text: 'Hosted on GitHub Pages' }
            ],

            overview: 'PH Tube is a responsive video browsing web app in the style of YouTube. Users can explore videos by category, search by title, sort by views and open a video in a player modal with creator details. Data comes from the Programming Hero PH Tube REST API, and the app is built with vanilla JavaScript and Tailwind CSS, with no framework.',

            features: [
                'Dynamic categories loaded from the API, with an "All" button and an active state.',
                'Live search by title while typing (debounced); searching clears the selected category.',
                'Sort by views: a one-click toggle that orders any loaded list from most to least viewed.',
                'Video cards with thumbnail, readable time badge ("4h 31m ago"), creator avatar, verified badge and view count.',
                'Video player modal built on the native &lt;dialog&gt; and &lt;video&gt; elements, with creator info, views and description; the video stops when the modal closes.',
                'Empty state for categories that have no videos.',
                'Reliable loading: skeleton loaders, an 8-second request timeout, an error state with "Try Again", and a demo mode that shows sample data with a clear notice when the API is down.',
                'Fully responsive: 1 → 2 → 3 → 4 column grid, with the search bar moving to its own row on mobile.',
                'Technical: uses 5 REST endpoints – categories, all videos, videos by category, search by title, and video details.',
                'Technical: fetch with async/await and AbortController for timeouts.',
                'Technical: a single state object controls the active category, the loaded videos and the sort order.',
                'Technical: converts view strings like "5.4K" and "2.6M" to numbers for accurate sorting.',
                'Technical: escapes HTML from API data before rendering, to prevent injection.'
            ],

            stack: [
                { cat: 'Markup', tech: 'HTML5' },
                { cat: 'Logic', tech: 'JavaScript (ES6)' },
                { cat: 'Styling', tech: 'Tailwind CSS v4' },
                { cat: 'Data', tech: 'Programming Hero REST API' },
                { cat: 'Hosting', tech: 'GitHub Pages' }
            ],

            footer: [
                { icon: 'bx-transfer-alt', text: 'REST API' },
                { icon: 'bxl-javascript', text: 'Vanilla JavaScript' }
            ],
            github: 'https://github.com/Tajuddin20424/ph-tube-resources',
            demo: 'https://tajuddin20424.github.io/ph-tube-resources/'
        },

        // Book Shop Management (React SPA, live on GitHub Pages)
        bookshop: {
            label: 'JavaScript · React',
            title: 'Book Shop Management System',
            subtitle: 'Online book store with customer and admin roles – runs fully in the browser',

            badges: [
                { text: 'React 18', type: 'green' },
                { text: 'Customer + Admin roles', type: 'blue' },
                { text: 'No backend', type: 'gray' }
            ],

            // pictures: styles/javascript_projects/Book-Shop-Portfolio-Images/
            images: [
                'styles/javascript_projects/Book-Shop-Portfolio-Images/01-Cover.png',
                'styles/javascript_projects/Book-Shop-Portfolio-Images/02-Admin-Dashboard.png',
                'styles/javascript_projects/Book-Shop-Portfolio-Images/03-Checkout-Flow.png',
                'styles/javascript_projects/Book-Shop-Portfolio-Images/04-Customer-Profile.png',
                'styles/javascript_projects/Book-Shop-Portfolio-Images/05-Features.png',
                'styles/javascript_projects/Book-Shop-Portfolio-Images/06-How-It-Works.png'
            ],

            meta: [
                { icon: 'bx-user', text: 'Separate customer and admin experiences' },
                { icon: 'bx-book-reader', text: 'In-app PDF reader with saved progress' },
                { icon: 'bx-data', text: 'IndexedDB (PDFs) + localStorage (data)' },
                { icon: 'bx-globe', text: 'Hosted on GitHub Pages' }
            ],

            overview: 'A complete book store management system built as a single-page React application, with separate customer and admin experiences. Customers can browse books, buy them through a demo checkout, and read the purchased PDFs inside the app with saved reading progress. Admins manage the catalogue, upload PDFs, track orders and see sales analytics. Everything runs in the browser with no backend: small data lives in localStorage, and PDF files are stored in IndexedDB.',

            features: [
                'Customer: register and log in with email.',
                'Customer: browse books by category (Legendary, Story, Famous Writers).',
                'Customer: wishlist, 5-star ratings and written reviews.',
                'Customer: cart with quantity controls.',
                'Customer: checkout with confirmation, demo card payment and a printable invoice.',
                'Customer: read purchased books as PDFs inside the app and save the current page.',
                'Customer: profile with purchase history, personal library and password update.',
                'Admin: separate admin login and dashboard.',
                'Admin: sales analytics – total sales, most-sold book and top customer.',
                'Admin: add, edit and delete books, with PDF upload or replacement.',
                'Admin: full order list showing who bought which book.',
                'Admin: review moderation.',
                'Technical: React 18 hooks – useState, useMemo for derived data (cart total, analytics), useEffect for auto-saving and useRef for toast timers.',
                'Technical: IndexedDB stores PDF files as Blobs, which avoids the roughly 5 MB localStorage limit; they are opened with Blob URLs.',
                'Technical: role-based rendering – login, customer and admin views live in one component tree.',
                'Technical: reusable components – Modal, Toast, Stars and Badge.'
            ],

            stack: [
                { cat: 'UI library', tech: 'React 18' },
                { cat: 'Logic', tech: 'JavaScript (ES6)' },
                { cat: 'Styling', tech: 'Tailwind CSS' },
                { cat: 'File storage', tech: 'IndexedDB (PDF Blobs)' },
                { cat: 'Data storage', tech: 'localStorage' },
                { cat: 'Hosting', tech: 'GitHub Pages' }
            ],

            footer: [
                { icon: 'bxl-react', text: 'React SPA' },
                { icon: 'bx-data', text: 'IndexedDB' }
            ],
            github: 'https://github.com/Tajuddin20424/book_shop_Projects',
            demo: 'https://tajuddin20424.github.io/book_shop_Projects/'
        },

        // Geometry Genius – Area Calculator (vanilla JS, live on GitHub Pages)
        geometry: {
            label: 'JavaScript · Tailwind CSS',
            title: 'Geometry Genius – Area Calculator',
            subtitle: 'Area calculator for six shapes with diagrams, step-by-step working and saved history',

            badges: [
                { text: 'Live web app', type: 'green' },
                { text: 'Vanilla JavaScript', type: 'blue' },
                { text: 'Responsive', type: 'gray' }
            ],

            // pictures: styles/javascript_projects/Geometry-Genius-Portfolio-Images/
            images: [
                'styles/javascript_projects/Geometry-Genius-Portfolio-Images/01-Cover.png',
                'styles/javascript_projects/Geometry-Genius-Portfolio-Images/02-Shape-Cards.png',
                'styles/javascript_projects/Geometry-Genius-Portfolio-Images/03-Results-and-Validation.png',
                'styles/javascript_projects/Geometry-Genius-Portfolio-Images/04-Features.png',
                'styles/javascript_projects/Geometry-Genius-Portfolio-Images/05-How-It-Works.png'
            ],

            meta: [
                { icon: 'bx-shape-triangle', text: '6 shapes with labelled SVG diagrams' },
                { icon: 'bx-list-ol', text: 'Step-by-step working for every answer' },
                { icon: 'bx-history', text: 'Saved history (localStorage), cm² ⇄ m²' },
                { icon: 'bx-globe', text: 'Hosted on GitHub Pages' }
            ],

            overview: 'Geometry Genius is a responsive web app that calculates the area of six geometric shapes. Each shape card shows a labelled diagram, the formula and the full working for every answer. Results are collected in a calculation history panel, where they can be converted from cm² to m² and are saved across page refreshes. It is built with vanilla JavaScript and Tailwind CSS, with no framework.',

            features: [
                'Six shapes: triangle, rectangle, parallelogram, rhombus, pentagon and ellipse.',
                'Labelled SVG diagrams that show exactly which measurement to enter (b, h, d₁, d₂, a).',
                'Step-by-step working for every answer, for example ½ × 10 × 5 = 25 cm².',
                'Input validation: empty, non-numeric and negative values show a clear message and a red field.',
                'Calculation history with numbered results, delete and clear, in a sticky side panel.',
                'Unit conversion: switch any saved result between cm² and m² with one click.',
                'Persistent history stored in localStorage.',
                'Press Enter to calculate; fully responsive from mobile to desktop.',
                'Technical: config-driven design – every shape is one object in a SHAPES array (inputs, formula, area() function, SVG diagram), so adding a new shape needs no new HTML or functions.',
                'Technical: the shape cards are rendered from the config with template literals.',
                'Technical: event delegation – one submit listener handles all six forms, and one click listener handles the whole history list.',
                'Technical: refactored 6 duplicated, broken script files into a single clean module and fixed the rhombus formula (½ × d₁ × d₂).'
            ],

            stack: [
                { cat: 'Markup', tech: 'HTML5' },
                { cat: 'Logic', tech: 'JavaScript (ES6)' },
                { cat: 'Styling', tech: 'Tailwind CSS v4' },
                { cat: 'Diagrams', tech: 'SVG' },
                { cat: 'Storage', tech: 'localStorage' },
                { cat: 'Hosting', tech: 'GitHub Pages' }
            ],

            footer: [
                { icon: 'bx-calculator', text: 'Area Calculator' },
                { icon: 'bxl-javascript', text: 'Vanilla JavaScript' }
            ],
            github: 'https://github.com/Tajuddin20424/geometry-genius-resources',
            demo: 'https://tajuddin20424.github.io/geometry-genius-resources/'
        },

        // FlowerShop – Online Flower Store (HTML, CSS, vanilla JS, live on GitHub Pages)
        flower: {
            label: 'Frontend · JavaScript',
            title: 'FlowerShop – Online Flower Store',
            subtitle: 'Responsive flower store with a working cart, wishlist and category filter',

            badges: [
                { text: 'Live website', type: 'green' },
                { text: 'Vanilla JavaScript', type: 'blue' },
                { text: 'Responsive', type: 'gray' }
            ],

            // pictures: styles/frontend_projects_img/FlowerShop-Portfolio-Images/
            images: [
                'styles/frontend_projects_img/FlowerShop-Portfolio-Images/01-Cover.png',
                'styles/frontend_projects_img/FlowerShop-Portfolio-Images/02-Collection-and-Filter.png',
                'styles/frontend_projects_img/FlowerShop-Portfolio-Images/03-Shopping-Cart.png',
                'styles/frontend_projects_img/FlowerShop-Portfolio-Images/04-Deal-and-Newsletter.png',
                'styles/frontend_projects_img/FlowerShop-Portfolio-Images/05-Features.png',
                'styles/frontend_projects_img/FlowerShop-Portfolio-Images/06-Responsive.png'
            ],

            meta: [
                { icon: 'bx-cart', text: 'Slide-in cart with subtotal & delivery fee' },
                { icon: 'bx-heart', text: 'Wishlist with toast notifications' },
                { icon: 'bx-save', text: 'Cart & wishlist saved in localStorage' },
                { icon: 'bx-globe', text: 'Hosted on GitHub Pages' }
            ],

            overview: 'FlowerShop is a responsive online flower store built with HTML, CSS and vanilla JavaScript, with no framework and no build step. Visitors can browse flowers by category, save favourites to a wishlist and manage their order in a slide-in shopping cart. The cart calculates the subtotal and delivery fee automatically. The cart and wishlist are saved in localStorage, so nothing is lost on page refresh.',

            features: [
                'Product catalogue rendered from a JavaScript data array, with a category filter (Tulips, Roses, Bouquets).',
                'Shopping cart drawer: add, change quantity and remove items, with subtotal, total and free delivery over $50.',
                'Wishlist with a heart toggle and toast notifications.',
                'Persistent cart and wishlist using localStorage.',
                'Live deal countdown (days, hours, minutes, seconds).',
                'Newsletter form with email validation, an error animation and a coupon code on success.',
                'Sticky navbar with active-section highlight and a mobile hamburger menu.',
                'Scroll reveal animations and hover effects; fully responsive from mobile to desktop.',
                'Technical: data-driven UI – product cards and filter buttons are generated from one PRODUCTS array, so adding a flower means adding one object.',
                'Technical: event delegation – a single click listener handles filter, add to cart, wishlist, quantity and remove actions.',
                'Technical: layout built with CSS Grid, Flexbox and CSS custom properties (one place to change the colour theme).',
                'Technical: rebuilt from a static assignment – fixed broken image paths and replaced fixed pixel widths with a responsive layout.'
            ],

            stack: [
                { cat: 'Markup', tech: 'HTML5' },
                { cat: 'Styling', tech: 'CSS3 (Grid, Flexbox, custom properties)' },
                { cat: 'Logic', tech: 'JavaScript (ES6)' },
                { cat: 'Storage', tech: 'localStorage' },
                { cat: 'Hosting', tech: 'GitHub Pages' }
            ],

            footer: [
                { icon: 'bx-store', text: 'Online Store' },
                { icon: 'bxl-javascript', text: 'Vanilla JavaScript' }
            ],
            github: 'https://github.com/Tajuddin20424/flower-shop-assignment',
            demo: 'https://tajuddin20424.github.io/flower-shop-assignment/'
        },

        // Penguin Fashion – Winter Jacket Store (Tailwind CSS v4 + vanilla JS, live on GitHub Pages)
        penguin: {
            label: 'Frontend · Tailwind CSS',
            title: 'Penguin Fashion – Winter Jacket Store',
            subtitle: 'Responsive winter fashion store with collections, quick view and a free-shipping cart',

            badges: [
                { text: 'Live website', type: 'green' },
                { text: 'Tailwind CSS v4', type: 'blue' },
                { text: 'Responsive', type: 'gray' }
            ],

            // pictures: styles/frontend_projects_img/Penguin-Fashion-Portfolio-Images/
            images: [
                'styles/frontend_projects_img/Penguin-Fashion-Portfolio-Images/01-Cover.png',
                'styles/frontend_projects_img/Penguin-Fashion-Portfolio-Images/02-Products-and-Filters.png',
                'styles/frontend_projects_img/Penguin-Fashion-Portfolio-Images/03-Quick-View.png',
                'styles/frontend_projects_img/Penguin-Fashion-Portfolio-Images/04-Shopping-Cart.png',
                'styles/frontend_projects_img/Penguin-Fashion-Portfolio-Images/05-Features.png',
                'styles/frontend_projects_img/Penguin-Fashion-Portfolio-Images/06-Responsive.png'
            ],

            meta: [
                { icon: 'bx-closet', text: 'Women, Men & On Sale collections' },
                { icon: 'bx-cart', text: 'Cart with free-shipping progress bar' },
                { icon: 'bx-save', text: 'Cart & wishlist saved in localStorage' },
                { icon: 'bx-globe', text: 'Hosted on GitHub Pages' }
            ],

            overview: 'Penguin Fashion is a responsive e-commerce landing page for winter jackets, built with Tailwind CSS v4 and vanilla JavaScript. Shoppers can browse by collection, filter and sort jackets, choose a size and preview details in a quick view modal. The cart shows a live progress bar towards free shipping. The cart and wishlist are saved in localStorage, so they stay after a page refresh.',

            features: [
                'Shop by collection (Women, Men, On Sale), linked to filtered products.',
                'Category tabs and sorting by price (low/high) and top rating.',
                'Size selection (S–XL); each size is stored as a separate cart line.',
                'Quick view modal with description, rating, colour and size.',
                'Cart drawer with quantity controls, subtotal, $10 shipping and a free-shipping progress bar over $150.',
                'Wishlist with a live counter, and a newsletter with email validation and a coupon code.',
                'Sticky navbar with active-section highlight, mobile menu, dismissible sale bar, scroll animations and toasts.',
                'Fully responsive from mobile to desktop.',
                'Technical: data-driven UI – product cards, tabs and sort results are generated from one PRODUCTS array.',
                'Technical: event delegation – one click listener handles tabs, sizes, cart, wishlist, quick view and the mobile menu.',
                'Technical: Tailwind CSS v4 custom theme (@theme brand colours and fonts) with reusable component classes (btn-primary, size-chip, tab).',
                'Technical: rebuilt from a static Tailwind assignment – fixed an invalid Tailwind class, empty links and placeholder content.'
            ],

            stack: [
                { cat: 'Markup', tech: 'HTML5' },
                { cat: 'Styling', tech: 'Tailwind CSS v4 (custom @theme)' },
                { cat: 'Logic', tech: 'JavaScript (ES6)' },
                { cat: 'Storage', tech: 'localStorage' },
                { cat: 'Hosting', tech: 'GitHub Pages' }
            ],

            footer: [
                { icon: 'bx-shopping-bag', text: 'E-commerce UI' },
                { icon: 'bxl-tailwind-css', text: 'Tailwind CSS v4' }
            ],
            github: 'https://github.com/Tajuddin20424/penguin-fashion-using-tailwind',
            demo: 'https://tajuddin20424.github.io/penguin-fashion-using-tailwind/'
        },

        // Abacus Convention Center – Event Venue Website (Bootstrap 5 + vanilla JS, live on GitHub Pages)
        convention: {
            label: 'Frontend · Bootstrap 5',
            title: 'Abacus Convention Center – Event Venue Website',
            subtitle: 'Event venue website with pricing packages and online booking with a live cost estimate',

            badges: [
                { text: 'Live website', type: 'green' },
                { text: 'Bootstrap 5', type: 'blue' },
                { text: 'Responsive', type: 'gray' }
            ],

            // pictures: styles/frontend_projects_img/Convention-Center-Portfolio-Images/
            images: [
                'styles/frontend_projects_img/Convention-Center-Portfolio-Images/01-Cover.png',
                'styles/frontend_projects_img/Convention-Center-Portfolio-Images/02-Packages.png',
                'styles/frontend_projects_img/Convention-Center-Portfolio-Images/03-Booking-and-Estimate.png',
                'styles/frontend_projects_img/Convention-Center-Portfolio-Images/04-Validation-and-Confirmation.png',
                'styles/frontend_projects_img/Convention-Center-Portfolio-Images/05-About-Reviews-FAQ.png',
                'styles/frontend_projects_img/Convention-Center-Portfolio-Images/06-Features.png',
                'styles/frontend_projects_img/Convention-Center-Portfolio-Images/07-Responsive.png'
            ],

            meta: [
                { icon: 'bx-package', text: '4 pricing packages from one data array' },
                { icon: 'bx-calculator', text: 'Live booking cost estimate' },
                { icon: 'bx-check-shield', text: 'Validated booking form + reference number' },
                { icon: 'bx-globe', text: 'Hosted on GitHub Pages' }
            ],

            overview: 'Abacus Convention Center is a responsive website for an event venue, built with Bootstrap 5 and vanilla JavaScript. Visitors can explore the venue, compare four pricing packages and request a booking online. The booking form shows a live cost estimate based on the package, number of days, guests and catering. It validates every field before confirming the request with a booking reference.',

            features: [
                'Hero carousel with three auto-playing slides, fade transition and animated captions.',
                'Pricing packages generated from a JavaScript array, with a "Most Popular" highlight.',
                'Choose Plan pre-fills the booking form and scrolls to it.',
                'Live cost estimate: package × days + optional catering per guest, updated instantly.',
                'Form validation: required fields, Bangladeshi mobile number pattern, email format and no past dates.',
                'Confirmation modal with a booking reference and summary; bookings saved in localStorage.',
                'Count-up stats, client testimonials, FAQ accordion and a newsletter with email validation.',
                'Sticky navbar, scroll reveal and back-to-top button; fully responsive.',
                'Technical: data-driven packages – the pricing cards and the booking dropdown are built from the same PACKAGES array.',
                'Technical: Bootstrap components (carousel, accordion, modal, collapse) controlled with the Bootstrap JavaScript API.',
                'Technical: HTML5 constraint validation with a regex phone pattern and a dynamic minimum date.',
                'Technical: rebuilt from a static assignment – fixed a broken carousel, a non-working FAQ and placeholder content.'
            ],

            stack: [
                { cat: 'Markup', tech: 'HTML5' },
                { cat: 'Styling', tech: 'CSS3, Bootstrap 5' },
                { cat: 'Logic', tech: 'JavaScript (ES6)' },
                { cat: 'Icons', tech: 'Font Awesome' },
                { cat: 'Storage', tech: 'localStorage' },
                { cat: 'Hosting', tech: 'GitHub Pages' }
            ],

            footer: [
                { icon: 'bx-calendar-event', text: 'Event Booking' },
                { icon: 'bxl-bootstrap', text: 'Bootstrap 5' }
            ],
            github: 'https://github.com/Tajuddin20424/convention-center',
            demo: 'https://tajuddin20424.github.io/convention-center/'
        },

        // The Tea House – Tea Shop & Online Ordering (Tailwind CSS v4 + vanilla JS, live on GitHub Pages)
        teahouse: {
            label: 'Frontend · Tailwind CSS',
            title: 'The Tea House – Tea Shop & Online Ordering',
            subtitle: 'Tea shop website with a drink customiser and pickup or delivery ordering',

            badges: [
                { text: 'Live website', type: 'green' },
                { text: 'Tailwind CSS v4', type: 'blue' },
                { text: 'Responsive', type: 'gray' }
            ],

            // pictures: styles/frontend_projects_img/Tea-House-Portfolio-Images/
            images: [
                'styles/frontend_projects_img/Tea-House-Portfolio-Images/01-Cover.png',
                'styles/frontend_projects_img/Tea-House-Portfolio-Images/02-Menu-and-Filter.png',
                'styles/frontend_projects_img/Tea-House-Portfolio-Images/03-Build-Your-Drink.png',
                'styles/frontend_projects_img/Tea-House-Portfolio-Images/04-Order-Drawer.png',
                'styles/frontend_projects_img/Tea-House-Portfolio-Images/05-Story-Reviews-News.png',
                'styles/frontend_projects_img/Tea-House-Portfolio-Images/06-Features.png',
                'styles/frontend_projects_img/Tea-House-Portfolio-Images/07-Responsive.png'
            ],

            meta: [
                { icon: 'bx-coffee-togo', text: 'Drink customiser with live price' },
                { icon: 'bx-cart', text: 'Order drawer: pickup or delivery' },
                { icon: 'bx-save', text: 'Order saved in localStorage' },
                { icon: 'bx-globe', text: 'Hosted on GitHub Pages' }
            ],

            overview: 'The Tea House is a responsive tea shop website built with Tailwind CSS v4 and vanilla JavaScript. Customers can filter the menu by category and customise each drink\'s size, sugar level, ice and toppings. The price updates live as they choose. Orders are collected in a slide-in drawer with pickup or delivery options and saved in localStorage.',

            features: [
                'Menu with category filter (Milk Tea, Fruit Tea, Classic) and live item counts.',
                'Drink customiser: size, sugar level, ice, toppings and quantity, with a live price.',
                'Smart order drawer: options shown per line, identical drinks merge into one line.',
                'Pickup or delivery: $2 delivery fee, free over $20.',
                'Persistent order using localStorage, with an order number on checkout.',
                'Testimonial slider with auto-play, arrows and dots.',
                'News & events cards and a newsletter with email validation.',
                'Mobile menu, bottom-sheet modal on phones, scroll animations; fully responsive.',
                'Technical: data-driven UI – menu, filters and the customiser are generated from DRINKS and TOPPINGS arrays.',
                'Technical: line merging – each cart line has a key built from the drink and its options, so identical drinks merge automatically.',
                'Technical: event delegation – one click listener handles filters, options, toppings, cart, delivery mode and the slider.',
                'Technical: Tailwind CSS v4 custom theme (@theme colours and fonts) with reusable component classes.',
                'Technical: rebuilt from a static assignment – fixed mismatched product names, a broken testimonial section and a non-responsive news layout.'
            ],

            stack: [
                { cat: 'Markup', tech: 'HTML5' },
                { cat: 'Styling', tech: 'Tailwind CSS v4 (custom @theme)' },
                { cat: 'Logic', tech: 'JavaScript (ES6)' },
                { cat: 'Icons', tech: 'Font Awesome' },
                { cat: 'Storage', tech: 'localStorage' },
                { cat: 'Hosting', tech: 'GitHub Pages' }
            ],

            footer: [
                { icon: 'bx-coffee-togo', text: 'Online Ordering' },
                { icon: 'bxl-tailwind-css', text: 'Tailwind CSS v4' }
            ],
            github: 'https://github.com/Tajuddin20424/tea-house-with-daisyui',
            demo: 'https://tajuddin20424.github.io/tea-house-with-daisyui/'
        },
        // Gamer – Online Games Platform (HTML, CSS + vanilla JS, live on GitHub Pages)
        gamer: {
            label: 'Frontend · JavaScript',
            title: 'Gamer – Online Games Platform',
            subtitle: 'Browser-gaming platform with a searchable game library, favourites and a game loader',

            badges: [
                { text: 'Live website', type: 'green' },
                { text: 'Vanilla JavaScript', type: 'blue' },
                { text: 'Responsive', type: 'gray' }
            ],

            // pictures: styles/frontend_projects_img/Gamer-Zone-Portfolio-Images/
            images: [
                'styles/frontend_projects_img/Gamer-Zone-Portfolio-Images/01-Cover.png',
                'styles/frontend_projects_img/Gamer-Zone-Portfolio-Images/02-Game-Library.png',
                'styles/frontend_projects_img/Gamer-Zone-Portfolio-Images/03-Game-Loader.png',
                'styles/frontend_projects_img/Gamer-Zone-Portfolio-Images/04-Categories-About-Careers.png',
                'styles/frontend_projects_img/Gamer-Zone-Portfolio-Images/05-Features.png',
                'styles/frontend_projects_img/Gamer-Zone-Portfolio-Images/06-Responsive.png'
            ],

            meta: [
                { icon: 'bx-search', text: 'Live search, filters and sorting' },
                { icon: 'bx-heart', text: 'Favourites saved in localStorage' },
                { icon: 'bx-joystick', text: 'Simulated game loader' },
                { icon: 'bx-globe', text: 'Hosted on GitHub Pages' }
            ],

            overview: 'Gamer is a responsive website for a browser-gaming platform, built with HTML, CSS and vanilla JavaScript. Players can search the game library, filter by category, sort by popularity or rating, and save favourites. Clicking Play opens a modal that simulates loading the game with a progress bar. The site also includes genre categories and a careers board filtered by country.',

            features: [
                'Game library rendered from a JavaScript array, with badges, ratings and play counts.',
                'Live search, category chips and sorting (most played, top rated, A–Z).',
                'Favourites with their own filter and a navbar counter, saved in localStorage.',
                'Game loader modal with an animated progress bar, random tips and a ready screen.',
                'Category cards that jump to filtered games, and a careers board filtered by country.',
                'Animated gradient hero title, floating game cards and count-up stats.',
                'Newsletter with email validation, sticky navbar with active link, mobile menu; fully responsive.',
                'Technical: single state object (category, query, sort) – one function filters and sorts the list on every change.',
                'Technical: data-driven UI – games, categories and jobs are generated from three arrays.',
                'Technical: event delegation – one click listener handles chips, favourites, play, categories and job filters.',
                'Technical: built with CSS custom properties, Grid and keyframe animations, with no CSS framework.',
                'Technical: rebuilt from a static assignment – fixed invalid HTML, typos and broken links, and added all interactivity.'
            ],

            stack: [
                { cat: 'Markup', tech: 'HTML5' },
                { cat: 'Styling', tech: 'CSS3 (custom properties, Grid, animations)' },
                { cat: 'Logic', tech: 'JavaScript (ES6)' },
                { cat: 'Icons', tech: 'Font Awesome' },
                { cat: 'Storage', tech: 'localStorage' },
                { cat: 'Hosting', tech: 'GitHub Pages' }
            ],

            footer: [
                { icon: 'bx-joystick', text: 'Online Games' },
                { icon: 'bxl-javascript', text: 'Vanilla JavaScript' }
            ],
            github: 'https://github.com/Tajuddin20424/B8A2-Gamer-Zone',
            demo: 'https://tajuddin20424.github.io/B8A2-Gamer-Zone/'
        },
        // P-Ticket – Smart Bus Ticketing (Tailwind CSS v4 + vanilla JS, live on GitHub Pages)
        pticket: {
            label: 'Frontend · JavaScript',
            title: 'P-Ticket – Smart Bus Ticketing',
            subtitle: 'Bus ticket booking app with a live seat map, coupons and an instant e-ticket',

            badges: [
                { text: 'Live website', type: 'green' },
                { text: 'Tailwind CSS v4', type: 'blue' },
                { text: 'Responsive', type: 'gray' }
            ],

            // pictures: styles/frontend_projects_img/B9A5-P-Ticket-Portfolio-Images/
            images: [
                'styles/frontend_projects_img/B9A5-P-Ticket-Portfolio-Images/01-Cover.png',
                'styles/frontend_projects_img/B9A5-P-Ticket-Portfolio-Images/02-Seat-Map-and-Coupons.png',
                'styles/frontend_projects_img/B9A5-P-Ticket-Portfolio-Images/03-Validation-and-E-Ticket.png',
                'styles/frontend_projects_img/B9A5-P-Ticket-Portfolio-Images/04-Search-Offers-Steps.png',
                'styles/frontend_projects_img/B9A5-P-Ticket-Portfolio-Images/05-Features.png',
                'styles/frontend_projects_img/B9A5-P-Ticket-Portfolio-Images/06-Responsive.png'
            ],

            meta: [
                { icon: 'bx-bus', text: '5 routes · 40-seat live seat map' },
                { icon: 'bx-purchase-tag-alt', text: 'Coupons unlock at 4 seats' },
                { icon: 'bx-receipt', text: 'E-ticket with PNR number' },
                { icon: 'bx-globe', text: 'Hosted on GitHub Pages' }
            ],

            overview: 'P-Ticket is a responsive bus ticket booking app built with Tailwind CSS v4 and vanilla JavaScript. Travellers choose a route and date, then select up to four seats on a live seat map where booked seats are locked. With four seats selected, they can apply a discount coupon. After passing form validation, they confirm the booking and receive an e-ticket with a PNR number. Booked seats are saved in localStorage for that route and date.',

            features: [
                'Route search with 5 routes, each with its own bus, fare, timing and stops.',
                'Live seat map (40 seats) with booked, available and selected states and a seats-left counter.',
                '4-seat limit per ticket, with a warning on the fifth seat.',
                'Coupon logic: NEW15 (15%) and Couple 20 (20%) unlock only at 4 seats and are removed if seats drop below 4.',
                'Form validation: name, Bangladeshi mobile number pattern and optional email.',
                'E-ticket modal with PNR, seats, route, date and amount paid.',
                'Persistent bookings per route and date using localStorage.',
                'Copy-to-clipboard coupons, count-up stats, mobile menu; fully responsive.',
                'Technical: seeded random booked seats – the same route and date always show the same booked seats, so the demo stays consistent.',
                'Technical: single state – one selected-seats array and discount value drive the seat map, the price summary and the button states.',
                'Technical: event delegation – one click listener handles every seat, coupon copy and modal action.',
                'Technical: rebuilt from an unfinished assignment – fixed a script error on load, broken HTML and wrong route data, and built all booking features.'
            ],

            stack: [
                { cat: 'Markup', tech: 'HTML5' },
                { cat: 'Styling', tech: 'Tailwind CSS v4' },
                { cat: 'Logic', tech: 'JavaScript (ES6)' },
                { cat: 'Storage', tech: 'localStorage' },
                { cat: 'Hosting', tech: 'GitHub Pages' }
            ],

            footer: [
                { icon: 'bx-bus', text: 'Ticket Booking' },
                { icon: 'bxl-javascript', text: 'Vanilla JavaScript' }
            ],
            github: 'https://github.com/Tajuddin20424/B9A5-smart-ticketing',
            demo: 'https://tajuddin20424.github.io/B9A5-smart-ticketing/'
        },
        // TSBD Corporate Website & CMS – Team Solutions Bangladesh (Django + MySQL, live)
        cms: {
            label: 'Python / Django · Live Company Website',
            title: 'TSBD Corporate Website & CMS – Team Solutions Bangladesh',
            subtitle: 'Official company website with a custom Django CMS dashboard',

            badges: [
                { text: 'Live in production', type: 'green' },
                { text: 'Custom CMS', type: 'blue' },
                { text: 'Django 4.2', type: 'gray' }
            ],

            // pictures: styles/python_django_projects/TSBD-CMS-Portfolio-Images/
            images: [
                'styles/python_django_projects/TSBD-CMS-Portfolio-Images/01-Cover.png',
                'styles/python_django_projects/TSBD-CMS-Portfolio-Images/02-Public-Website.png',
                'styles/python_django_projects/TSBD-CMS-Portfolio-Images/03-Projects-and-Team.png',
                'styles/python_django_projects/TSBD-CMS-Portfolio-Images/04-CMS-Dashboard.png',
                'styles/python_django_projects/TSBD-CMS-Portfolio-Images/05-Content-Management.png',
                'styles/python_django_projects/TSBD-CMS-Portfolio-Images/06-Architecture.png',
                'styles/python_django_projects/TSBD-CMS-Portfolio-Images/07-Features.png',
                'styles/python_django_projects/TSBD-CMS-Portfolio-Images/08-Responsive.png'
            ],

            meta: [
                { icon: 'bx-buildings', text: 'Team Solutions Bangladesh · Dhaka' },
                { icon: 'bx-globe', text: 'Live: <a href="https://teamsolutionsbangladesh.com/" target="_blank" rel="noopener">teamsolutionsbangladesh.com</a>' },
                { icon: 'bx-grid-alt', text: 'CMS: <a href="https://teamsolutionsbangladesh.com/dashboard/" target="_blank" rel="noopener">/dashboard/</a> (staff login)' },
                { icon: 'bx-data', text: 'Django 4.2 + MySQL' }
            ],

            overview: 'The official website of Team Solutions Bangladesh, a software company in Dhaka, built with Django and MySQL. The public site presents the company\'s services, client projects, software products, blog, team and a contact form. A custom dashboard lets the team update all of this content without touching code. Visitors\' contact messages are stored in the database and shown in the dashboard inbox.',

            features: [
                'Public website: home, about, services, projects, products, blog, team and contact pages.',
                'Service and product detail pages with numbered feature modules, managed from the dashboard.',
                'Project showcase linked to services, with live demo links.',
                'Team profiles with readable URLs (for example /team/4/MdTajuddin/) and a JSON API for member details.',
                'Contact form with server-side validation; messages are saved to MySQL and listed in the dashboard.',
                'CMS dashboard: overview counts, plus add, edit and delete for services, projects, products, blog posts and team members.',
                'Image uploads for products, projects and team; old images are deleted when replaced or removed.',
                'AJAX team management using the Fetch API with CSRF-protected requests and no page reload.',
                'Technical: multi-app Django architecture – website, dashboard, services, projects, products, blog, team and accounts.',
                'Technical: raw SQL with parameterised queries (connection.cursor) on a MySQL schema, with transaction.atomic so a product and its modules are saved or deleted together.',
                'Technical: schema-tolerant code – checks the table columns at runtime, so older database dumps still work.',
                'Technical: environment-based settings with python-dotenv, static and media file handling, deployed to production.'
            ],

            stack: [
                { cat: 'Backend', tech: 'Python, Django 4.2' },
                { cat: 'Database', tech: 'MySQL (raw SQL, parameterised queries)' },
                { cat: 'Frontend', tech: 'HTML5, CSS3, Bootstrap 5' },
                { cat: 'Interaction', tech: 'JavaScript (Fetch API), AJAX' },
                { cat: 'Images', tech: 'Pillow' },
                { cat: 'Config / Deploy', tech: 'python-dotenv, production server' }
            ],

            footer: [
                { icon: 'bx-buildings', text: 'Company website' },
                { icon: 'bx-check-shield', text: 'Live in production' }
            ],
            github: 'https://github.com/Tajuddin20424/TSBD_CMS_Django_website_updated',
            demo: 'https://teamsolutionsbangladesh.com/'
        },

        // RAAVE – Luxury Fashion Website (client project, HTML/CSS/vanilla JS, live on GitHub Pages)
        raave: {
            label: 'Client Project · Frontend',
            title: 'RAAVE – Luxury Fashion Website',
            subtitle: '30+ page website for a private luxury womenswear brand',

            badges: [
                { text: 'Client project', type: 'green' },
                { text: '30+ pages', type: 'blue' },
                { text: 'Responsive', type: 'gray' }
            ],

            // pictures: styles/RAAVE-Portfolio-Images/
            images: [
                'styles/RAAVE-Portfolio-Images/01-Cover.png',
                'styles/RAAVE-Portfolio-Images/02-Menu-Search-Collections.png',
                'styles/RAAVE-Portfolio-Images/03-Collection-Pages.png',
                'styles/RAAVE-Portfolio-Images/04-Product-Detail.png',
                'styles/RAAVE-Portfolio-Images/05-Brand-Experience.png',
                'styles/RAAVE-Portfolio-Images/06-Client-Care-and-Accounts.png',
                'styles/RAAVE-Portfolio-Images/07-Features.png',
                'styles/RAAVE-Portfolio-Images/08-Responsive.png'
            ],

            meta: [
                { icon: 'bx-briefcase-alt-2', text: 'Client: private womenswear brand (raave.life)' },
                { icon: 'bx-palette', text: 'Black-and-gold editorial design' },
                { icon: 'bx-file', text: '30+ pages, no framework' },
                { icon: 'bx-globe', text: 'Hosted on GitHub Pages' }
            ],

            overview: 'RAAVE is a website I designed and built for a private luxury womenswear brand (raave.life). It has a dark, editorial black-and-gold look that matches the brand\'s exclusive image. The site covers the full shopping journey: a video home page, collections and product pages. It also has brand pages (About, Private Access, Gifting, Product Care), client care (call, email, contact, FAQ, help centre) and account pages.',

            features: [
                'Luxury editorial design: black-and-gold palette, serif typography and full-bleed cinematic imagery.',
                'Video hero that autoplays muted, with a YouTube player and an MP4 fallback.',
                'Full-screen collection menu with collection panels, product previews and slide navigation.',
                'Collection pages (Midnight Authority, Private Ritual, Rare Edit / Limited 20) and a searchable product grid.',
                'Product detail pages: image gallery, colour swatches, size select, size guide, "Contact an advisor" and detail accordions.',
                'Brand pages: About, Private Access, Private Advisor, Art of Gifting, Product Care and Thank You.',
                'Client care: call, email and contact pages, an FAQ with search, and a help centre.',
                'Accounts and forms: sign in, create account and enquiry forms with required-field validation.',
                'Fully responsive on mobile, tablet and desktop.',
                'Technical: 30+ pages built with semantic HTML5, modular CSS and vanilla JavaScript, with no framework.',
                'Technical: reusable components – header, drawer menu, accordions, modals and footer, shared across pages.',
                'Technical: YouTube IFrame API integration with an MP4 fallback and autoplay handling when the tab is hidden or shown.',
                'Technical: accessible interactions – keyboard support (Escape to close menus and drawers) and focus handling.'
            ],

            stack: [
                { cat: 'Markup', tech: 'HTML5 (semantic)' },
                { cat: 'Styling', tech: 'CSS3 (modular)' },
                { cat: 'Logic', tech: 'JavaScript (ES6)' },
                { cat: 'Video', tech: 'YouTube IFrame API, MP4 fallback' },
                { cat: 'Icons / Fonts', tech: 'Font Awesome, Google Fonts' },
                { cat: 'Hosting', tech: 'GitHub Pages' }
            ],

            footer: [
                { icon: 'bx-briefcase-alt-2', text: 'Client work' },
                { icon: 'bx-diamond', text: 'Luxury brand website' }
            ],
            github: 'https://github.com/Tajuddin20424/RAAVE_Professional_Final_Updated',
            demo: 'https://tajuddin20424.github.io/RAAVE_Professional_Final_Updated/'
        }
    };

    const pm = document.getElementById('projectModal');

    if (pm) {
        const $ = id => document.getElementById(id);
        const mainImg = $('pmMainImg');
        const thumbsBox = $('pmThumbs');
        const emptyBox = $('pmEmpty');
        let images = [];
        let current = 0;

        const showImage = (i) => {
            if (!images.length) return;
            current = (i + images.length) % images.length;
            mainImg.src = images[current];
            mainImg.alt = $('pmTitle').textContent + ' – screenshot ' + (current + 1);
            $('pmCounter').textContent = (current + 1) + ' / ' + images.length;
            thumbsBox.querySelectorAll('button').forEach((b, k) => b.classList.toggle('active', k === current));
        };

        const setLink = (el, url) => {
            if (url) {
                el.href = url;
                el.classList.remove('is-disabled');
                el.removeAttribute('aria-disabled');
                el.style.display = '';
            } else {
                el.removeAttribute('href');
                el.classList.add('is-disabled');
                el.setAttribute('aria-disabled', 'true');
            }
        };

        const openProject = (key) => {
            const p = projectData[key];
            if (!p) return;

            $('pmLabel').textContent = p.label;
            $('pmTitle').textContent = p.title;
            $('pmSubtitle').textContent = p.subtitle || '';
            $('pmOverview').textContent = p.overview;
            $('pmMeta').innerHTML = p.meta.map(m => `<span><i class="bx ${m.icon}"></i> ${m.text}</span>`).join('');
            $('pmFeatures').innerHTML = p.features.map(f => `<li>${f}</li>`).join('');
            $('pmBadges').innerHTML = (p.badges || []).map(b =>
                `<span class="pm-badge ${b.type}">${b.text}</span>`).join('');
            $('pmStack').innerHTML =
                `<div class="pm-stack-row pm-stack-head"><span>Category</span><span>Technology</span></div>` +
                (p.stack || []).map(s =>
                    `<div class="pm-stack-row"><span>${s.cat}</span><span>${s.tech}</span></div>`).join('');

            // gallery: only keep images that actually load
            images = [];
            thumbsBox.innerHTML = '';
            pm.classList.add('no-images');
            p.images.forEach(src => {
                const test = new Image();
                test.onload = () => {
                    images.push(src);
                    images.sort((a, b) => p.images.indexOf(a) - p.images.indexOf(b));
                    thumbsBox.innerHTML = images.map((s, k) =>
                        `<button type="button" aria-label="Screenshot ${k + 1}"><img src="${s}" alt=""></button>`).join('');
                    thumbsBox.querySelectorAll('button').forEach((b, k) => b.addEventListener('click', () => showImage(k)));
                    pm.classList.remove('no-images');
                    pm.classList.toggle('single-image', images.length === 1);
                    showImage(current);
                };
                test.src = src;
            });
            current = 0;

            // links
            setLink($('pmGithub'), p.github);
            // popup button text: "View on GitHub" or a custom label (e.g. Colab)
            const colabLogo = '<svg class="colab-logo" viewBox="0 0 24 24" width="1.2em" height="1.2em" aria-hidden="true" style="vertical-align:-0.25em;flex-shrink:0"><circle cx="15.5" cy="12" r="5" fill="none" stroke="#E8710A" stroke-width="3"/><path d="M12 8.2A5 5 0 1 0 12 15.8" fill="none" stroke="#F9AB00" stroke-width="3" stroke-linecap="round"/></svg>';
            $('pmGithub').innerHTML = (p.codeIcon === 'colab' ? colabLogo : '<i class="' + (p.codeIcon || 'fa-brands fa-github') + '"></i>') + ' ' + (p.codeLabel || 'View on GitHub');
            setLink($('pmDemo'), p.demo);
            if (!p.demo) $('pmDemo').style.display = 'none';
            const foot = (p.footer || []).slice();
            if (!p.github) foot.push({ icon: 'bx-lock-alt', text: 'Source code available on request' });
            $('pmNote').innerHTML = foot.map(f => `<span><i class="bx ${f.icon}"></i> ${f.text}</span>`).join('');

            pm.classList.add('open');
            pm.setAttribute('aria-hidden', 'false');
            document.body.classList.add('no-scroll');
        };

        const closeProject = () => {
            pm.classList.remove('open');
            pm.setAttribute('aria-hidden', 'true');
            document.body.classList.remove('no-scroll');
        };

        document.querySelectorAll('[data-project-open]').forEach(btn =>
            btn.addEventListener('click', () => openProject(btn.dataset.projectOpen)));
        // picture frames (div with role="button") also open with the keyboard
        document.querySelectorAll('.project-thumb[data-project-open]').forEach(el =>
            el.addEventListener('keydown', e => {
                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openProject(el.dataset.projectOpen); }
            }));
        pm.querySelectorAll('[data-pm-close]').forEach(btn => btn.addEventListener('click', closeProject));
        pm.addEventListener('click', e => { if (e.target === pm) closeProject(); });
        $('pmPrev').addEventListener('click', () => showImage(current - 1));
        $('pmNext').addEventListener('click', () => showImage(current + 1));

        document.addEventListener('keydown', e => {
            if (!pm.classList.contains('open')) return;
            if (e.key === 'Escape') closeProject();
            if (e.key === 'ArrowRight') showImage(current + 1);
            if (e.key === 'ArrowLeft') showImage(current - 1);
        });

        // "Code" buttons on project cards use the same GitHub link
        document.querySelectorAll('[data-project-github]').forEach(a => {
            const p = projectData[a.dataset.projectGithub];
            if (p && p.github) a.href = p.github;
            else a.addEventListener('click', e => { e.preventDefault(); openProject(a.dataset.projectGithub); });
        });
    }

    // ---------- 10. Theme: Dark / Black / Light ----------
    const root = document.documentElement;
    const themeSwitch = document.getElementById('themeSwitch');
    const themeBtn = document.getElementById('themeToggle');
    const themeMenu = document.getElementById('themeMenu');
    const themeIcon = document.getElementById('themeIcon');
    const THEMES = { dark: 'bx-moon', black: 'bxs-moon', light: 'bx-sun' };

    const setTheme = (theme) => {
        if (!THEMES[theme]) theme = 'dark';
        root.setAttribute('data-theme', theme);
        if (themeIcon) themeIcon.className = 'bx ' + THEMES[theme];
        if (themeBtn) themeBtn.setAttribute('aria-label', 'Change theme (current: ' + theme + ')');
        if (themeMenu) themeMenu.querySelectorAll('[data-theme-set]').forEach(b =>
            b.classList.toggle('active', b.dataset.themeSet === theme));
        try { localStorage.setItem('theme', theme); } catch (e) {}
    };

    // default = dark (unless the visitor chose another theme before)
    setTheme(root.getAttribute('data-theme') || 'dark');

    const toggleThemeMenu = (open) => {
        if (!themeSwitch) return;
        themeSwitch.classList.toggle('open', open);
        themeBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    };

    if (themeBtn && themeMenu) {
        themeBtn.addEventListener('click', e => {
            e.stopPropagation();
            toggleThemeMenu(!themeSwitch.classList.contains('open'));
        });
        themeMenu.querySelectorAll('[data-theme-set]').forEach(b => b.addEventListener('click', () => {
            root.classList.add('theme-anim');
            setTheme(b.dataset.themeSet);
            setTimeout(() => root.classList.remove('theme-anim'), 400);
            toggleThemeMenu(false);
        }));
        document.addEventListener('click', e => { if (!themeSwitch.contains(e.target)) toggleThemeMenu(false); });
        document.addEventListener('keydown', e => { if (e.key === 'Escape') toggleThemeMenu(false); });
        window.addEventListener('scroll', () => toggleThemeMenu(false), { passive: true });
    }

    // ---------- 12. GitHub profile + repositories ----------
    // ✏️ Settings – change these if needed
    const GH_USER = 'Tajuddin20424';
    const GH_SHOW = 6;                                   // repos shown before "Show all"
    const GH_FEATURED = ['erp_system_django', 'studentms_django-main',
        'mangomart-e-commerce-web-application', 'book_shop_Projects'];   // shown first
    const GH_HIDE = [/^Tajuddin20424$/i, /^bank_bima/i, /^tsbd_/i];       // never shown (profile README, company code)
    // Private repos are NOT returned by the GitHub API – list them here so visitors can still request them
    const GH_PRIVATE = [
        // { name: 'my-private-repo', description: 'Short description', language: 'Python', updated_at: '2026-11-01' }
    ];
    // Shown when the GitHub API can't be reached (rate limit / offline)
    const GH_FALLBACK = [
        { name: 'erp_system_django', language: 'Python', updated_at: '2026-07-02' },
        { name: 'studentms_django-main', language: 'Python', updated_at: '2026-08-31' },
        { name: 'mangomart-e-commerce-web-application', language: 'PHP', updated_at: '2026-07-02' },
        { name: 'book_shop_Projects', language: 'HTML', updated_at: '2026-07-02' },
        { name: 'e-commerce-website', language: 'PHP', updated_at: '2026-07-02' },
        { name: 'convention-center', language: 'HTML', updated_at: '2026-07-05' },
        { name: 'flower-shop-assignment', language: 'HTML', updated_at: '2026-07-05' },
        { name: 'Triangle_Bird', language: 'C++', updated_at: '2026-07-05' },
        { name: 'Isd-lab-project1', language: 'CSS', updated_at: '2026-07-02' },
        { name: 'snake-game-java-netbeans', language: 'Java', updated_at: '2026-07-02' }
    ];
    const LANG_COLORS = {
        Python: '#3572A5', HTML: '#e34c26', CSS: '#563d7c', JavaScript: '#f1e05a', PHP: '#4F5D95',
        Java: '#b07219', 'C++': '#f34b7d', C: '#555555', TypeScript: '#3178c6', 'Jupyter Notebook': '#DA5B0B'
    };

    const ghRepos = document.getElementById('ghRepos');

    if (ghRepos) {
        const esc = t => String(t ?? '').replace(/[&<>"']/g, c =>
            ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
        const pretty = n => n.replace(/[-_]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase()).trim();
        const fmtDate = d => new Date(d).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
        const ghMore = document.getElementById('ghMore');
        const ghSearch = document.getElementById('ghSearch');
        const ghCount = document.getElementById('ghCount');
        let allRepos = [];
        let expanded = false;

        const getJSON = async (url, key) => {
            try {
                const cached = sessionStorage.getItem(key);
                if (cached) return JSON.parse(cached);
            } catch (e) {}
            const res = await fetch(url, { headers: { Accept: 'application/vnd.github+json' } });
            if (!res.ok) throw new Error('GitHub API ' + res.status);
            const data = await res.json();
            try { sessionStorage.setItem(key, JSON.stringify(data)); } catch (e) {}
            return data;
        };

        const repoCard = r => {
            const color = LANG_COLORS[r.language] || '#8b949e';
            const isPrivate = !!r.private;
            return `
                <article class="gh-repo">
                    <div class="gh-repo-top">
                        <i class="bx ${isPrivate ? 'bx-lock-alt' : 'bx-book-bookmark'}"></i>
                        <h4 title="${esc(r.name)}">${esc(pretty(r.name))}</h4>
                        <span class="gh-vis ${isPrivate ? 'private' : ''}">${isPrivate ? 'Private' : 'Public'}</span>
                    </div>
                    <code class="gh-slug">${esc(r.name)}</code>
                    <p>${esc(r.description || 'Source code available on request.')}</p>
                    <div class="gh-repo-meta">
                        ${r.language ? `<span><i class="gh-dot" style="background:${color}"></i>${esc(r.language)}</span>` : ''}
                        ${r.stargazers_count ? `<span><i class="bx bx-star"></i>${r.stargazers_count}</span>` : ''}
                        ${r.updated_at ? `<span><i class="bx bx-time-five"></i>${fmtDate(r.updated_at)}</span>` : ''}
                    </div>
                    <div class="gh-repo-actions">
                        <button type="button" class="gh-link" data-repo-view="${esc(r.name)}"><i class="bx bx-show"></i> Details</button>
                        <button type="button" class="gh-link primary" data-request-code="${esc(r.name)}">
                            <i class="bx bx-lock-open-alt"></i> Request Code
                        </button>
                    </div>
                </article>`;
        };

        const render = () => {
            const q = (ghSearch.value || '').trim().toLowerCase();
            const list = allRepos.filter(r => !q ||
                r.name.toLowerCase().includes(q) ||
                (r.description || '').toLowerCase().includes(q) ||
                (r.language || '').toLowerCase().includes(q));
            const shown = (expanded || q) ? list : list.slice(0, GH_SHOW);
            ghRepos.innerHTML = shown.length ? shown.map(repoCard).join('')
                : '<p class="gh-empty">No repositories match your search.</p>';
            ghCount.textContent = list.length + (list.length === 1 ? ' repository' : ' repositories');
            ghMore.hidden = !!q || list.length <= GH_SHOW;
            ghMore.querySelector('span').textContent = expanded ? 'Show less' : 'Show all ' + list.length + ' repositories';
            ghMore.querySelector('i').className = 'bx ' + (expanded ? 'bx-chevron-up' : 'bx-chevron-down');
        };

        const renderLangs = (repos) => {
            const counts = {};
            repos.forEach(r => { if (r.language) counts[r.language] = (counts[r.language] || 0) + 1; });
            const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1;
            const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5);
            document.getElementById('ghLangBar').innerHTML = top.map(([l, n]) =>
                `<span style="width:${(n / total * 100).toFixed(1)}%;background:${LANG_COLORS[l] || '#8b949e'}" title="${esc(l)}"></span>`).join('');
            document.getElementById('ghLangList').innerHTML = top.map(([l, n]) =>
                `<li><i class="gh-dot" style="background:${LANG_COLORS[l] || '#8b949e'}"></i>${esc(l)}<b>${Math.round(n / total * 100)}%</b></li>`).join('');
        };

        const fillRequestSelect = () => {
            const sel = document.getElementById('reqRepo');
            if (!sel) return;
            sel.innerHTML = '<option value="Any / not sure">Any / not sure</option>' +
                allRepos.map(r => `<option value="${esc(r.name)}">${esc(pretty(r.name))}</option>`).join('');
        };

        const setRepos = (repos) => {
            const order = n => { const i = GH_FEATURED.indexOf(n); return i === -1 ? 99 : i; };
            allRepos = repos
                .filter(r => !r.fork && !GH_HIDE.some(rx => rx.test(r.name)))
                .concat(GH_PRIVATE.map(r => ({ ...r, private: true })))
                .sort((a, b) => order(a.name) - order(b.name) || new Date(b.updated_at) - new Date(a.updated_at));
            renderLangs(allRepos);
            fillRequestSelect();
            render();
        };


        // ----- repository details popup (stays on this site) -----
        const repoModal = document.getElementById('repoModal');
        const $r = id => document.getElementById(id);

        const cleanHTML = (html) => {
            const doc = new DOMParser().parseFromString(html, 'text/html');
            doc.querySelectorAll('script, iframe, object, embed, form, style').forEach(n => n.remove());
            doc.querySelectorAll('*').forEach(n => [...n.attributes].forEach(a => {
                if (/^on/i.test(a.name) || /^\s*javascript:/i.test(a.value)) n.removeAttribute(a.name);
            }));
            // no download / repository links inside the README
            doc.querySelectorAll('a').forEach(a => {
                const h = a.getAttribute('href') || '';
                if (/github\.com|zipball|tarball|archive|\.zip/i.test(h) || h.startsWith('#') || !/^https?:/i.test(h)) {
                    a.replaceWith(...a.childNodes);
                } else {
                    a.target = '_blank'; a.rel = 'noopener nofollow';
                }
            });
            doc.querySelectorAll('img').forEach(img => {
                if (!/^https?:/i.test(img.getAttribute('src') || '')) img.remove();
                else img.loading = 'lazy';
            });
            return doc.body.innerHTML;
        };

        const openRepo = async (name) => {
            const r = allRepos.find(x => x.name === name) || { name };
            $r('repoTitle').textContent = pretty(r.name);
            $r('repoSlug').textContent = r.name;
            $r('repoDesc').textContent = r.description || 'No description yet. Request the source code to learn more about this project.';
            const facts = [];
            facts.push(`<span><i class="bx ${r.private ? 'bx-lock-alt' : 'bx-globe'}"></i> ${r.private ? 'Private' : 'Public'}</span>`);
            if (r.language) facts.push(`<span><i class="gh-dot" style="background:${LANG_COLORS[r.language] || '#8b949e'}"></i> ${esc(r.language)}</span>`);
            if (r.created_at) facts.push(`<span><i class="bx bx-calendar-plus"></i> Created ${fmtDate(r.created_at)}</span>`);
            if (r.updated_at) facts.push(`<span><i class="bx bx-time-five"></i> Updated ${fmtDate(r.updated_at)}</span>`);
            if (r.size) facts.push(`<span><i class="bx bx-hdd"></i> ${r.size > 1024 ? (r.size / 1024).toFixed(1) + ' MB' : r.size + ' KB'}</span>`);
            $r('repoFacts').innerHTML = facts.join('');
            $r('repoRequest').dataset.requestCode = r.name;
            $r('repoLangs').hidden = true;
            $r('repoReadme').innerHTML = '<p class="repo-muted"><i class="bx bx-loader-alt bx-spin"></i> Loading README&hellip;</p>';

            repoModal.classList.add('open');
            repoModal.setAttribute('aria-hidden', 'false');
            document.body.classList.add('no-scroll');

            if (r.private) {
                $r('repoReadme').innerHTML = '<p class="repo-muted">This is a private repository. Request access to see the code and documentation.</p>';
                return;
            }
            const base = 'https://api.github.com/repos/' + GH_USER + '/' + encodeURIComponent(r.name);

            // languages
            getJSON(base + '/languages', 'gh_lang_' + r.name).then(langs => {
                const entries = Object.entries(langs || {});
                const total = entries.reduce((a, [, b]) => a + b, 0);
                if (!total) return;
                const top = entries.sort((a, b) => b[1] - a[1]).slice(0, 6);
                $r('repoLangBar').innerHTML = top.map(([l, n]) =>
                    `<span style="width:${(n / total * 100).toFixed(1)}%;background:${LANG_COLORS[l] || '#8b949e'}"></span>`).join('');
                $r('repoLangList').innerHTML = top.map(([l, n]) =>
                    `<li><i class="gh-dot" style="background:${LANG_COLORS[l] || '#8b949e'}"></i>${esc(l)}<b>${(n / total * 100).toFixed(1)}%</b></li>`).join('');
                $r('repoLangs').hidden = false;
            }).catch(() => {});

            // README (rendered by GitHub, cleaned here)
            try {
                const key = 'gh_readme_' + r.name;
                let html = null;
                try { html = sessionStorage.getItem(key); } catch (e) {}
                if (!html) {
                    const res = await fetch(base + '/readme', { headers: { Accept: 'application/vnd.github.html' } });
                    if (!res.ok) throw new Error('no readme');
                    html = await res.text();
                    try { sessionStorage.setItem(key, html); } catch (e) {}
                }
                $r('repoReadme').innerHTML = cleanHTML(html);
            } catch (e) {
                $r('repoReadme').innerHTML = '<p class="repo-muted">No README available for this repository yet.</p>';
            }
        };

        const closeRepo = () => {
            repoModal.classList.remove('open');
            repoModal.setAttribute('aria-hidden', 'true');
            document.body.classList.remove('no-scroll');
        };

        if (repoModal) {
            document.addEventListener('click', e => {
                const v = e.target.closest('[data-repo-view]');
                if (v) openRepo(v.dataset.repoView);
            });
            repoModal.querySelectorAll('[data-repo-close]').forEach(b => b.addEventListener('click', closeRepo));
            repoModal.addEventListener('click', e => { if (e.target === repoModal) closeRepo(); });
            $r('repoRequest').addEventListener('click', closeRepo);   // request form opens right after
            document.addEventListener('keydown', e => { if (e.key === 'Escape') closeRepo(); });
        }

        ghSearch.addEventListener('input', render);
        ghMore.addEventListener('click', () => { expanded = !expanded; render(); });

        // profile
        getJSON('https://api.github.com/users/' + GH_USER, 'gh_user').then(u => {
            if (u.avatar_url) document.getElementById('ghAvatar').src = u.avatar_url;
            if (u.name) document.getElementById('ghName').textContent = u.name;
            if (u.bio) document.getElementById('ghBio').textContent = u.bio;
            document.getElementById('ghFollowers').textContent = u.followers ?? '–';
            document.getElementById('ghFollowing').textContent = u.following ?? '–';
        }).catch(() => {});

        // repositories
        getJSON('https://api.github.com/users/' + GH_USER + '/repos?per_page=100&sort=updated', 'gh_repos')
            .then(repos => {
                setRepos(repos);
                document.getElementById('ghRepoCount').textContent = allRepos.length;
            })
            .catch(() => {
                setRepos(GH_FALLBACK);
                document.getElementById('ghRepoCount').textContent = allRepos.length + '+';
            });
    }

    // ---------- 13. Source code request (Formspree mjyrvjbp → mttajuddin01@gmail.com) ----------
    const reqModal = document.getElementById('reqModal');

    if (reqModal) {
        const reqForm = document.getElementById('reqForm');
        const reqRepo = document.getElementById('reqRepo');
        const reqStatus = document.getElementById('reqStatus');
        const reqSubmit = document.getElementById('reqSubmit');
        const reqMail = document.getElementById('reqMail');
        const MAIL = 'mttajuddin01@gmail.com';

        const updateMail = () => {
            const repo = reqRepo.value;
            document.getElementById('reqSubject').value = 'Source code request – ' + repo;
            reqMail.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('Source code request – ' + repo);
        };

        const openReq = (repo) => {
            if (repo && ![...reqRepo.options].some(o => o.value === repo)) {
                reqRepo.insertAdjacentHTML('beforeend', `<option value="${repo.replace(/"/g, '&quot;')}">${repo}</option>`);
            }
            reqRepo.value = repo || 'Any / not sure';
            updateMail();
            reqStatus.className = 'form-status';
            reqStatus.textContent = '';
            reqModal.classList.add('open');
            reqModal.setAttribute('aria-hidden', 'false');
            document.body.classList.add('no-scroll');
            setTimeout(() => reqForm.querySelector('input[name="name"]').focus(), 200);
        };
        const closeReq = () => {
            reqModal.classList.remove('open');
            reqModal.setAttribute('aria-hidden', 'true');
            document.body.classList.remove('no-scroll');
        };

        // works for buttons that are added later (repo cards)
        document.addEventListener('click', e => {
            const btn = e.target.closest('[data-request-code]');
            if (btn) openReq(btn.dataset.requestCode);
        });
        reqModal.querySelectorAll('[data-req-close]').forEach(b => b.addEventListener('click', closeReq));
        reqModal.addEventListener('click', e => { if (e.target === reqModal) closeReq(); });
        document.addEventListener('keydown', e => { if (e.key === 'Escape') closeReq(); });
        reqRepo.addEventListener('change', updateMail);

        // ⚡ instant: shows "sent" right away, the email is delivered in the background
        reqForm.addEventListener('submit', e => {
            e.preventDefault();
            const fd = new FormData(reqForm);     // copy before clearing the form
            const body = 'Name: ' + fd.get('name') + '\n' +
                         'Email: ' + fd.get('email') + '\n' +
                         'Repository: ' + fd.get('repository') + '\n' +
                         'Purpose: ' + fd.get('purpose') + '\n' +
                         'Company: ' + (fd.get('company') || '-') + '\n\n' + fd.get('message');
            const subject = fd.get('_subject');
            const repo = fd.get('repository');

            reqForm.reset();
            reqRepo.value = repo;
            updateMail();
            reqStatus.className = 'form-status ok';
            reqStatus.textContent = 'Request sent! I will review it and reply to your email soon.';

            sendForm(reqForm, fd).catch(err => {
                reqStatus.className = 'form-status err';
                const why = formError(err) || err.message || 'unknown error';
                const mailto = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(subject) +
                    '&body=' + encodeURIComponent(body);
                reqStatus.innerHTML = 'Could not send: ' + String(why).replace(/</g, '&lt;') +
                    '<br><a href="' + mailto + '">Click here to send the same request by email</a>.';
            });
        });
    }

    // ---------- 11. Footer year ----------
    document.getElementById('year').textContent = new Date().getFullYear();
});