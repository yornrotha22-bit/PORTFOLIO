import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowDown, ArrowDownRight, ArrowUpRight, Code2, Facebook, Github, Mail, Menu, Moon, Sun, X } from 'lucide-react'
import { personal, skills, projects, education, services } from './data'
import { translations } from './translations'

const navItems = [['About', 'about'], ['Skills', 'skills'], ['Projects', 'projects'], ['Education', 'education'], ['Services', 'services'], ['Contact', 'contact']]
const reveal = { hidden: { opacity: 0, y: 22, filter: 'blur(3px)' }, show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } } }

function ThemeToggle({ language }) {
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === 'dark')
  function toggle() { const next = !dark; setDark(next); document.documentElement.dataset.theme = next ? 'dark' : 'light'; localStorage.setItem('rotha-theme', next ? 'dark' : 'light') }
  return <button className="theme-toggle" onClick={toggle} aria-label={language === 'km' ? `ប្ដូរទៅរបៀប${dark ? 'ភ្លឺ' : 'ងងឹត'}` : `Switch to ${dark ? 'light' : 'dark'} mode`}>{dark ? <Sun size={17} /> : <Moon size={17} />}</button>
}

function SectionTitle({ eyebrow, title, note }) {
  return <motion.div className="section-title" variants={reveal} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-80px' }}><span className="eyebrow">{eyebrow}</span><div className="title-row"><h2>{title}</h2>{note && <p>{note}</p>}</div></motion.div>
}

function WritingHeadline({ language, lines: translatedLines }) {
  if (language === 'km') return <h1 className="writing-headline khmer-headline" aria-label={translatedLines.join(' ')}>
    <span className="khmer-line">{translatedLines[0]}</span>
    <span className="khmer-line">{translatedLines[1]}</span>
    <span className="khmer-line">{translatedLines[2]}</span>
  </h1>
  const lines = [
    [{ text: 'Thoughtful code.' }],
    [{ text: 'Meaningful', accent: true }, { text: ' digital' }],
    [{ text: 'experiences.' }],
  ]
  let letterIndex = 0

  return <h1 className="writing-headline" aria-label="Thoughtful code. Meaningful digital experiences.">
    {lines.map((segments, lineIndex) => <span className="writing-line" key={lineIndex} aria-hidden="true">
      {segments.map((segment, segmentIndex) => <span className={segment.accent ? 'writing-segment headline-accent' : 'writing-segment'} key={segmentIndex}>{Array.from(segment.text).map((character, characterIndex) => {
        const delay = `${letterIndex++ * 0.045 + lineIndex * 0.13}s`
        return <span className="writing-char" key={characterIndex} style={{ animationDelay: delay }}>{character === ' ' ? '\u00a0' : character}</span>
      })}</span>)}
    </span>)}
  </h1>
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [active, setActive] = useState('home')
  const [language, setLanguage] = useState(() => localStorage.getItem('rotha-language') || 'en')
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [formError, setFormError] = useState('')
  const [selectedProject, setSelectedProject] = useState(null)
  const [workspaceState, setWorkspaceState] = useState('loading')
  const modalRef = useRef(null)
  const closeButtonRef = useRef(null)
  const reduceMotion = useReducedMotion()
  const t = translations[language] || translations.en

  useEffect(() => {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) setActive(entry.target.id) }), { rootMargin: '-35% 0px -55% 0px' })
    document.querySelectorAll('main section[id]').forEach(section => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!selectedProject) return
    const trigger = document.activeElement
    const modal = modalRef.current
    const background = [document.querySelector('.nav-wrap'), document.querySelector('main'), document.querySelector('.footer')].filter(Boolean)
    background.forEach(element => { element.inert = true })
    closeButtonRef.current?.focus()
    const handleKeydown = event => {
      if (event.key === 'Escape') { setSelectedProject(null); return }
      if (event.key !== 'Tab' || !modal) return
      const focusable = Array.from(modal.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'))
      if (!focusable.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', handleKeydown)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKeydown)
      document.body.style.overflow = ''
      background.forEach(element => { element.inert = false })
      if (trigger instanceof HTMLElement) trigger.focus()
    }
  }, [selectedProject])

  useEffect(() => {
    document.documentElement.lang = language
    localStorage.setItem('rotha-language', language)
    document.title = language === 'km' ? 'យ៉ន រដ្ឋា — អ្នកអភិវឌ្ឍន៍គេហទំព័រ និងនិស្សិតវិទ្យាសាស្ត្រកុំព្យូទ័រ' : 'YORN ROTHA — Web Developer & Computer Science Student'
  }, [language])

  const closeMenu = () => setMenuOpen(false)
  const socialItems = [
    { name: 'GitHub', href: personal.github, icon: Github },
    { name: 'Facebook', href: personal.facebook, icon: Facebook },
    { name: 'Telegram', href: personal.telegram, icon: ArrowUpRight },
  ]
  const handleSubmit = event => {
    event.preventDefault()
    if (!form.name.trim() || !/^\S+@\S+\.\S+$/.test(form.email) || !form.subject.trim() || !form.message.trim()) { setFormError(t.contact.invalid); return }
    setFormError(personal.email ? t.contact.opening : t.contact.noEmail)
    if (personal.email) window.location.href = `mailto:${personal.email}?subject=${encodeURIComponent(form.subject)}&body=${encodeURIComponent(`From: ${form.name} (${form.email})\n\n${form.message}`)}`
  }
  const selectedDetails = selectedProject ? (language === 'km' ? selectedProject.detailSections : selectedProject.detailSectionsEn || selectedProject.detailSections) : null
  const selectedTitle = selectedProject ? (language === 'km' ? selectedProject.titleKm || selectedProject.title : selectedProject.title) : ''

  return <div className="site-shell">
    <div className="grain" aria-hidden="true" />
    <header className="nav-wrap"><nav className="navbar" aria-label={language === 'km' ? 'ម៉ឺនុយរុករក' : 'Main navigation'}>
      <a className="brand" href="#home" onClick={closeMenu}><img className="brand-mark" src="/image/logo.png" alt="Rotha Yorn logo" /><span>rotha<span className="brand-dot">.</span></span></a>
      <div className="nav-links">{navItems.map(([, id], index) => <a key={id} className={active === id ? 'active' : ''} href={`#${id}`}>{t.nav[index]}</a>)}</div>
      <div className="nav-actions"><button className="language-toggle" onClick={() => setLanguage(language === 'en' ? 'km' : 'en')} aria-label={language === 'en' ? 'ប្ដូរទៅភាសាខ្មែរ' : 'Switch to English'}>{t.language}</button><ThemeToggle language={language} /><a className="nav-cta" href="#contact">{t.talk} <ArrowUpRight size={14} /></a><button className="menu-toggle" aria-label={menuOpen ? t.closeMenu : t.openMenu} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button></div>
    </nav>
    <AnimatePresence>{menuOpen && <motion.div className="mobile-menu" initial={reduceMotion ? false : { opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.22 }}>{navItems.map(([, id], index) => <a key={id} href={`#${id}`} onClick={closeMenu}>{t.nav[index]}<ArrowUpRight size={15} /></a>)}</motion.div>}</AnimatePresence></header>

    <main>
      <section className="hero section-wrap" id="home">
        <div className="hero-copy">
          <motion.div initial={reduceMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="availability"><span className="availability-dot" />{language === 'km' ? t.availability : personal.availability}<span className="availability-location">· {language === 'km' ? t.location : personal.location}</span></motion.div>
          <motion.p className="hero-kicker" initial={reduceMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>{t.greeting}</motion.p>
          <motion.div initial={reduceMotion ? false : { opacity: 0, y: 25 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.16, duration: 0.65 }}><WritingHeadline language={language} lines={t.headline} /></motion.div>
          <motion.p className="hero-description" initial={reduceMotion ? false : { opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.28 }}>{t.heroDescription}</motion.p>
          <motion.div className="hero-buttons" initial={reduceMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}><a className="button button-dark" href="#projects">{t.explore} <ArrowDownRight size={16} /></a>{personal.cv ? <a className="button button-quiet" href={personal.cv} download>{t.download} <ArrowDown size={15} /></a> : <span className="button button-quiet cv-unavailable" title={language === 'km' ? 'សូមដាក់ CV នៅ public/Yorn-Rotha-CV.pdf និងកំណត់ផ្លូវឯកសារនៅ src/data.js' : 'Add your CV to public/cv.pdf and set the path in src/data.js'}>{t.cvSoon} <ArrowDown size={15} /></span>}</motion.div>
          <motion.div className="hero-socials" initial={reduceMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.48 }}><span>{t.findMe}</span>{socialItems.map(({ name, href, icon: Icon }) => href ? <a key={name} href={href} target="_blank" rel="noreferrer" aria-label={name}><Icon size={16} /></a> : <span className="social-placeholder" key={name} title={`${name} link can be added in src/data.js`}><Icon size={16} /></span>)}</motion.div>
        </div>
        <motion.div className="hero-art" initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, delay: 0.2 }}>
          <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" /><div className="art-sun" />
          <div className="art-portrait"><div className="portrait-top"><span>{t.portraitTop}</span></div><img className="profile-photo" src={personal.profileImage} alt={language === 'km' ? 'រូបថតរបស់ យ៉ន រដ្ឋា' : 'Portrait of Rotha Yorn'} fetchPriority="high" decoding="async" onError={event => event.currentTarget.remove()} /><div className="portrait-monogram">R<span>.</span></div><div className="portrait-bottom"><span>ROTHA YORN</span><span>{t.portraitBottom}</span></div></div>
          <div className="art-caption"><span className="caption-marker">01 / 06</span><span>{t.heroCaption}</span></div><div className="floating-note note-code"><Code2 className="note-spark" size={21} strokeWidth={1.7} aria-hidden="true" /><span>{language === 'km' ? <>បង្កើតដោយ<br />យកចិត្តទុកដាក់</> : <>made with<br />intention</>}</span></div><div className="floating-note note-location"><span className="location-dot" /><span>{language === 'km' ? <>ទីតាំង<br /><b><img className="cambodia-flag" src="/image/cambodia-flag.jpg" alt="ទង់ជាតិកម្ពុជា" /> កម្ពុជា</b></> : <>BASED IN<br /><b><img className="cambodia-flag" src="/image/cambodia-flag.jpg" alt="Flag of Cambodia" /> CAMBODIA</b></>}</span></div>
        </motion.div>
        <a href="#about" className="scroll-hint"><span>{t.scroll}</span><span className="scroll-line" /></a>
        <span className="hero-index">{t.portfolio}</span>
      </section>

      <section className="about section-wrap section-pad" id="about"><SectionTitle eyebrow={t.about.eyebrow} title={<>{t.about.title[0]}<br />{t.about.title[1]} <em>{t.about.title[2]}</em></>} note={t.about.note}/><div className="about-grid"><motion.div className="about-visual" variants={reveal} initial="hidden" whileInView="show" viewport={{ once: true }}><div className={`about-card${workspaceState === 'ready' ? ' has-photo' : ''}`}>{workspaceState !== 'missing' && <img className="about-photo" src={personal.workspaceImage} alt={language === 'km' ? 'តុធ្វើការរបស់ យ៉ន រដ្ឋា' : 'Rotha Yorn’s workspace'} loading="lazy" decoding="async" onLoad={() => setWorkspaceState('ready')} onError={() => setWorkspaceState('missing')} />}<span className="about-photo-tint" aria-hidden="true" />{workspaceState !== 'ready' && <span className="about-big-r">R<span>.</span></span>}<span className="about-photo-label">{language === 'km' ? 'តុធ្វើការ · ភ្នំពេញ' : 'MY DESK · PHNOM PENH'}</span><div className="about-card-footer"><span>{language === 'km' ? 'រៀនជានិច្ច' : 'ALWAYS LEARNING'}</span><Code2 size={15} strokeWidth={1.7} aria-hidden="true" /></div></div><span className="visual-side-label">{language === 'km' ? 'កំណត់ចំណាំពីរដ្ឋា ↗' : 'A NOTE FROM ROTHA ↗'}</span></motion.div><motion.div className="about-copy" variants={reveal} initial="hidden" whileInView="show" viewport={{ once: true }}><span className="small-label">{t.about.story}</span><p className="about-lead">{t.about.lead}</p><p>{language === 'km' ? t.about.bio : personal.bio}</p><p>{t.about.extra}</p><div className="about-facts"><div><span>01</span><b>{t.about.facts[0]}</b><small>{t.about.facts[2]}</small></div><div><span>02</span><b>{t.about.facts[1]}</b><small>{t.about.facts[3]}</small></div></div><a href="#contact" className="text-link">{t.about.link} <ArrowUpRight size={15} /></a></motion.div></div></section>

      <section className="skills section-wrap section-pad" id="skills"><SectionTitle eyebrow={t.skills.eyebrow} title={<>{t.skills.title[0]}<br /><em>{t.skills.title[1]}</em></>} note={t.skills.note}/><div className="skills-grid">{skills.map((group, i) => <motion.article className="skill-card" key={group.category} variants={reveal} initial="hidden" whileInView="show" viewport={{ once: true }} transition={{ delay: i * 0.07 }}><div className="skill-card-top"><span className="skill-count">0{i + 1}</span><span className="skill-level">{t.skills.level}</span></div><h3>{t.skills.groups[i]}</h3><div className="skill-tags">{group.items.map(item => <span key={item}>{item}</span>)}</div></motion.article>)}</div><p className="skills-footnote"><span><Code2 size={15} strokeWidth={1.7} aria-hidden="true" /></span> {t.skills.footnote}</p></section>

      <section className="projects section-wrap section-pad" id="projects"><SectionTitle eyebrow={t.projects.eyebrow} title={<>{t.projects.title[0]}<br /><em>{t.projects.title[1]}</em></>} note={t.projects.note}/><div className="project-list">{projects.map((project, i) => { const projectType = language === 'km' ? project.typeKm || t.projects.types[i] : project.type; const projectDescription = language === 'km' ? project.descriptionKm || t.projects.descriptions[i] : project.description; const projectStatus = language === 'km' ? project.statusKm || t.projects.statuses[i] : project.status; const projectTitle = language === 'km' ? project.titleKm || project.title : project.title; return <motion.article className={`project-card project-${project.accent}`} key={project.number} variants={reveal} initial="hidden" whileInView="show" viewport={{ once: true }}><div className={`project-visual${project.image ? ' has-image' : ''}`}>{project.image && <img className="project-image" src={project.image} alt={language === 'km' ? `រូបភាពគម្រោង ${projectTitle}` : `${projectTitle} project screenshot`} loading="lazy" decoding="async" onError={event => { event.currentTarget.remove(); event.currentTarget.parentElement.classList.remove('has-image') }} />}<div className="project-visual-meta"><span>{projectType}</span><span>{language === 'km' ? 'គម្រោង' : 'PROJECT'} / {project.number}</span></div><div className="project-visual-center"><div className="project-shape shape-a" /><div className="project-shape shape-b" /><span className="project-initials">{project.initials}</span></div><span className="project-visual-word">{projectTitle}</span>{project.url ? <a href={project.url} target="_blank" rel="noreferrer" aria-label={`${t.projects.openProject}: ${projectTitle}`} className="project-open"><ArrowUpRight size={19} /></a> : <button type="button" aria-label={`${language === 'km' ? 'មើលព័ត៌មានគម្រោង' : 'View project details'}: ${projectTitle}`} className="project-open" onClick={() => setSelectedProject(project)}><ArrowUpRight size={19} /></button>}</div><div className="project-info"><div className="project-info-head"><div><span className="project-number">{project.number} — {projectType}</span><h3>{projectTitle}</h3></div><span className="status-pill"><i />{projectStatus}</span></div><p>{projectDescription}</p><div className="project-tags">{project.stack.map(tag => <span key={tag}>{tag}</span>)}</div><div className="project-actions"><button type="button" className="project-action project-details-button" onClick={() => setSelectedProject(project)}>{language === 'km' ? 'មើលព័ត៌មានគម្រោង' : 'View project'} <ArrowUpRight size={14} /></button>{project.repo && <a className="project-action project-source" href={project.repo} target="_blank" rel="noreferrer"><Github size={13} /> {t.projects.sourceCode}</a>}</div></div></motion.article> })}</div></section>

      <section className="education section-wrap section-pad" id="education"><SectionTitle eyebrow={t.education.eyebrow} title={<>{t.education.title[0]}<br /><em>{t.education.title[1]}</em></>} note={t.education.note}/><div className="education-list">{education.map((item, i) => <motion.article key={item.institution} className="education-item" variants={reveal} initial="hidden" whileInView="show" viewport={{ once: true }}><span className="education-index">0{i + 1}</span><span className="education-period">{language === 'km' && i === 0 ? t.education.current : item.period}</span><div className="education-main"><h3>{item.institution}</h3><p>{t.education.program[i]}</p></div><span className={`education-badge ${i === 0 ? 'current' : ''}`}>{i === 0 ? t.education.current : t.education.completed}</span><ArrowUpRight className="education-arrow" size={17} /></motion.article>)}</div></section>

      <section className="services section-wrap section-pad" id="services"><SectionTitle eyebrow={t.services.eyebrow} title={<>{t.services.title[0]}<br /><em>{t.services.title[1]}</em></>} note={t.services.note}/><div className="services-grid">{services.map((service, i) => <motion.article key={service.title} className="service-card" variants={reveal} initial="hidden" whileInView="show" viewport={{ once: true }} transition={{ delay: i * 0.05 }}><span className="service-icon">{service.icon}</span><span className="service-index">0{i + 1}</span><h3>{t.services.titles[i]}</h3><p>{t.services.items[i]}</p><ArrowUpRight className="service-arrow" size={16} /></motion.article>)}</div></section>

      <section className="contact section-wrap section-pad" id="contact"><div className="contact-panel"><div className="contact-intro"><span className="eyebrow">{t.contact.eyebrow}</span><h2>{t.contact.title[0]}<br />{t.contact.title[1]} <em>{t.contact.title[2]}</em></h2><p>{t.contact.description}</p><div className="contact-detail"><span className="contact-detail-icon"><Mail size={17} /></span><span><small>{t.contact.emailLabel}</small><b>{personal.email || t.contact.emailMissing}</b></span></div><div className="contact-socials">{socialItems.map(({ name, href, icon: Icon }, i) => href ? <a href={href} target="_blank" rel="noreferrer" key={name}>{t.contact.socials[i]}<ArrowUpRight size={13} /></a> : null)}</div></div><form className="contact-form" onSubmit={handleSubmit} noValidate><div className="form-heading"><span>{t.contact.formTitle}</span><span>{t.contact.required}</span></div><label>{t.contact.name}<input name="name" placeholder={t.contact.namePlaceholder} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} autoComplete="name" /></label><div className="form-row"><label>{t.contact.email}<input type="email" name="email" placeholder={t.contact.emailPlaceholder} value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} autoComplete="email" /></label><label>{t.contact.subject}<input name="subject" placeholder={t.contact.subjectPlaceholder} value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} /></label></div><label>{t.contact.message}<textarea name="message" placeholder={t.contact.messagePlaceholder} rows="3" value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} /></label><div className="form-bottom"><p className={formError ? 'form-message' : 'form-hint'} aria-live="polite">{formError || t.contact.formHint}</p><button type="submit" className="button button-dark">{t.contact.send} <ArrowUpRight size={15} /></button></div></form></div></section>
    </main>

    <footer className="footer section-wrap"><a className="brand" href="#home"><img className="brand-mark" src="/image/logo.png" alt="Rotha Yorn logo" /><span>rotha<span className="brand-dot">.</span></span></a><span className="footer-note">{t.footer} <span><Code2 size={12} strokeWidth={1.7} aria-hidden="true" /></span></span><div className="footer-right"><span>© {new Date().getFullYear()} ROTHA YORN</span><a href="#home">{t.backTop} ↑</a></div></footer>
    <AnimatePresence>
      {selectedProject && <motion.div className="project-modal-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setSelectedProject(null) }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
        <motion.section className="project-modal" ref={modalRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="project-modal-title" initial={reduceMotion ? false : { opacity: 0, y: 18, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={reduceMotion ? undefined : { opacity: 0, y: 12, scale: .98 }}>
          <button type="button" className="project-modal-close" ref={closeButtonRef} onClick={() => setSelectedProject(null)} aria-label={language === 'km' ? 'បិទព័ត៌មានគម្រោង' : 'Close project details'}><X size={18} /></button>
          {selectedProject.image && <img className="project-modal-image" src={selectedProject.image} decoding="async" alt={language === 'km' ? `រូបភាពគម្រោង ${selectedTitle}` : `${selectedTitle} screenshot`} />}
          <div className="project-modal-content">
            <span className="eyebrow">{language === 'km' ? `គម្រោង ${selectedProject.number}` : `PROJECT ${selectedProject.number}`}</span>
            <h2 id="project-modal-title">{selectedTitle}</h2>
            <div className="project-modal-meta"><span>{language === 'km' ? selectedProject.typeKm || selectedProject.type : selectedProject.type}</span><span className="status-pill"><i />{language === 'km' ? selectedProject.statusKm || selectedProject.status : selectedProject.status}</span></div>
            {selectedDetails?.summaryTitle && <h3 className="project-modal-subheading">{selectedDetails.summaryTitle}</h3>}
            <p className="project-modal-description">{language === 'km' ? selectedProject.descriptionKm || selectedProject.description : selectedProject.description}</p>
            {selectedProject.details && <p className="project-modal-description">{language === 'km' ? selectedProject.detailsKm || selectedProject.details : selectedProject.details}</p>}
            {selectedDetails ? <div className="project-detail-sections">
              <section className="project-detail-section">
                <h3>{selectedDetails.technologiesTitle}</h3>
                <div className="project-detail-list">{selectedDetails.technologies.map(item => <article className="project-detail-item" key={item.name}><h4>{item.name}</h4><p>{item.description}</p></article>)}</div>
                {selectedDetails.architecture && <p className="project-detail-note">{selectedDetails.architecture}</p>}
              </section>
              <section className="project-detail-section">
                <h3>{selectedDetails.featuresTitle}</h3>
                <ol className="project-feature-list">{selectedDetails.features.map((item, index) => <li key={item.title}><span className="project-feature-number">{String(index + 1).padStart(2, '0')}</span><span><b>{item.title}</b><small>{item.description}</small></span></li>)}</ol>
              </section>
              {selectedDetails.technicalTitle && <section className="project-detail-section"><h3>{selectedDetails.technicalTitle}</h3><p className="project-detail-note">{selectedDetails.technical}</p></section>}
              <section className="project-detail-section project-presentation">
                <h3>{selectedDetails.presentationTitle}</h3>
                <blockquote>{selectedDetails.presentation}</blockquote>
              </section>
            </div> : <><h3>{language === 'km' ? 'បច្ចេកវិទ្យាដែលបានប្រើ' : 'Technology stack'}</h3><div className="project-tags">{selectedProject.stack.map(tag => <span key={tag}>{tag}</span>)}</div></>}
            {(selectedProject.url || selectedProject.repo) && <div className="project-modal-links">
              {selectedProject.url && <a className="button button-dark" href={selectedProject.url} target="_blank" rel="noreferrer">{t.projects.liveDemo} <ArrowUpRight size={15} /></a>}
              {selectedProject.repo && <a className="button button-quiet" href={selectedProject.repo} target="_blank" rel="noreferrer"><Github size={15} /> {t.projects.sourceCode}</a>}
            </div>}
          </div>
        </motion.section>
      </motion.div>}
    </AnimatePresence>
  </div>
}

export default App
