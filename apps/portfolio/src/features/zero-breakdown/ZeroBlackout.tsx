import { type FormEvent, useEffect, useState } from 'react';
import { ArrowRight, Building2, House, Menu, PlugZap, Store, Zap } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { Seo } from '@/components/common/SEO';
import { BorderTrail } from '@/components/ui/BorderTrail';
import {
  blackoutContactHints,
  blackoutContactOptions,
  blackoutFaqs,
  blackoutGuides,
  blackoutNavLinks,
  blackoutPath,
  blackoutProcess,
  blackoutSegments,
  blackoutServicesList,
  blackoutTrustPoints,
} from './zeroBlackoutContent';
import './zero-blackout.css';

const pageTitles: Record<string, [string, string]> = {
  '': [
    'Electricistas en Madrid para viviendas, comunidades y negocios',
    'Instalaciones eléctricas, cuadros, boletines CIE, cuartos de contadores y puntos de recarga VE con trato directo en Madrid.',
  ],
  viviendas: [
    'Electricista para viviendas y reformas en Madrid',
    'Renovación de cuadros eléctricos, averías domésticas, iluminación LED y boletines CIE para tu casa.',
  ],
  comunidades: [
    'Electricistas para comunidades de propietarios y cuartos de contadores',
    'Centralización y reforma de cuartos de contadores, iluminación LED con sensores y ahorro energético en fincas.',
  ],
  'cuarto-de-contadores': [
    'Renovación de cuarto de contadores y preinstalación de recarga',
    'Caso de demostración para una comunidad de Madrid: alcance, planificación, cortes y documentación.',
  ],
  'recarga-ve': [
    'Instalación de puntos de recarga para coche eléctrico',
    'Cargadores wallbox en garajes comunitarios y unifamiliares con balanceo dinámico y legalización ITC-BT-52.',
  ],
  empresas: [
    'Instalaciones eléctricas para comercios, oficinas y auditorías energéticas',
    'Cuadros trifásicos, alumbrado de emergencia, optimización de potencia y auditorías de consumo para negocios.',
  ],
  guias: [
    'Guías prácticas de electricidad y ahorro energético',
    'Consejos claros sobre cuadros eléctricos, boletines CIE, recarga de coche eléctrico y ahorro en comunidades.',
  ],
  contacto: [
    'Pedir presupuesto de electricidad en Madrid',
    'Solicita presupuesto o visita técnica para tu vivienda, comunidad de propietarios o negocio en Madrid.',
  ],
};

const meterCasePath = `${blackoutPath}/cuarto-de-contadores`;
const serviceIcons = { viviendas: House, comunidades: Building2, 'recarga-ve': PlugZap, empresas: Store };
const meterCasePhases = [
  ['Revisar la instalación', 'Inventario de suministros, estado del cuarto y recorrido disponible para las líneas.'],
  ['Acordar el calendario', 'El administrador recibe el alcance por partidas y el aviso de los cortes previstos. Se coordina con la distribuidora cuando hace falta.'],
  ['Entregar la documentación', 'Se actualiza el etiquetado y se entregan el esquema y los certificados que correspondan a la intervención.'],
];

function QuoteLink({
  service,
  label = 'Pedir presupuesto',
}: {
  service?: string;
  label?: string;
}) {
  const hash = service ? `#contacto-${service}` : '#contacto';
  return (
    <Link className="zb-button" to={`${blackoutPath}/contacto${hash}`}>
      {label} <ArrowRight size={17} aria-hidden="true" />
    </Link>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const current = pathname.replace(new RegExp(`^${blackoutPath}/?`), '');

  return (
    <header className="zb-header">
      <div className="zb-wrap zb-header-inner">
        <Link className="zb-brand" to={blackoutPath} viewTransition>
          <span className="zb-brand-mark" aria-hidden="true">
            <Zap size={16} strokeWidth={2.2} />
          </span>
          <span>ZeroBlackout</span>
        </Link>
        <button
          className="zb-menu-btn"
          type="button"
          aria-expanded={open}
          aria-controls="zb-nav"
          onClick={() => setOpen((value) => !value)}
        >
          <Menu size={18} aria-hidden="true" /> Menú
        </button>
        <nav
          id="zb-nav"
          className="zb-nav"
          data-open={open}
          aria-label="Navegación de ZeroBlackout"
        >
          {blackoutNavLinks.map(([slug, label]) => (
            <Link
              key={slug}
              to={slug ? `${blackoutPath}/${slug}` : blackoutPath}
              aria-current={current === slug ? 'page' : undefined}
              viewTransition
              onClick={() => setOpen(false)}
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

function PageIntro({
  eyebrow,
  title,
  text,
  service,
}: {
  eyebrow: string;
  title: string;
  text: string;
  service?: string;
}) {
  return (
    <section className="zb-page-intro zb-warm">
      <div className="zb-wrap">
        <p className="zb-eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p>{text}</p>
        {service && <QuoteLink service={service} />}
      </div>
    </section>
  );
}

function ContactForm({ initialService }: { initialService: string }) {
  const [service, setService] = useState(initialService);
  const [submitted, setSubmitted] = useState(false);
  const hint = blackoutContactHints[service] ?? blackoutContactHints.default;

  useEffect(() => {
    setService(initialService);
    setSubmitted(false);
  }, [initialService]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    event.currentTarget.reset();
    setService(initialService);
    setSubmitted(true);
  }

  return (
    <form
      className="zb-form"
      onSubmit={submit}
      onChange={() => setSubmitted(false)}
      aria-describedby="zb-demo-note"
    >
      <BorderTrail size={140} duration={5} color="#b45309" tailColor="#f59e0b" />
      <div className="zb-fields">
        <label>
          Nombre o comunidad
          <input name="nombre" autoComplete="off" maxLength={100} required />
        </label>
        <label>
          Tipo de cliente
          <select name="tipoCliente" defaultValue="">
            <option value="">Selecciona un perfil (opcional)</option>
            <option value="particular">Particular</option>
            <option value="comunidad">Comunidad o administración de fincas</option>
            <option value="empresa">Comercio o empresa</option>
          </select>
        </label>
        <label>
          Teléfono
          <input
            name="telefono"
            type="tel"
            autoComplete="off"
            pattern="[+]?[0-9][0-9 ]{7,18}"
            title="Introduce el teléfono con números, espacios y prefijo internacional si corresponde"
            required
          />
        </label>
        <label>
          Municipio o barrio
          <input name="municipio" autoComplete="off" maxLength={100} required />
        </label>
        <label>
          ¿Qué necesitas?
          <select
            id="zb-service"
            name="servicio"
            required
            value={service}
            onChange={(event) => setService(event.target.value)}
          >
            <option value="" disabled>
              Elige una opción
            </option>
            {blackoutContactOptions.map(([value, label]) => (
              <option value={value} key={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label>
        Detalles <span>(opcional)</span>
        <textarea
          name="mensaje"
          autoComplete="off"
          rows={3}
          maxLength={800}
          aria-describedby="zb-message-hint"
        />
      </label>
      <p className="zb-form-hint" id="zb-message-hint" aria-live="polite">
        {hint}
      </p>
      <p className="zb-demo-note" id="zb-demo-note">
        Formulario de demostración. Usa datos de ejemplo. El envío se simula.
      </p>
      <button className="zb-button" type="submit">
        Simular solicitud <ArrowRight size={17} aria-hidden="true" />
      </button>
      <div role="status">
        {submitted && (
          <div className="zb-confirmation">
            <p>Solicitud simulada. No se ha enviado ni guardado ningún dato.</p>
            <p>
              En un encargo real revisaríamos el caso, confirmaríamos disponibilidad en Madrid y te daríamos presupuesto cerrado por partidas.
            </p>
          </div>
        )}
      </div>
    </form>
  );
}

function Contact({ dedicated = false }: { dedicated?: boolean }) {
  const { hash } = useLocation();
  const initialService = hash.startsWith('#contacto-')
    ? hash.slice('#contacto-'.length)
    : '';
  const Title = dedicated ? 'h1' : 'h2';

  return (
    <section
      className={dedicated ? 'zb-section zb-contact-page' : 'zb-section zb-slate-band'}
      id="contacto"
      aria-labelledby="zb-contact-title"
    >
      <div className="zb-wrap zb-contact-grid">
        <div>
          <p className="zb-eyebrow">Presupuesto sin compromiso</p>
          <Title id="zb-contact-title">{dedicated ? 'Solicita presupuesto o asistencia técnica' : 'Cuéntanos qué necesitas revisar'}</Title>
          <p>
            Te atendemos directamente sin centralitas: revisamos si necesitas
            una reparación puntual, actualizar tu cuadro eléctrico, reformar el
            cuarto de contadores o instalar un punto de recarga.
          </p>
          <p>
            Cobertura en Madrid capital, corredor del Henares, zona norte y
            sur de la Comunidad de Madrid.
          </p>
          {dedicated && (
            <aside className="zb-contact-aside" aria-labelledby="zb-contact-aside">
              <Zap size={24} aria-hidden="true" />
              <h2 id="zb-contact-aside">¿Sin luz o con cortes frecuentes?</h2>
              <p>Selecciona «Avería eléctrica» y describe si el problema afecta a toda la vivienda, a una estancia o a zonas comunes.</p>
              <Link
                className="zb-text-link"
                to="#contacto-averia"
                onClick={() => document.getElementById('zb-service')?.focus()}
              >
                Seleccionar avería <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </aside>
          )}
        </div>
        <ContactForm initialService={initialService} />
      </div>
    </section>
  );
}

function Home() {
  return (
    <>
      <section className="zb-section zb-hero">
        <img
          className="zb-hero-image"
          src="/images/zero-breakdown/zeroblackout-panel.webp"
          alt=""
          width="1200"
          height="800"
          fetchPriority="high"
        />
        <div className="zb-wrap zb-hero-content">
          <h1>ZeroBlackout</h1>
          <div className="zb-hero-grid">
            <div>
              <h2>Instalaciones eléctricas en Madrid</h2>
              <p>
                Averías, reformas y puntos de recarga para viviendas, comunidades
                y comercios. Presupuesto por partidas y trato directo.
              </p>
              <div className="zb-hero-actions">
                <QuoteLink label="Pedir presupuesto" />
                <a className="zb-text-link" href="#servicios">
                  Ver servicios <ArrowRight size={16} aria-hidden="true" />
                </a>
              </div>
            </div>
            <aside className="zb-hero-aside">
              <span className="zb-hero-mark" aria-hidden="true">
                <Zap size={23} />
              </span>
              <h3>¿Qué puedes pedir?</h3>
              <p>Desde una revisión del cuadro hasta la renovación del cuarto de contadores o la instalación de un cargador.</p>
              <Link className="zb-text-link" to={meterCasePath} viewTransition>
                Ver un caso de comunidad <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </aside>
          </div>
        </div>
      </section>

      <section className="zb-section zb-warm" id="servicios">
        <div className="zb-wrap">
          <p className="zb-eyebrow">¿En qué podemos ayudarte?</p>
          <h2>Soluciones reales para cada tipo de instalación</h2>
          <div className="zb-segment-grid">
            {blackoutSegments.map((item) => {
              const Icon = serviceIcons[item.id];
              return (
                <article className="zb-segment-card" key={item.id}>
                  <div>
                    <Icon className="zb-service-icon" size={27} aria-hidden="true" />
                    <p className="zb-eyebrow">{item.eyebrow}</p>
                    <h3>{item.title}</h3>
                    <p>{item.summary}</p>
                  </div>
                  <Link className="zb-text-link" to={item.to} viewTransition>
                    {item.cta} <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="zb-section">
        <div className="zb-wrap zb-two-col">
          <div>
            <p className="zb-eyebrow">Caso de demostración</p>
            <h2>Renovación de contadores y preparación para recarga eléctrica</h2>
            <p>Qué se revisa en la visita, cómo se reparten los costes y cómo se programan los cortes con los vecinos.</p>
            <Link className="zb-button" to={meterCasePath} viewTransition>
              Ver alcance y fases <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
          <div className="zb-media-frame">
            <img src="/images/zero-breakdown/zeroblackout-ev.webp" alt="Punto de recarga en una plaza de garaje" width="1200" height="800" loading="lazy" decoding="async" />
          </div>
        </div>
      </section>

      <section className="zb-section zb-slate-band">
        <div className="zb-wrap">
          <p className="zb-eyebrow">Cómo trabajamos</p>
          <h2>Sin tecnicismos innecesarios ni facturas opacas</h2>
          <div className="zb-three-col">
            {blackoutProcess.map(([num, title, body]) => (
              <article key={num}>
                <span className="zb-step-num">{num}</span>
                <h3>{title}</h3>
                <p>{body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="zb-section">
        <div className="zb-wrap zb-two-col">
          <div className="zb-media-frame">
            <img
              src="/images/zero-breakdown/zeroblackout-ev.webp"
              alt="Electricistas instalando un punto de recarga wallbox para coche eléctrico en un garaje"
              width="1200"
              height="800"
              loading="lazy"
            />
          </div>
          <div>
            <p className="zb-eyebrow">Calidad, PRL y certificaciones</p>
            <h2>Material homologado y trabajo certificado</h2>
            <p>
              Utilizamos aparamenta eléctrica y cableado libre de halógenos de
              primeras marcas para garantizar seguridad a largo plazo. Cada
              trabajo se entrega comprobado y con su documentación en regla.
            </p>
            <div className="zb-service-catalog">
              {blackoutTrustPoints.map(([title, body]) => (
                <article key={title}>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="zb-section zb-warm">
        <div className="zb-wrap">
          <p className="zb-eyebrow">Servicios habituales</p>
          <h2>Lo que más nos piden en Madrid</h2>
          <div className="zb-service-catalog">
            {blackoutServicesList.map(([title, body]) => (
              <article key={title}>
                <h3>{title}</h3>
                <p>{body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="zb-section">
        <div className="zb-wrap">
          <p className="zb-eyebrow">Preguntas frecuentes</p>
          <h2>Dudas comunes antes de llamar</h2>
          <div className="zb-faq-list">
            {blackoutFaqs.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <Contact />
    </>
  );
}

function MeterCasePage() {
  return (
    <>
      <PageIntro
        eyebrow="Caso de demostración · Comunidad de propietarios"
        title="Renovación de cuarto de contadores y preinstalación de recarga"
        text="El supuesto parte de una centralización antigua y un garaje donde varios vecinos quieren instalar cargadores. La comunidad puede organizar ambas necesidades por fases."
        service="comunidad"
      />
      <section className="zb-section">
        <div className="zb-wrap zb-two-col">
          <div>
            <h2>Alcance de la intervención</h2>
            <p>La visita técnica define qué elementos de la centralización se sustituyen y cuáles se pueden conservar. En paralelo, se estudia el recorrido común hacia las plazas y el espacio disponible para futuras ampliaciones.</p>
            <p>El presupuesto distingue la obra común de los cargadores individuales. Así la comunidad puede aprobar la infraestructura y cada vecino decidir cuándo instala su punto.</p>
          </div>
          <div className="zb-media-frame">
            <img src="/images/zero-breakdown/zeroblackout-ev.webp" alt="Instalación de un punto de recarga en un garaje" width="1200" height="800" loading="lazy" decoding="async" />
          </div>
        </div>
      </section>
      <section className="zb-section zb-slate-band">
        <div className="zb-wrap">
          <h2>Cómo se organiza la obra con los vecinos</h2>
          <div className="zb-three-col">
            {meterCasePhases.map(([title, detail], index) => (
              <article key={title}>
                <span className="zb-step-num" aria-hidden="true">0{index + 1}</span>
                <h3>{title}</h3>
                <p>{detail}</p>
              </article>
            ))}
          </div>
          <Link className="zb-text-link" to={`${blackoutPath}/recarga-ve`} viewTransition>
            Ver opciones de recarga <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </section>
      <Contact />
    </>
  );
}

function ViviendasPage() {
  return (
    <>
      <PageIntro
        eyebrow="Viviendas y reformas"
        title="Electricista para tu casa o reforma en Madrid"
        text="Desde cambiar un cuadro antiguo que hace saltar el diferencial hasta renovar toda la instalación en una reforma integral y emitir el boletín CIE."
        service="vivienda"
      />
      <section className="zb-section">
        <div className="zb-wrap zb-two-col">
          <div>
            <h2>Seguridad en el cuadro y en cada enchufe</h2>
            <p>
              Muchas viviendas siguen con instalaciones sin toma de tierra,
              sin protector contra sobretensiones o con circuitos sobrecargados
              por vitrocerámicas y aire acondicionado.
            </p>
            <p>
              Revisamos el estado real de tu cuadro y te proponemos solo lo que
              necesitas para vivir tranquilo y proteger tus electrodomésticos.
            </p>
            <QuoteLink service="vivienda" label="Consultar reforma o avería" />
          </div>
          <div className="zb-media-frame">
            <img
              src="/images/zero-breakdown/zeroblackout-panel.webp"
              alt="Revisión de cuadro eléctrico en vivienda"
              width="1200"
              height="800"
              loading="lazy"
            />
          </div>
        </div>
      </section>
      <Contact />
    </>
  );
}

function ComunidadesPage() {
  return (
    <>
      <PageIntro
        eyebrow="Comunidades de propietarios"
        title="Cuartos de contadores, portales y ahorro energético"
        text="Ayudamos a comunidades y administradores de fincas a renovar cuartos de contadores antiguos, evitar cortes y bajar el gasto eléctrico en zonas comunes."
        service="comunidad"
      />
      <section className="zb-section">
        <div className="zb-wrap zb-service-catalog">
          <article>
            <h3>Renovación de cuartos de contadores</h3>
            <p>
              Sustitución de módulos antiguos, embarrados, fusibles y
              derivaciones individuales conforme a normativa vigente y
              requisitos de la distribuidora.
            </p>
          </article>
          <article>
            <h3>Iluminación LED y detectores</h3>
            <p>
              Cambio a luminarias LED sectorizadas con sensores de presencia en
              escaleras, portales y garajes para eliminar consumos innecesarios.
            </p>
          </article>
          <article>
            <h3>Mantenimiento sin sorpresas</h3>
            <p>
              Revisión de alumbrado de emergencia, automáticos de escalera,
              porteros y pequeños avisos diarios de la finca.
            </p>
          </article>
          <article>
            <h3>Ajuste de potencia contratada</h3>
            <p>
              Analizamos las facturas de la comunidad para comprobar si pagáis
              potencia de más y optimizar el término fijo.
            </p>
          </article>
        </div>
      </section>
      <Contact />
    </>
  );
}

function RecargaVePage() {
  return (
    <>
      <PageIntro
        eyebrow="Movilidad eléctrica · ITC-BT-52"
        title="Puntos de recarga para coche eléctrico en garajes y viviendas"
        text="Instalamos cargadores wallbox en plazas de garaje comunitarias y chalets, con cableado libre de halógenos, protecciones dedicadas y boletín oficial."
        service="recarga"
      />
      <section className="zb-section">
        <div className="zb-wrap zb-two-col">
          <div className="zb-media-frame">
            <img
              src="/images/zero-breakdown/zeroblackout-ev.webp"
              alt="Instalación de punto de recarga para coche eléctrico"
              width="1200"
              height="800"
              loading="lazy"
            />
          </div>
          <div>
            <h2>Carga segura sin subir potencia contratada</h2>
            <p>
              Estudiamos el recorrido más limpio desde tu contador o cuadro de
              vivienda e incorporamos control dinámico de potencia para que el
              cargador aproveche la energía disponible sin que salte el
              limitador.
            </p>
            <p>
              Entregamos el certificado eléctrico (CIE) necesario para
              legalizar la instalación y optar a ayudas vigentes.
            </p>
            <QuoteLink service="recarga" label="Solicitar estudio de garaje" />
          </div>
        </div>
      </section>
      <Contact />
    </>
  );
}

function EmpresasPage() {
  return (
    <>
      <PageIntro
        eyebrow="Comercios, oficinas y colectividades"
        title="Instalaciones eléctricas para negocios y auditorías energéticas"
        text="Mantenimiento, iluminación comercial, cuadros trifásicos, alumbrado de emergencia y estudios de ahorro energético para pymes, locales y organismos."
        service="comercio"
      />
      <section className="zb-section">
        <div className="zb-wrap zb-service-catalog">
          <article>
            <h3>Cuadros trifásicos y líneas dedicadas</h3>
            <p>
              Adaptación eléctrica para maquinaria, climatización, cocinas o
              puestos informáticos con protecciones selectivas y rearmables.
            </p>
          </article>
          <article>
            <h3>Iluminación comercial y de emergencia</h3>
            <p>
              Mejora lumínica de escaparates, oficinas y almacenes junto con
              alumbrado de emergencia homologado para inspecciones.
            </p>
          </article>
          <article>
            <h3>Auditorías energéticas</h3>
            <p>
              Medición real de consumos, detección de penalizaciones por energía
              reactiva y recomendaciones prácticas de amortización rápida.
            </p>
          </article>
          <article>
            <h3>Certificados e inspecciones OCA</h3>
            <p>
              Subsanación de defectos y preparación técnica para locales de
              pública concurrencia, oficinas y centros educativos.
            </p>
          </article>
        </div>
      </section>
      <Contact />
    </>
  );
}

function GuideIndex() {
  return (
    <>
      <PageIntro
        eyebrow="Blog y guías"
        title="Consejos prácticos sobre electricidad en casa y en tu comunidad"
        text="Explicaciones claras para saber cuándo renovar un cuadro, qué exige un punto de recarga o cómo bajar la factura de la luz."
      />
      <section className="zb-section">
        <div className="zb-wrap zb-guide-list">
          {blackoutGuides.map((guide) => (
            <article className="zb-guide-card" key={guide.id}>
              <h2>
                <Link to={`${blackoutPath}/guias/${guide.id}`} viewTransition>
                  {guide.title}
                </Link>
              </h2>
              <p>{guide.intro}</p>
            </article>
          ))}
        </div>
      </section>
      <Contact />
    </>
  );
}

function Footer() {
  return (
    <footer className="zb-footer">
      <div className="zb-wrap zb-footer-inner">
        <div>
          <strong>ZeroBlackout</strong>
          <p>Demo de electricistas para autónomos y pymes de ZeroCode DevOps.</p>
        </div>
        <nav aria-label="Enlaces del pie">
          <Link to="/proyectos/zero-breakdown">Demo general</Link>
          <Link to="/politica-de-privacidad">Privacidad</Link>
          <Link to="/politica-de-cookies">Cookies</Link>
        </nav>
      </div>
    </footer>
  );
}

export default function ZeroBlackout() {
  const { pathname } = useLocation();
  const route = pathname
    .replace(new RegExp(`^${blackoutPath}/?`), '')
    .replace(/\/$/, '');
  const guide = blackoutGuides.find(({ id }) => route === `guias/${id}`);
  const metadata = guide
    ? [guide.title, guide.intro]
    : pageTitles[route];

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);

  let page;
  switch (route) {
    case '':
      page = <Home />;
      break;
    case 'viviendas':
      page = <ViviendasPage />;
      break;
    case 'comunidades':
      page = <ComunidadesPage />;
      break;
    case 'cuarto-de-contadores':
      page = <MeterCasePage />;
      break;
    case 'recarga-ve':
      page = <RecargaVePage />;
      break;
    case 'empresas':
      page = <EmpresasPage />;
      break;
    case 'guias':
      page = <GuideIndex />;
      break;
    case 'contacto':
      page = <Contact dedicated />;
      break;
    default:
      page = guide ? (
        <>
          <PageIntro
            eyebrow="Guía práctica"
            title={guide.title}
            text={guide.intro}
          />
          <section className="zb-section">
            <div className="zb-wrap zb-service-catalog">
              {guide.sections.map(([title, body]) => (
                <article key={title}>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </article>
              ))}
            </div>
            <div className="zb-wrap" style={{ marginTop: '2rem' }}>
              <Link
                className="zb-text-link"
                to={`${blackoutPath}/${guide.service}`}
                viewTransition
              >
                Ver servicio relacionado <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </section>
          <Contact />
        </>
      ) : (
        <PageIntro
          eyebrow="404"
          title="Página de ZeroBlackout no encontrada"
          text="Puedes volver al inicio para consultar los servicios de electricidad y pedir presupuesto."
        />
      );
  }

  return (
    <div className="zb">
      <Seo
        title={`${metadata?.[0] ?? 'Página no encontrada'} | ZeroBlackout`}
        description={
          metadata?.[1] ??
          'Demo de electricistas para viviendas, comunidades y negocios.'
        }
        url={`https://zerocode-devops.com${pathname}`}
        image="https://zerocode-devops.com/images/zero-breakdown/zeroblackout-panel.webp"
      />
      <a className="zb-skip" href="#zb-main">
        Ir al contenido
      </a>
      <Header />
      <main id="zb-main" tabIndex={-1}>
        {page}
      </main>
      <Footer />
    </div>
  );
}
