(() => {
  'use strict';
  const root = document.querySelector('#tutorial');
  if (!root) return;
  const $ = selector => root.querySelector(selector);
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const names = { ios: 'iOS', android: 'Android', web: 'Web' };
  let platform = 'ios', role = 'stylist', step = 0, phase = '', authMode = 'register';
  let playing = false, timer, keepSession = true, switched = false;
  const selectedFields = Object.create(null);
  const samples = {
    'Email address': ['you@example.com', 'demo@example.com'],
    Password: ['••••••••', '••••••••••••'],
    'Business name': ['Your salon', 'Example Salon'],
    Name: ['Your professional name', 'Demo Stylist'],
    'Business address': ['Choose a sample address', '100 Example Street · Atlanta, GA'],
    Specialties: ['Choose specialties', 'Braiding · Hair styling'],
    'Professional details': ['Complete the sample profile', '10 years of experience · Sample profile'],
    'Job title': ['Professional Hair Stylist', 'Braiding Specialist'],
    'Appointment date': ['Choose a future date', 'Next available date · Demo'],
    'Labor Pay': ['$80.00 · example', '$120.00 · example'],
    'Search location': ['Choose a sample location', 'Atlanta, GA · Demo location'],
    Radius: ['15 miles', '25 miles', '50 miles'],
    'Verification code': ['Tap to use the sample code', '123456 · DEMO ONLY'],
  };
  const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[char]));
  const field = label => `<div class="tutorial-demo-label">${escape(label)}</div><button type="button" class="tutorial-demo-field" data-demo-field="${escape(label)}" aria-label="${escape(label)}: choose a sample value">${escape((samples[label] || ['Sample value'])[selectedFields[label] || 0])}<span aria-hidden="true">⌄</span></button>`;
  const button = (label, action = 'continue', secondary = false) => `<button type="button" class="tutorial-demo-button ${secondary ? 'outline' : 'tutorial-highlight'}" data-demo-action="${action}">${label}</button>`;
  const card = content => `<div class="tutorial-demo-card">${content}</div>`;
  const chip = text => `<span class="tutorial-demo-chip">${text}</span>`;
  const mission = () => card('<strong>Professional Hair Stylist</strong>' + chip('Sample mission') + '<p>Future appointment · $80.00 Labor Pay</p>');
  function currentScene() {
    const salon = role === 'salon', roleName = salon ? 'Salon' : 'Stylist';
    if (step === 0) return {
      title: 'Open StyleMatch', copy: `Try the ${names[platform]} demo. Tap Create account to explore registration, or Sign in to try a returning-user session.`,
      tip: platform === 'ios' ? 'Download StyleMatch GA from the App Store, then open the app. The interactive demo below needs no installation.' : platform === 'android' ? 'Download StyleMatch GA from Google Play, then open the app. The interactive demo below needs no installation.' : 'The real web app opens at app.stylematchapp.us. Here, every action stays inside the demo.',
      body: '<h4 class="tutorial-demo-title">Welcome to StyleMatch GA</h4><p class="tutorial-demo-copy">Connect. Work. Grow.</p>' + card('<strong>Practice with sample data</strong><p>Tap the purple buttons. No registration or payment is made.</p>') + button('Create account', 'register') + button('Sign in', 'signin', true),
    };
    if (step === 1 && authMode === 'signin') return {
      title: 'Sign in & keep your session', copy: 'Tap the sample fields, try Stay signed in, then tap Sign in to open your demo profile.',
      tip: 'Remember my login saves your identifier. Stay signed in keeps your session. Here, the switch is a simulation and nothing is saved to your device.',
      body: '<h4 class="tutorial-demo-title">Sign in</h4>' + field('Email address') + field('Password') + `<button type="button" class="tutorial-demo-option" data-demo-action="session" aria-pressed="${keepSession}"><span>${keepSession ? '☑' : '☐'} Stay signed in</span></button>` + button('Sign in', 'continue'),
    };
    if (step === 1 && phase !== 'verify') return {
      title: 'Create your account', copy: `You are creating a ${roleName} demo profile. Tap a field to choose a sample value, then tap Create account.`,
      tip: 'This practice form uses sample choices only. In the real app, use your own accessible email and review the required documents.',
      body: '<h4 class="tutorial-demo-title">Create account</h4>' + chip(roleName + ' profile') + field('Email address') + field('Password') + card('<strong>Required documents</strong><p>The real app asks you to review and acknowledge its legal documents.</p>') + button('Create account', 'send-code'),
    };
    if (step === 1) return {
      title: 'Verify your email', copy: 'The demo has moved to the verification screen. Tap the code field to display a sample code, then tap Verify email.',
      tip: 'No email has been sent. In the real app, enter the six-digit code from your own inbox.',
      body: '<h4 class="tutorial-demo-title">Verify your email</h4><p class="tutorial-demo-copy">Demo account · you@example.com</p>' + field('Verification code') + button('Verify email', 'verify') + button('Request a new code', 'resend', true) + (phase === 'resent' ? '<p class="tutorial-demo-check">Sample code ready — no email sent.</p>' : ''),
    };
    if (step === 2) return {
      title: 'Complete your profile', copy: salon ? 'Choose the sample salon details and address, then tap Save profile. The same app frame stays in place as you move through the workflow.' : 'Choose sample professional details and specialties, then tap Save profile to discover missions.',
      tip: 'Only sample choices are used here. In the real app, save accurate information and complete each required field.',
      body: '<div class="tutorial-demo-avatar">' + (salon ? 'S' : 'Y') + '</div><h4 class="tutorial-demo-title">Your ' + roleName.toLowerCase() + ' profile</h4>' + field(salon ? 'Business name' : 'Name') + field(salon ? 'Business address' : 'Specialties') + field('Professional details') + button('Save profile'),
    };
    if (step === 3 && salon) return {
      title: 'Post your first job', copy: 'Choose sample mission details, then tap Publish job to see the published mission and its demo applicant.',
      tip: 'In the real app, use a complete address and a future appointment time. Publishing here only changes this demo.',
      body: '<h4 class="tutorial-demo-title">Post a Job</h4>' + field('Job title') + '<div class="tutorial-demo-types">' + ['Service','Half day','Full day'].map((name,i)=>`<button type="button" class="tutorial-demo-type" data-demo-type="${i}" aria-pressed="${(selectedFields.missionType || 0) === i}">${name}</button>`).join('') + '</div>' + field('Appointment date') + field('Labor Pay') + button('Publish job'),
    };
    if (step === 3 && phase !== 'results') return {
      title: 'Discover nearby jobs', copy: 'Choose a sample location, search radius and mission type, then tap Find jobs near me. The results appear here after your search.',
      tip: 'The demo does not request your location. In the real app, grant location access or enter a search address.',
      body: '<h4 class="tutorial-demo-title">Find your next mission</h4>' + field('Search location') + field('Radius') + '<div class="tutorial-demo-types">' + ['Service','Half day','Full day'].map((name,i)=>`<button type="button" class="tutorial-demo-type" data-demo-type="${i}" aria-pressed="${(selectedFields.missionType || 0) === i}">${name}</button>`).join('') + '</div>' + button('Find jobs near me', 'search'),
    };
    if (step === 3) return {
      title: 'Open a search result', copy: 'Your sample search returned a mission. Tap View mission to read its details before applying.',
      tip: 'These are sample results. Real results depend on the location and filters you choose.',
      body: '<h4 class="tutorial-demo-title">Jobs near you</h4>' + chip('1 sample result') + mission() + button('View mission'),
    };
    if (step === 4 && salon) return {
      title: 'Review an application', copy: 'Your sample job is published. Review the demo applicant, then tap Confirm stylist to create a simulated booking.',
      tip: 'Real confirmations can involve confirmation credits or billing. This demo never charges you or creates a real booking.',
      body: '<h4 class="tutorial-demo-title">Applicants</h4>' + mission() + card('<div class="tutorial-demo-avatar">P</div><strong>Demo Stylist</strong><p>Hair styling · Sample experience</p>') + button('Confirm stylist'),
    };
    if (step === 4 && phase === 'pending') return {
      title: 'Your application is pending', copy: 'Your demo application is now in Applied. A real application stays pending until the salon makes a decision. Simulate its acceptance to continue.',
      tip: 'Sending an application is not a booking. The next button simulates a separate action by the salon.',
      body: '<h4 class="tutorial-demo-title">Applied</h4>' + chip('Pending') + mission() + button('Simulate salon acceptance', 'continue') + '<p class="tutorial-demo-copy">Demo shortcut — only the salon can accept in the real app.</p>',
    };
    if (step === 4) return {
      title: 'Apply for a mission', copy: 'Review the sample mission details, then tap Apply for this job. You will see your pending application before any booking appears.',
      tip: 'You can explore Applied and Activity using the navigation inside the demo.',
      body: '<h4 class="tutorial-demo-title">Mission details</h4>' + mission() + card('<strong>Requirements</strong><p>Review the specialty, time and Labor Pay before applying.</p>') + button('Apply for this job', 'apply'),
    };
    if (step === 5) return {
      title: phase === 'booking' ? 'Review your confirmed booking' : 'Find your booking', copy: phase === 'booking' ? 'The booking details are open. When you are ready, tap Open Profile to try switching between Salon and Stylist.' : 'The demo confirmation created one booking. Tap View booking to open its details.',
      tip: 'Salon information is shown after confirmation. No live booking is made in this demo.',
      body: '<h4 class="tutorial-demo-title">' + (phase === 'booking' ? 'Booking details' : 'Activity') + '</h4>' + chip('Active') + card('<div class="tutorial-demo-check">✓ Demo booking confirmed</div><strong>Professional Hair Stylist</strong><p>Future appointment · $80.00 Labor Pay</p>' + (phase === 'booking' ? '<p>Example Salon · Example location</p>' : '<p>1 sample booking</p>')) + button(phase === 'booking' ? 'Open Profile' : 'View booking', phase === 'booking' ? 'continue' : 'booking'),
    };
    return {
      title: 'Switch your profile', copy: switched ? `You are now using the ${roleName} demo profile. Tap Explore this profile to try its workflow, or switch back.` : `Tap Switch to ${salon ? 'Stylist' : 'Salon'} inside the demo. The active profile and its navigation will change without logging out.`,
      tip: 'In the real app, add the second profile if it does not exist yet. Both profiles use the same account and email.',
      body: '<h4 class="tutorial-demo-title">Profile</h4>' + card('<strong>Your demo account</strong><p>Active profile: <b>' + roleName + '</b></p>' + chip('Same email')) + button('Switch to ' + (salon ? 'Stylist' : 'Salon'), 'switch') + (switched ? button('Explore this profile', 'explore', true) : '') + '<p class="tutorial-demo-copy">One account. Two professional profiles.</p>',
    };
  }
  function chapterTitles() {
    return ['Open StyleMatch', 'Sign up or sign in', 'Complete your profile', role === 'salon' ? 'Post a job' : 'Search nearby jobs', role === 'salon' ? 'Review an applicant' : 'Apply & wait for acceptance', 'Open your booking', 'Switch your profile'];
  }
  function go(next) { step = Math.max(0,Math.min(6,next)); phase = ''; render(); }
  function schedule() {
    clearTimeout(timer);
    // Leave time to read each screen, then show the simulated tap.
    if (playing && !document.hidden) timer = setTimeout(() => {
      const primary = $('#tutorial-screen .tutorial-highlight');
      if (step === 6 && switched) { setPlaying(false); return; }
      if (!primary) { setPlaying(false); return; }
      const advance = () => {
        if (!playing || document.hidden) return;
        if (step === 1 && phase === 'verify') selectedFields['Verification code'] = 1;
        act(primary.dataset.demoAction);
      };
      if (motion.matches || typeof primary.animate !== 'function') { advance(); return; }
      primary.animate([{ transform: 'scale(1)' }, { transform: 'scale(.96)' }, { transform: 'scale(1)' }], { duration: 180 });
      timer = setTimeout(advance, 180);
    }, 6500);
  }
  function setPlaying(value) {
    playing = value; root.dataset.playing = String(value);
    $('[data-action="play"]').textContent = value ? 'Pause' : 'Watch automatically';
    $('[data-action="play"]').setAttribute('aria-pressed',String(value)); schedule();
  }
  function act(action) {
    if (action === 'register' || action === 'signin') { authMode = action === 'signin' ? 'signin' : 'register'; go(1); }
    else if (action === 'send-code') { phase = 'verify'; render(); }
    else if (action === 'resend') { phase = 'verify'; selectedFields['Verification code'] = 1; render(); $('#tutorial-tip').textContent = 'Sample code ready: 123456. No email was sent.'; }
    else if (action === 'verify') { if (selectedFields['Verification code'] !== 1) { $('#tutorial-tip').textContent = 'Tap the code field to use the sample code 123456, then verify.'; } else go(2); }
    else if (action === 'session') { keepSession = !keepSession; render(); }
    else if (action === 'search') { phase = 'results'; render(); }
    else if (action === 'apply') { phase = 'pending'; render(); }
    else if (action === 'booking') { phase = 'booking'; render(); }
    else if (action === 'switch') { role = role === 'salon' ? 'stylist' : 'salon'; switched = true; render(); }
    else if (action === 'explore') go(3);
    else if (step < 6) go(step+1);
  }
  function render() {
    const current = currentScene();
    root.dataset.platform = platform;
    $('#tutorial-device-caption').textContent = platform === 'ios' ? 'iPhone 17 Pro Max · Interactive demo' : platform === 'web' ? 'Desktop PC · Browser demo' : 'Samsung Galaxy S22 · Interactive demo';
    $('#tutorial-counter').textContent = `${names[platform]} · ${role === 'salon' ? 'Salon' : 'Stylist'} · Step ${step+1} of 7`;
    $('#tutorial-title').textContent = current.title;
    $('#tutorial-description').textContent = current.copy;
    $('#tutorial-tip').textContent = current.tip;
    $('#tutorial-screen').innerHTML = '<div class="tutorial-app-brand">StyleMatch GA <span class="tutorial-demo-badge">DEMO</span></div><div class="tutorial-app-subtitle">' + (role === 'salon' ? 'Salon' : 'Stylist') + ' guide · Sample data only</div>' + current.body;
    const nav = role === 'salon' ? [['Home',2],['Post',3],['Jobs',4],['Activity',5],['Profile',6]] : [['Home',2],['Jobs',3],['Applied',4],['Activity',5],['Profile',6]];
    const active = step === 2 ? 2 : step;
    $('.tutorial-demo-nav').hidden = step < 2;
    $('.tutorial-demo-nav').innerHTML = nav.map(([label,to])=>`<button type="button" data-demo-nav="${to}" class="${active === to ? 'is-active' : ''}" ${active === to ? 'aria-current="page"' : ''}>${label}</button>`).join('');
    $('#tutorial-chapters').innerHTML = chapterTitles().map((title,index)=>`<li><button type="button" class="tutorial-chapter" data-step="${index}" ${index===step ? 'aria-current="step"' : ''} aria-label="Step ${index+1}: ${escape(title)}"><span>${index+1}</span><b class="tutorial-chapter-name">${title}</b></button></li>`).join('');
    root.querySelectorAll('[data-platform-choice]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.platformChoice===platform)));
    root.querySelectorAll('[data-role-choice]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.roleChoice===role)));
    $('[data-action="previous"]').disabled = step===0;
    $('[data-action="next"]').disabled = step===6;
    $('#tutorial-progress').style.width = `${(step+1)/7*100}%`;
    $('#tutorial-platform-note').textContent = platform==='ios' ? 'StyleMatch GA is available on iOS, Android and the web.' : platform==='android' ? 'StyleMatch GA is available on iOS, Android and the web.' : 'The real web app works in your browser on desktop or mobile.';
    $('#tutorial-android-link').hidden = false;
    const iosLink = $('#tutorial-ios-link');
    if (iosLink) iosLink.hidden = false;
    setPlaying(playing);
  }
  root.addEventListener('click', event=>{
    const el = event.target.closest('button'); if(!el || !root.contains(el)) return;
    if (el.dataset.action==='play') { setPlaying(!playing); return; }
    setPlaying(false);
    if (el.dataset.demoField) {
      const label=el.dataset.demoField, choices=samples[label] || ['Sample value'];
      selectedFields[label]=((selectedFields[label] || 0)+1)%choices.length;
      const scroll=$('#tutorial-screen').scrollTop; render(); $('#tutorial-screen').scrollTop=scroll;
      root.querySelectorAll('[data-demo-field]').forEach(field=>{if(field.dataset.demoField===label)field.focus({preventScroll:true});});
    } else if (el.dataset.demoType!==undefined) { selectedFields.missionType=Number(el.dataset.demoType);render(); $(`[data-demo-type="${el.dataset.demoType}"]`).focus({preventScroll:true}); }
    else if (el.dataset.demoAction) { act(el.dataset.demoAction); $('#tutorial-screen .tutorial-highlight')?.focus({preventScroll:true}); }
    else if (el.dataset.demoNav!==undefined) { go(Number(el.dataset.demoNav)); $('#tutorial-screen .tutorial-highlight')?.focus({preventScroll:true}); }
    else if (el.dataset.platformChoice) { platform=el.dataset.platformChoice;switched=false;go(0); }
    else if (el.dataset.roleChoice) { role=el.dataset.roleChoice;switched=false;go(0); }
    else if (el.dataset.step!==undefined) { const to=Number(el.dataset.step);go(to);$(`[data-step="${to}"]`).focus({preventScroll:true}); }
    else if (el.dataset.action==='previous' || el.dataset.action==='next') go(step+(el.dataset.action==='next'?1:-1));
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)setPlaying(false);});
  if(motion.addEventListener)motion.addEventListener('change',()=>setPlaying(false));
  $('#tutorial-interactive').hidden=false;
  render();
})();


