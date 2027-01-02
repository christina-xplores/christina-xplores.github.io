// Flip a project card when it is clicked or tapped
document.querySelectorAll('.flip').forEach(card => {
    const front = card.querySelector('.front');
    const back = card.querySelector('.back');
    card.addEventListener('click', event => {
        if (String(getSelection()) || event.target.closest('.zoom, a')) return; // let people select text, open a picture or follow a link
        const flipped = card.classList.toggle('flipped');
        front.inert = flipped;
        back.inert = !flipped;
        if (event.target.closest('button')) (flipped ? back : front).querySelector('.btn-flip').focus({ preventScroll: true });
    });
});

// Underline the menu link of the section being read
const menuLinks = [...document.querySelectorAll('.nav-link')];
const markSection = () => {
    const atEnd = innerHeight + scrollY >= document.body.scrollHeight - 4;
    const passed = menuLinks.filter(link => document.querySelector(link.hash).getBoundingClientRect().top < innerHeight / 3);
    const current = atEnd ? menuLinks[menuLinks.length - 1] : passed[passed.length - 1];
    menuLinks.forEach(link => link.classList.toggle('active', link === current));
};
addEventListener('scroll', markSection, { passive: true });
markSection();

// Show all, team or solo projects
document.querySelectorAll('#projects .filters button').forEach(button => button.addEventListener('click', () => {
    document.querySelectorAll('#projects .filters button').forEach(b => b.setAttribute('aria-pressed', b === button));
    document.querySelectorAll('[data-type]').forEach(card => {
        card.hidden = button.dataset.show !== 'all' && card.dataset.type !== button.dataset.show;
    });
    // With Team on, the Café project swaps its small card for the large one
    const team = button.dataset.show === 'team';
    document.querySelector('[data-only=team]').hidden = !team;
    document.querySelector('.more-projects').hidden = team;
    // With Solo on, the two cards share the full row
    document.querySelector('.more-projects').classList.toggle('two', button.dataset.show === 'solo');
}));

// Show all activities, university photos, senior high photos or events
document.querySelectorAll('#activities .filters button').forEach(button => button.addEventListener('click', () => {
    const show = button.dataset.show;
    document.querySelectorAll('#activities .filters button').forEach(b => b.setAttribute('aria-pressed', b === button));
    document.querySelectorAll('.gallery > li').forEach(photo => photo.hidden = show !== 'all' && photo.dataset.group !== show);
    document.querySelector('.gallery').hidden = show === 'events';
    document.querySelector('.events').hidden = show !== 'all' && show !== 'events';
}));

// Copy the email address or Discord username
document.querySelectorAll('.copy-btn').forEach(button => button.addEventListener('click', async () => {
    const note = document.getElementById('copied');
    const icon = button.querySelector('i');
    try { await navigator.clipboard.writeText(button.dataset.copy); note.textContent = 'Copied: ' + button.dataset.copy; icon.className = 'bi bi-check-lg'; }
    catch { note.textContent = 'Copying is blocked here. Select the text instead.'; }
    setTimeout(() => { note.textContent = ''; icon.className = 'bi bi-copy'; }, 4000);
}));

// Show the clicked certificate or project picture in the large view
document.querySelectorAll('.cert, .zoom').forEach(button => {
    button.setAttribute('aria-label', 'View larger: ' + button.dataset.title);
    button.addEventListener('click', () => {
        document.getElementById('certTitle').textContent = button.dataset.title;
        const img = document.getElementById('certImg');
        img.onload = () => img.style.setProperty('--r', img.naturalWidth / img.naturalHeight); // fit the picture to the screen
        img.src = button.dataset.img;
        img.alt = button.dataset.title;
        bootstrap.Modal.getOrCreateInstance('#certModal').show();
    });
});

// Slideshow: swipe or use the arrows
document.querySelectorAll('.slider').forEach(slider => {
    const track = slider.querySelector('.track');
    const slides = [...track.children];
    const count = slider.querySelector('.count');
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const step = () => slides[1].offsetLeft - slides[0].offsetLeft;
    const last = () => Math.max(0, Math.round((track.scrollWidth - track.clientWidth) / step()));
    const now = () => Math.min(last(), Math.round(track.scrollLeft / step()));
    const show = n => track.scrollTo({ left: (n > last() ? 0 : n < 0 ? last() : n) * step(), behavior: calm ? 'auto' : 'smooth' });
    const update = () => count.textContent = (now() + 1) + ' of ' + (last() + 1);
    slider.querySelector('.prev').addEventListener('click', () => { show(now() - 1); });
    slider.querySelector('.next').addEventListener('click', () => { show(now() + 1); });
    track.addEventListener('keydown', event => {
        const move = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
        if (move) { event.preventDefault(); show(now() + move); }
    });
    track.addEventListener('scroll', update, { passive: true });
    new ResizeObserver(update).observe(track);
});

// Close the phone menu after a link is tapped
document.querySelectorAll('.nav-link').forEach(link => link.addEventListener('click', () => {
    const menu = document.getElementById('navbarNav');
    if (menu.classList.contains('show')) bootstrap.Collapse.getOrCreateInstance(menu).hide();
}));

// Close the phone menu when the page behind it is tapped
document.addEventListener('click', event => {
    const menu = document.getElementById('navbarNav');
    if (menu.classList.contains('show') && !event.target.closest('.navbar')) bootstrap.Collapse.getOrCreateInstance(menu).hide();
});
