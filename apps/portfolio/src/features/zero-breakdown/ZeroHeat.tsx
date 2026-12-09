import { ArrowDown, ArrowRight, Menu } from 'lucide-react';
import { BorderTrail } from '@/components/ui/BorderTrail';
import { type FormEvent, useLayoutEffect, useState } from 'react';
import { Link, NavLink, useLocation, useSearchParams } from 'react-router-dom';
import { Seo } from '@/components/common/SEO';
import { DemoHeroMotion } from './DemoHeroMotion';
import {
  aerothermalEmitters,
  aerothermalQuestions,
  contactHints,
  guides,
  installationExamples,
  heatPath,
  pageDescriptions,
  solutions,
} from './zeroHeatContent';
import './zero-heat.css';

const breakdownPath = '/proyectos/zero-breakdown';
const routeMetadata = new Map(Object.entries(pageDescriptions));
const nav = [
  ['aire-acondicionado', 'Aire acondicionado'],
  ['aerotermia', 'Aerotermia'],
  ['servicios', 'Servicios'],
  ['empresa', 'Quiénes somos'],
  ['guias', 'Guías'],
  ['contacto', 'Contacto'],
];
const serviceOptions = [
  ['aire-acondicionado', 'Aire acondicionado'],
  ['aerotermia', 'Aerotermia'],
  ['mantenimiento', 'Mantenimiento'],
  ['averia', 'Avería'],
  ['asesoramiento', 'Necesito asesoramiento'],
];
const steps = [
  [
    'Vemos dónde va el equipo',
    'Revisamos las estancias, el paso de las tuberías y el sitio para la unidad exterior.',
  ],
  [
    'Te damos precio por escrito',
    'Indicamos el modelo, qué incluye el montaje y qué trabajos van aparte.',
  ],
  [
    'Instalamos tu equipo',
    'Acordamos el montaje, probamos el equipo y te explicamos cómo usarlo.',
  ],
];
const questions = [
  [
    '¿Qué equipo me conviene?',
    'Para una estancia, empieza por un split. Para varias, compara multisplit y conductos. La elección final depende del espacio, del uso y de las opciones de montaje.',
  ],
  [
    '¿Qué incluye la instalación?',
    'El presupuesto debe identificar el equipo, el alcance del montaje y la puesta en marcha. Los trabajos adicionales se detallan según las necesidades del espacio.',
  ],
  [
    '¿Puedo aprovechar los radiadores con aerotermia?',
    'Depende de su tamaño y de la temperatura de agua que necesites para calentar la vivienda. Hay que revisar el sistema antes de proponer un cambio.',
  ],
  [
    '¿Puedo consultar por un equipo ya instalado?',
    'Selecciona mantenimiento o avería e indica la marca, el modelo y lo que sucede. Así se puede valorar el tipo de asistencia que necesitas.',
  ],
] as const;

function quoteUrl(service?: string) {
  return service
    ? `${heatPath}/contacto?servicio=${service}`
    : `${heatPath}/contacto`;
}

function QuoteLink({
  service,
  label = 'Pedir presupuesto',
}: {
  service?: string;
  label?: string;
}) {
  return (
    <Link className="zh-button" to={quoteUrl(service)} viewTransition>
      {label} <ArrowRight size={17} aria-hidden="true" />
    </Link>
  );
}

function Brand() {
  return (
    <Link className="zh-brand" to={heatPath} viewTransition>
      Zero<span>Heat</span>
    </Link>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="zh-header">
      <div className="zh-wrap zh-header-inner">
        <Brand />
        <button
          className="zh-menu"
          type="button"
          aria-expanded={open}
          aria-controls="zh-navigation"
          onClick={() => setOpen(!open)}
        >
          <Menu size={20} aria-hidden="true" /> Menú
        </button>
        <nav
          id="zh-navigation"
          className={open ? 'zh-nav is-open' : 'zh-nav'}
          aria-label="Navegación de ZeroHeat"
        >
          {nav.map(([slug, label]) => (
            <NavLink key={slug} to={`${heatPath}/${slug}`} viewTransition>
              {label}
            </NavLink>
          ))}
        </nav>
        <QuoteLink />
      </div>
    </header>
  );
}

function Solutions({ detailed = false }: { detailed?: boolean }) {
  return (
    <div className="zh-solutions">
      {solutions.map(({ id, title, name, text }) => (
        <article
          className="zh-solution"
          key={id}
          id={detailed ? id : undefined}
        >
          <div className="zh-solution-name">
            <h3>{title}</h3>
            <p>{name}</p>
          </div>
          <p>{text}</p>
          {detailed ? (
            <Link to={quoteUrl('aire-acondicionado')} viewTransition>
              Consultar instalación de {name.toLowerCase()}{' '}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          ) : (
            <Link to={`${heatPath}/aire-acondicionado#${id}`} viewTransition>
              Ver {name.toLowerCase()}{' '}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          )}
        </article>
      ))}
    </div>
  );
}

function Questions({
  items = questions,
}: {
  items?: readonly (readonly [string, string])[];
}) {
  return (
    <div className="zh-faq">
      {items.map(([question, answer]) => (
        <details key={question}>
          <summary>{question}</summary>
          <p>{answer}</p>
        </details>
      ))}
    </div>
  );
}

function Process() {
  return (
    <section className="zh-section zh-warm zh-process">
      <div className="zh-wrap">
        <h2>Así trabajamos</h2>
        <ol className="zh-steps">
          {steps.map(([title, text]) => (
            <li key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function QuoteForm({ initialService }: { initialService: string }) {
  const [submitted, setSubmitted] = useState(false);
  const [service, setService] = useState(initialService);
  const hint = contactHints[service] ?? contactHints.default;
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    event.currentTarget.reset();
    setService(initialService);
    setSubmitted(true);
  }

  return (
    <form
      className="zh-form"
      onSubmit={submit}
      onChange={() => setSubmitted(false)}
      aria-describedby="zh-demo-note"
    >
      <BorderTrail size={140} duration={5} color="#a13923" tailColor="#f3a989" />
      <div className="zh-fields">
        <label>
          Nombre
          <input name="nombre" autoComplete="off" maxLength={100} required />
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
          Municipio o código postal
          <input name="municipio" autoComplete="off" maxLength={100} required />
        </label>
        <label>
          Servicio
          <select
            name="servicio"
            required
            value={service}
            onChange={(event) => setService(event.target.value)}
          >
            <option value="" disabled>
              Elige una opción
            </option>
            {serviceOptions.map(([value, name]) => (
              <option value={value} key={value}>
                {name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label>
        ¿Qué necesitas? <span>(opcional)</span>
        <textarea
          name="mensaje"
          autoComplete="off"
          rows={3}
          maxLength={800}
          aria-describedby="zh-message-hint"
        />
      </label>
      <p className="zh-form-hint" id="zh-message-hint" aria-live="polite">
        {hint}
      </p>
      <p className="zh-demo-note" id="zh-demo-note">
        Formulario de demostración. Usa datos de ejemplo. El envío se simula.
      </p>
      <button className="zh-button" type="submit">
        Simular solicitud <ArrowRight size={17} aria-hidden="true" />
      </button>
      <div role="status">
        {submitted && (
          <div className="zh-confirmation">
            <p>Solicitud simulada. No se ha enviado ni guardado ningún dato.</p>
            <p>
              En una solicitud real, confirmaríamos la cobertura, revisaríamos
              los datos y valoraríamos si hace falta una visita técnica.
            </p>
          </div>
        )}
      </div>
    </form>
  );
}

function Contact({ dedicated = false }: { dedicated?: boolean }) {
  const [params] = useSearchParams();
  const requested = params.get('servicio') ?? '';
  const service = serviceOptions.some(([value]) => value === requested)
    ? requested
    : '';
  const Title = dedicated ? 'h1' : 'h2';
  return (
    <section className="zh-section zh-contact" id="contacto">
      <div className="zh-wrap zh-contact-grid">
        <div>
          <Title>Cuéntanos qué necesitas</Title>
          <p>
            Indica dónde se haría el trabajo y si buscas un equipo nuevo o ayuda
            con el que ya tienes.
          </p>
        </div>
        <QuoteForm key={service} initialService={service} />
      </div>
    </section>
  );
}

function Services() {
  return (
    <div className="zh-services zh-service-catalog">
      <article>
        <h3>Aire acondicionado</h3>
        <p>Te ayudamos a elegir el equipo y a valorar su montaje.</p>
        <Link to={`${heatPath}/aire-acondicionado`} viewTransition>
          Ver aire acondicionado
        </Link>
      </article>
      <article>
        <h3>Aerotermia</h3>
        <p>
          Valoramos el cambio de caldera o la instalación de una bomba de calor
          durante una reforma.
        </p>
        <Link to={heatPath + '/aerotermia'} viewTransition>
          Ver opciones de aerotermia
        </Link>
      </article>
      <article>
        <h3>Mantenimiento</h3>
        <p>
          Revisamos filtros, desagüe y funcionamiento según el equipo. Indica la
          marca, el modelo y cuándo se hizo la última revisión, si lo sabes.
        </p>
        <Link to={quoteUrl('mantenimiento')} viewTransition>
          Consultar mantenimiento
        </Link>
      </article>
      <article>
        <h3>Averías</h3>
        <p>
          Indica la marca, el modelo y el síntoma. Si aparece un código de
          error, inclúyelo al pedir asistencia.
        </p>
        <Link to={quoteUrl('averia')} viewTransition>
          Consultar una avería
        </Link>
      </article>
    </div>
  );
}

function Home() {
  return (
    <>
      <section className="zh-hero">
        <div className="zh-wrap zh-hero-grid">
          <img
            className="zh-hero-image"
            src="/images/zero-breakdown/zeroheat-interior.webp"
            srcSet="/images/zero-breakdown/zeroheat-interior-720.webp 720w, /images/zero-breakdown/zeroheat-interior.webp 1440w"
            sizes="100vw"
            alt=""
            width="1440"
            height="960"
            fetchPriority="high"
          />
          <DemoHeroMotion />
          <div className="zh-hero-copy">
            <h1>Aire acondicionado y aerotermia en Madrid</h1>
            <p>
              Venta e instalación para viviendas, locales y oficinas. Te
              ayudamos a elegir el equipo y te damos precio por escrito.
            </p>
            <div className="zh-actions">
              <QuoteLink />
              <a href="#equipos">
                Tipos de aire acondicionado{' '}
                <ArrowDown size={16} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>
      <section className="zh-section zh-wrap zh-equipment" id="equipos">
        <div>
          <h2>¿Qué espacio quieres climatizar?</h2>
          <p>
            Compara las opciones según las estancias y el tipo de instalación.
          </p>
        </div>
        <Solutions />
      </section>
      <section className="zh-aero-feature">
        <div className="zh-wrap zh-aero-grid">
          <div className="zh-aero-copy">
            <h2>Aerotermia para tu vivienda</h2>
            <p>
              Si vas a cambiar la caldera, revisamos qué puedes conservar y
              dónde cabe el equipo. Si estás reformando, podemos valorar también
              cómo repartir el calor y el frío por la casa.
            </p>
            <Link
              className="zh-text-link"
              to={`${heatPath}/aerotermia`}
              viewTransition
            >
              Ver opciones de aerotermia{' '}
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <div className="zh-aero-notes">
              <h3>Qué revisamos antes de darte precio</h3>
              <ul>
                <li>Tu consumo y el aislamiento de la vivienda</li>
                <li>Los radiadores o el suelo radiante que ya tienes</li>
                <li>El espacio para el equipo y, si hace falta, el depósito</li>
              </ul>
            </div>
          </div>
          <img
            className="zh-aero-image"
            src="/images/zero-breakdown/hvac-unit.webp"
            alt="Dos operarios cumpliendo normativa PRL instalando una unidad exterior de climatización en una fachada"
            width="1200"
            height="817"
            loading="lazy"
          />
        </div>
      </section>
      <section className="zh-section zh-wrap zh-service-overview">
        <h2>Instalaciones y servicio técnico</h2>
        <Services />
      </section>
      <Process />
      <section className="zh-section zh-wrap">
        <h2>Ejemplos de instalación</h2>
        <p>Casos ilustrativos para comparar el alcance de dos montajes.</p>
        <div className="zh-panels">
          {installationExamples.map(({ title, problem, solution, scope }) => (
            <article key={title}>
              <h3>{title}</h3>
              <p>{problem}</p>
              <p>
                <strong>Solución:</strong> {solution}
              </p>
              <p>
                <strong>Qué se valora:</strong> {scope}
              </p>
            </article>
          ))}
        </div>
      </section>
      <section className="zh-section zh-wrap zh-faq-grid">
        <div>
          <h2>¿Atendemos tu municipio?</h2>
          <p>
            Indica el municipio o código postal de la instalación para confirmar
            si atendemos esa dirección en Madrid.
          </p>
          <Link className="zh-text-link" to={quoteUrl()} viewTransition>
            Consultar cobertura <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
        <div>
          <h2>Preguntas frecuentes</h2>
          <Questions />
        </div>
      </section>
      <div id="estudio-tecnico">
        <Contact />
      </div>
    </>
  );
}

function PageIntro({
  title,
  text,
  service,
}: {
  title: string;
  text: string;
  service?: string;
}) {
  return (
    <section className="zh-page-intro zh-blue">
      <div className="zh-wrap">
        <h1>{title}</h1>
        <p>{text}</p>
        {service && <QuoteLink service={service} />}
      </div>
    </section>
  );
}

function Scope() {
  return (
    <section className="zh-section zh-wrap">
      <h2>Qué debe incluir tu presupuesto</h2>
      <div className="zh-panels">
        <article>
          <h3>Equipo, montaje y puesta en marcha</h3>
          <p>
            Revisa el modelo, la ubicación de las unidades, los soportes, las
            conexiones y la prueba final. El presupuesto debe detallar cuáles
            corresponden a tu instalación.
          </p>
        </article>
        <article>
          <h3>Trabajos que se valoran aparte</h3>
          <p>
            Si hacen falta albañilería, adaptaciones eléctricas, recorridos
            adicionales o retirar un equipo antiguo, se detallan como partidas
            según el caso.
          </p>
        </article>
      </div>
    </section>
  );
}

function AirConditioning() {
  return (
    <>
      <PageIntro
        title="Aire acondicionado para viviendas y negocios"
        text="Elige según las estancias que quieres climatizar, el espacio disponible y el tipo de montaje."
        service="aire-acondicionado"
      />
      <section className="zh-section zh-wrap">
        <h2>Compara tipos de instalación</h2>
        <Solutions detailed />
      </section>
      <Scope />
      <Process />
    </>
  );
}

function Aerothermal() {
  return (
    <>
      <PageIntro
        title="Instalación de aerotermia en Madrid"
        text="Estudia cómo combinar calefacción, refrigeración y agua caliente con una bomba de calor adaptada a tu casa."
        service="aerotermia"
      />
      <section className="zh-section zh-wrap">
        <h2>Cómo funciona la aerotermia</h2>
        <p>
          Una bomba de calor aprovecha la energía del aire exterior y la
          transfiere al circuito de agua de la vivienda. Según el equipo y los
          emisores, puede dar calefacción, refrigeración y agua caliente
          sanitaria.
        </p>
      </section>
      <section className="zh-section zh-wrap">
        <h2>¿Qué quieres cambiar?</h2>
        <div className="zh-panels">
          <article>
            <h3>Quiero sustituir mi caldera</h3>
            <p>
              Revisamos el consumo, el espacio disponible y los radiadores para
              valorar qué puedes conservar y qué adaptaciones serían necesarias.
            </p>
          </article>
          <article>
            <h3>Estoy reformando o construyendo</h3>
            <p>
              Podemos valorar desde el principio dónde colocar el equipo, cómo
              distribuir el calor y el frío y cómo producir el agua caliente.
            </p>
          </article>
        </div>
      </section>
      <section className="zh-section zh-blue">
        <div className="zh-wrap">
          <h2>Compara suelo radiante, radiadores y fancoils</h2>
          <div className="zh-services">
            {aerothermalEmitters.map(({ title, reuse, work, cooling }) => (
              <article key={title}>
                <h3>{title}</h3>
                <p>
                  <strong>Qué puedes conservar:</strong> {reuse}
                </p>
                <p>
                  <strong>Intervención habitual:</strong> {work}
                </p>
                <p>
                  <strong>Refrigeración:</strong> {cooling}
                </p>
              </article>
            ))}
          </div>
          <Link
            className="zh-text-link"
            to={heatPath + '/guias/aerotermia-con-radiadores'}
            viewTransition
          >
            Lee la guía para conservar tus radiadores{' '}
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </section>
      <section className="zh-section zh-wrap">
        <h2>Antes de valorar el ahorro</h2>
        <p>
          Hay que conocer tu consumo actual, el aislamiento, el sistema
          existente y el uso de calefacción y agua caliente. Con esos datos se
          pueden comparar las opciones de tu vivienda.
        </p>
      </section>
      <section className="zh-section zh-wrap zh-faq-grid">
        <div>
          <h2>Preguntas frecuentes sobre aerotermia</h2>
          <QuoteLink
            service="aerotermia"
            label="Solicitar valoración de aerotermia"
          />
        </div>
        <Questions items={aerothermalQuestions} />
      </section>
    </>
  );
}

function Company() {
  return (
    <>
      <PageIntro
        title="Quiénes somos"
        text="ZeroHeat reúne la elección del equipo, la instalación y la puesta en marcha en una misma propuesta para viviendas y pequeños negocios."
      />
      <Process />
      <section className="zh-section zh-wrap">
        <h2>Cuidamos el espacio donde trabajamos</h2>
        <div className="zh-panels">
          <article>
            <h3>Antes de montar</h3>
            <p>
              Acordamos la ubicación de las unidades y el paso de las
              conexiones. Revisamos los accesos y qué zonas necesitan protección
              durante el trabajo.
            </p>
          </article>
          <article>
            <h3>Al terminar</h3>
            <p>
              Comprobamos que el equipo funciona, repasamos los acabados y te
              enseñamos a utilizar los mandos y a acceder a los filtros.
            </p>
          </article>
        </div>
      </section>
      <section className="zh-section zh-wrap">
        <h2>Consulta la cobertura de tu municipio</h2>
        <p>
          Indica tu municipio o código postal al solicitar presupuesto. Así se
          podrá confirmar la cobertura y valorar el desplazamiento.
        </p>
        <QuoteLink />
      </section>
    </>
  );
}

function GuideIndex() {
  return (
    <>
      <PageIntro
        title="Guías de climatización"
        text="Información práctica para elegir equipo y preparar el presupuesto con tus dudas claras."
      />
      <div className="zh-section zh-wrap zh-services">
        {guides.map((guide) => (
          <article key={guide.id}>
            <h2>
              <Link to={`${heatPath}/guias/${guide.id}`} viewTransition>
                {guide.title}
              </Link>
            </h2>
            <p>{guide.intro}</p>
          </article>
        ))}
      </div>
    </>
  );
}

function Footer() {
  return (
    <footer className="zh-footer">
      <div className="zh-wrap zh-footer-inner">
        <div>
          <Brand />
          <p>Demo de climatización de ZeroCode DevOps.</p>
        </div>
        <nav aria-label="Enlaces del pie">
          <Link to={breakdownPath}>Volver a Zero Breakdown</Link>
          <Link to="/aviso-legal">Aviso legal</Link>
          <Link to="/politica-de-privacidad">Privacidad</Link>
          <Link to="/politica-de-cookies">Cookies</Link>
        </nav>
      </div>
    </footer>
  );
}

export default function ZeroHeat() {
  const { pathname, hash } = useLocation();
  const route = pathname.slice(heatPath.length).replace(/^\/+|\/+$/g, '');
  const guide = guides.find(({ id }) => route === `guias/${id}`);
  const metadata = guide
    ? [guide.title, guide.intro]
    : routeMetadata.get(route);

  useLayoutEffect(() => {
    const target = hash ? document.getElementById(hash.slice(1)) : null;
    if (target) {
      target.scrollIntoView({ behavior: 'instant' });
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
    document.getElementById('zh-main')?.focus({ preventScroll: true });
  }, [pathname, hash]);

  let page;
  switch (route) {
    case '':
      page = <Home />;
      break;
    case 'aire-acondicionado':
      page = <AirConditioning />;
      break;
    case 'aerotermia':
      page = <Aerothermal />;
      break;
    case 'servicios':
      page = (
        <>
          <PageIntro
            title="Servicios de climatización en Madrid"
            text="Elige el servicio que necesitas para instalar un equipo nuevo, poner a punto el que ya tienes o consultar una avería."
          />
          <section className="zh-section zh-wrap">
            <h2>¿En qué podemos ayudarte?</h2>
            <Services />
          </section>
        </>
      );
      break;
    case 'empresa':
      page = <Company />;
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
          <PageIntro title={guide.title} text={guide.intro} />
          <article className="zh-section zh-wrap zh-article">
            {guide.sections.map(([title, text]) => (
              <section key={title}>
                <h2>{title}</h2>
                <p>{text}</p>
              </section>
            ))}
            <Link
              className="zh-text-link"
              to={`${heatPath}/${guide.service}`}
              viewTransition
            >
              Ver el servicio <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </article>
        </>
      ) : (
        <PageIntro
          title="Página de ZeroHeat no encontrada"
          text="Desde el inicio puedes volver a las opciones de climatización y presupuesto."
        />
      );
  }

  return (
    <div className="zh" data-home={route === '' ? '' : undefined}>
      <Seo
        title={`${metadata?.[0] ?? 'Página no encontrada'} | ZeroHeat`}
        description={metadata?.[1] ?? 'Demo de climatización de ZeroHeat.'}
        url={`https://zerocode-devops.com${pathname}`}
        image="https://zerocode-devops.com/images/zero-breakdown/zeroheat-interior.webp"
      />
      <a className="zh-skip" href="#zh-main">
        Saltar al contenido
      </a>
      <Header key={pathname} />
      <main id="zh-main" tabIndex={-1}>
        {page}
      </main>
      <Footer />
    </div>
  );
}
