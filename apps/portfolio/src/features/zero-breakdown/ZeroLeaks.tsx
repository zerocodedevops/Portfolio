import { useLayoutEffect, useState, type FormEvent } from 'react';
import { ArrowDown, ArrowRight, Droplet, Menu, X } from 'lucide-react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { Seo } from '@/components/common/SEO';
import { RippleSurface } from './RippleSurface';
import './zero-leaks.css';

const leaksPath = '/proyectos/zero-breakdown/fontaneria';
const imageDirectory = '/images/zero-breakdown';
const description = 'Demo de fontanería en Madrid para viviendas, comunidades y negocios. Fugas, desatascos, sanitarios, termos e instalaciones de agua.';

const services = [
  { id: 'fugas', title: 'Fugas de agua', text: 'Localización del origen de la pérdida en tuberías, uniones y llaves de paso. La visita permite definir si basta una reparación puntual o hay que sustituir un tramo.' },
  { id: 'desatascos', title: 'Desatascos', text: 'Fregaderos, duchas y desagües lentos. Distinguimos un atasco del aparato de un problema en la bajante antes de elegir cómo intervenir.' },
  { id: 'sanitarios', title: 'Grifos, cisternas y sanitarios', text: 'Goteos, cisternas que no dejan de cargar y sustitución de grifería, mecanismos e inodoros.' },
  { id: 'termos', title: 'Termos eléctricos', text: 'Revisión o sustitución del equipo. Valoramos capacidad, espacio y conexiones antes de preparar el presupuesto.' },
  { id: 'reformas', title: 'Instalaciones para baños y cocinas', text: 'Cambio de tomas, renovación de tuberías y adaptación de desagües cuando cambia la distribución o se reforma la estancia.' },
  { id: 'comunidades', title: 'Redes de agua y bajantes', text: 'Diagnóstico de problemas compartidos, renovación por tramos y coordinación con la administración de la finca.' },
] as const;

const questions = [
  ['¿Qué datos ayudan a valorar una avería?', 'Indica el municipio, dónde se manifiesta el problema y desde cuándo ocurre. Si afecta a más de una vivienda o estancia, menciónalo para orientar la visita.'],
  ['¿Una mancha de humedad siempre indica una fuga?', 'Puede tener distintas causas. Lo primero es comprobar dónde aparece y en qué condiciones, por ejemplo tras usar la ducha o cuando ha llovido.'],
  ['¿Qué debería incluir el presupuesto?', 'El alcance del trabajo, los materiales, la mano de obra y, si procede, el acceso a la avería y la reposición de acabados. Así puedes revisar qué se ha contemplado.'],
  ['¿También se puede pedir presupuesto para una comunidad?', 'Sí. Indica qué zonas están afectadas y si hay viviendas o locales implicados. Con esos datos se puede coordinar una visita con la persona que administra la finca.'],
];

const navigation = [
  ['servicios', 'Servicios'],
  ['comunidades', 'Comunidades'],
  ['preguntas', 'Preguntas'],
] as const;

function RequestLink({ children, service, variant = 'primary' }: {
  children: string;
  service?: string;
  variant?: 'primary' | 'light' | 'text';
}) {
  const search = service ? `?servicio=${service}` : '';
  return (
    <Link className={`zl-button zl-button--${variant}`} to={`${leaksPath}${search}#contacto`} state={{ focusQuote: true }}>
      {children} <ArrowRight size={18} aria-hidden="true" />
    </Link>
  );
}

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="zl-header">
      <div className="zl-wrap zl-header-inner">
        <Link className="zl-brand" to={leaksPath} onClick={() => setMenuOpen(false)}>
          <span className="zl-mark"><Droplet size={20} aria-hidden="true" /></span>
          ZeroLeaks
        </Link>
        <nav id="zl-nav" className="zl-nav" data-open={menuOpen} aria-label="Navegación de ZeroLeaks">
          {navigation.map(([id, label]) => (
            <a key={id} href={`#${id}`} onClick={() => setMenuOpen(false)}>{label}</a>
          ))}
          <a className="zl-mobile-contact" href="#contacto" onClick={() => setMenuOpen(false)}>Contacto</a>
        </nav>
        <a className="zl-header-contact" href="#contacto">Pedir presupuesto <ArrowRight size={16} aria-hidden="true" /></a>
        <button className="zl-menu" type="button" aria-expanded={menuOpen} aria-controls="zl-nav"
          onClick={() => setMenuOpen((open) => !open)}>
          {menuOpen ? <X size={21} aria-hidden="true" /> : <Menu size={21} aria-hidden="true" />}
          <span>Menú</span>
        </button>
      </div>
    </header>
  );
}

function QuoteForm({ initialService }: { initialService: string }) {
  const [service, setService] = useState(initialService);
  const [submitted, setSubmitted] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    event.currentTarget.reset();
    setSubmitted(true);
  }

  return (
    <form className="zl-form" autoComplete="off" onSubmit={submit}
      onChange={() => setSubmitted(false)} aria-describedby="zl-demo-note">
      <p className="zl-demo-note" id="zl-demo-note">Formulario de demostración. Usa datos de ejemplo. El envío es simulado.</p>
      <label>
        Tipo de trabajo
        <select name="servicio" required value={service} onChange={(event) => setService(event.target.value)}>
          <option value="" disabled>Elige un servicio</option>
          <option value="urgente">Aviso por avería</option>
          {services.map(({ id, title }) => <option key={id} value={id}>{title}</option>)}
          <option value="otro">Otro trabajo de fontanería</option>
        </select>
      </label>
      <div className="zl-form-grid">
        <label>Nombre o comunidad<input name="nombre" required maxLength={100} /></label>
        <label>Municipio o barrio<input name="municipio" required maxLength={100} /></label>
      </div>
      <label>
        Cuéntanos qué ocurre
        <textarea name="descripcion" rows={4} required maxLength={800}
          placeholder={service === 'urgente' ? 'Ej. Sale agua del techo del baño desde esta mañana.' : 'Ej. Queremos renovar las tomas de agua de la cocina.'} />
      </label>
      <button className="zl-button zl-button--primary" type="submit">
        Simular solicitud <ArrowRight size={18} aria-hidden="true" />
      </button>
      <div role="status">{submitted && <p className="zl-success">Solicitud simulada. No se ha enviado ni guardado ningún dato.</p>}</div>
    </form>
  );
}

export default function ZeroLeaks() {
  const location = useLocation();
  const { hash, key, state } = location;
  const [params] = useSearchParams();
  const requested = params.get('servicio');
  const selection = requested && (requested === 'urgente' || services.some(({ id }) => id === requested)) ? requested : '';

  useLayoutEffect(() => {
    const anchor = hash.slice(1);
    if (anchor) {
      document.getElementById(anchor)?.scrollIntoView({ behavior: 'instant' });
      if (anchor === 'contacto' && state?.focusQuote) {
        document.getElementById('zl-contact-title')?.focus({ preventScroll: true });
      }
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [hash, key, state]);

  return (
    <div className="zl">
      <Seo title="Fontanería en Madrid | ZeroLeaks" description={description}
        url={`https://zerocode-devops.com${leaksPath}`}
        image="https://zerocode-devops.com/images/zero-breakdown/plumber.webp" />
      <a className="zl-skip" href="#zl-main">Ir al contenido</a>
      <RippleSurface color="#0ea5e9" />
      <Header />
      <main id="zl-main" tabIndex={-1}>
        <section className="zl-hero" aria-labelledby="zl-title">
          <div className="zl-hero-copy">
            <h1 id="zl-title">Fontanería <span>en Madrid</span></h1>
            <p>Desatascos, reparaciones e instalaciones de agua para viviendas, comercios y comunidades.</p>
            <div className="zl-actions">
              <RequestLink service="urgente">Tengo una avería</RequestLink>
              <RequestLink variant="text">Pedir presupuesto</RequestLink>
            </div>
            <a className="zl-hero-explore" href="#servicios"><ArrowDown size={16} aria-hidden="true" /> Explorar servicios</a>
          </div>
          <div className="zl-hero-media">
            <img src={`${imageDirectory}/plumber.webp`} width={1200} height={800}
              alt="Fontanero trabajando en las tuberías de un baño" fetchPriority="high" />
          </div>
        </section>

        <section className="zl-section zl-wrap zl-services" id="servicios">
          <div className="zl-section-heading">
            <h2>¿Qué necesitas reparar o instalar?</h2>
          </div>
          <div className="zl-service-list">
            {services.map(({ id, title, text }) => (
              <article className="zl-service" key={id}>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="zl-urgent" id="guardia-urgente">
          <div className="zl-wrap zl-urgent-inner" id="diagnostico-averias">
            <div>
              <h2>Hay agua donde no debería.</h2>
              <p>Si la avería está ocurriendo ahora, indica dónde aparece el agua y qué espacios están afectados. Esa información ayuda a valorar si el problema está en un punto de la vivienda o en una instalación común.</p>
            </div>
            <RequestLink variant="light" service="urgente">Simular un aviso</RequestLink>
          </div>
        </section>

        <section className="zl-wrap zl-section zl-community" id="comunidades">
          <div className="zl-community-media">
            <img src={`${imageDirectory}/comunidad-plan-fontaneria.webp`} width={960} height={720}
              alt="Un fontanero y la administradora de una finca revisan el plano junto a las tuberías comunitarias"
              loading="lazy" decoding="async" />
          </div>
          <div>
            <h2>Una avería común necesita un plan común.</h2>
            <p>Para comunidades y locales, el objetivo es saber qué zonas están afectadas antes de intervenir. Coordinamos el acceso a los espacios, el recorrido de las tuberías y los cortes que haya que programar.</p>
            <ol className="zl-steps">
              <li><strong>Revisar el origen</strong><span>Ubicar el tramo afectado y comprobar si da servicio a otros espacios.</span></li>
              <li><strong>Definir el alcance</strong><span>Acordar qué se repara o sustituye y cómo se organizará el trabajo.</span></li>
              <li><strong>Comprobar el resultado</strong><span>Verificar el funcionamiento e indicar qué parte de la instalación se ha intervenido.</span></li>
            </ol>
            <RequestLink variant="text" service="comunidades">Consultar para una comunidad</RequestLink>
          </div>
        </section>

        <section className="zl-faq" id="preguntas">
          <div className="zl-wrap zl-section zl-faq-grid">
            <h2>Antes de pedir una visita</h2>
            <div>
              {questions.map(([question, answer]) => (
                <details key={question}>
                  <summary>{question}</summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="zl-wrap zl-section zl-contact" id="contacto">
          <div>
            <h2 id="zl-contact-title" tabIndex={-1}>Cuéntanos qué necesitas.</h2>
            <p>Avisos y presupuestos para Madrid capital, Rivas y municipios cercanos. Indica la zona para poder valorar el desplazamiento.</p>
          </div>
          <QuoteForm key={selection} initialService={selection} />
        </section>
      </main>
      <footer className="zl-footer">
        <div className="zl-wrap">
          <strong>ZeroLeaks</strong>
          <span>Demo de fontanería de ZeroCode DevOps</span>
          <Link to="/proyectos/zero-breakdown">Volver a Zero Breakdown</Link>
        </div>
      </footer>
    </div>
  );
}
